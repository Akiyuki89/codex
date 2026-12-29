> [!definicao]
>
> **Tempo limite** (*timeout*) é o máximo que você espera. **Nova tentativa** (*retry*) é repetir quando a falha parece passageira. **Disjuntor** (*circuit breaker*) é parar de chamar por um tempo quem está falhando sempre.

> [!analogia] A campainha do vizinho
>
> Ninguém abriu. Você espera um pouco e toca de novo. Mais um pouco, e toca outra vez. Na terceira, **vai embora** e volta depois do almoço. O que não se faz é ficar com o dedo na campainha a tarde toda: ele não vai abrir mais rápido, e você perdeu o dia.

```animacao
campainha-do-vizinho-php
```

## Por que a loja para junto

O frete, de outra empresa, passou a levar 30 segundos. Cada visita à sua página segura um processo do PHP por 30 segundos. São vinte processos. Com um pouco de movimento, os vinte estão presos, e nem a página “Quem somos” abre. O defeito era dos outros, e quem saiu do ar foi você.

## 1. Tempo limite

```php limite.php
<?php

require 'vendor/autoload.php';

$http = new GuzzleHttp\Client(['base_uri' => getenv('U')]);
$inicio = microtime(true);

try {
    $http->get('/lento', ['connect_timeout' => 0.3, 'timeout' => 0.8]);
} catch (GuzzleHttp\Exception\NetworkException) {
    printf("desisti em %.1f s\n", microtime(true) - $inicio);
}
```

```bash saída
desisti em 0.8 s
```

Quanto pôr? Olhe quanto ele costuma demorar. Se 99 de cada 100 respostas vêm em 300 ms, um limite de 800 ms é folgado. Sem número, você herda o padrão, que em geral é “para sempre”.

## 2. Nova tentativa

```php src/Repetir.php
<?php

namespace Nino;

use GuzzleHttp\Exception\{NetworkException, ServerException};

final readonly class Repetir
{
    /** @param \Closure(int): void $esperar milissegundos */
    public function __construct(private int $vezes, private \Closure $esperar) {}

    public function __invoke(callable $chamar): mixed
    {
        for ($i = 1; ; $i++) {
            try {
                return $chamar();
            } catch (NetworkException|ServerException $e) {
                if ($i === $this->vezes) {
                    throw $e;
                }

                $base = 100 * 2 ** ($i - 1);                    // 100, 200, 400...
                ($this->esperar)($base + random_int(0, $base)); // e um sorteio
            }
        }
    }
}
```

```php repetir.php
<?php

require 'vendor/autoload.php';

$http = new GuzzleHttp\Client(['base_uri' => getenv('U'), 'timeout' => 0.8]);
$repetir = new Nino\Repetir(3, function (int $ms): void {
    echo 'falhou, espero ', $ms < 200 ? 'entre 100 e 200' : 'entre 200 e 400', " ms\n";
    usleep($ms * 1000);
});

$frete = $repetir(fn () => (string) $http->get('/engasga')->getBody());
echo "frete: $frete\n";
```

```bash saída
falhou, espero entre 100 e 200 ms
falhou, espero entre 200 e 400 ms
frete: 900
```

- `ClientException`, o 4xx, **não** está no `catch`. Pedido malfeito continua malfeito na segunda vez.
- A espera dobra, para dar tempo de o outro respirar.
- O sorteio evita que mil clientes voltem todos no mesmo instante.

:::perigo
Repetir uma **cobrança** pode cobrar duas vezes. O tempo acabou, mas talvez o pedido tenha chegado lá. Só repita leituras, ou envios com uma chave de idempotência que o outro lado respeite.
:::

Já há prontos: `Middleware::retry()` no Guzzle, `RetryableHttpClient` no Symfony, `Http::retry(3, 100)` no Laravel.

## 3. Disjuntor

Se está fora do ar há dez minutos, cada visita ainda paga três tentativas. O disjuntor anota as falhas e, a partir de um limite, **nem tenta**:

```php src/Disjuntor.php
<?php

namespace Nino;

final class Disjuntor
{
    private int $falhas = 0;
    private int $abertoAte = 0;

    /** @param \Closure(): int $agora */
    public function __construct(private readonly int $limite, private readonly int $segundos, private readonly \Closure $agora) {}

    public function chamar(callable $fazer, callable $planoB): mixed
    {
        if (($this->agora)() < $this->abertoAte) {
            return $planoB();                          // nem liga
        }

        try {
            $resposta = $fazer();
            $this->falhas = 0;

            return $resposta;
        } catch (\Throwable) {
            if (++$this->falhas >= $this->limite) {
                $this->abertoAte = ($this->agora)() + $this->segundos;
            }

            return $planoB();
        }
    }
}
```

```php disjuntor.php
<?php

require 'vendor/autoload.php';

$relogio = 0;
$noAr = false;
$ligacoes = 0;

$disjuntor = new Nino\Disjuntor(limite: 3, segundos: 30, agora: function () use (&$relogio): int { return $relogio; });
$frete = function () use (&$noAr, &$ligacoes): string {
    $ligacoes++;

    return $noAr ? 'frete de verdade' : throw new RuntimeException('503');
};

for ($visita = 1; $visita <= 100; $visita++, $relogio++) {
    $noAr = $relogio >= 50;
    $resposta = $disjuntor->chamar($frete, fn (): string => 'frete fixo de R$ 12');
    if (in_array($visita, [1, 50, 70, 100], true)) {
        echo "visita $visita: $resposta\n";
    }
}

echo "100 visitas, $ligacoes ligações\n";
```

Rodando com `php disjuntor.php`:

```text saída
visita 1: frete fixo de R$ 12
visita 50: frete fixo de R$ 12
visita 70: frete de verdade
visita 100: frete de verdade
100 visitas, 42 ligações
```

Um serviço caído por cinquenta segundos, uma visita por segundo. Só quatro ligações foram perdidas. Passados os 30 segundos, **uma** visita testa. Falhou, abre de novo. Deu certo, volta ao normal. O preço: o frete voltou aos 50 segundos, e a loja só notou no teste seguinte, aos 62.

O **plano B** é decisão do negócio. O Nino prefere um frete fixo a perder a venda. Para um pagamento, o plano B é “tente mais tarde”.

## Em PHP há um porém

Cada visita é um processo novo, e `$falhas` começa do zero. Em produção, o contador precisa morar **fora**: no Redis ou na APCu. Bibliotecas como a `ackintosh/ganesha` fazem isso. No Laravel, dá para usar o `RateLimiter` ou o `Cache`.

## A soma dos tempos

Três tentativas de 2 segundos, mais as esperas, dão quase 7. A pessoa na tela aguenta? Defina primeiro o **total** e distribua. E não repita em dois lugares: três vezes no seu serviço e três no de baixo são nove.

Quando puder, tire a chamada da visita: mande para a fila, onde esperar não incomoda ninguém.

## O que fica

- [ ] Nenhuma chamada sem tempo limite.
- [ ] Repito só o que é seguro repetir.
- [ ] A espera cresce e tem sorteio.
- [ ] Combinei com o negócio o que acontece sem resposta.

> [!nao] O disjuntor não esconde o problema?
>
> Se ninguém olhar, sim. Quando ele abre, registre e dispare um alerta. A cliente viu o frete fixo, e você precisa saber que há algo errado.

> [!atencao] Lembre assim
>
> Toque, espere, toque. Depois vá almoçar.
