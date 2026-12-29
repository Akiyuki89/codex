> [!definicao]
>
> Um **decorator**, ou decorador, é um objeto que embrulha outro com a mesma interface. Ele repassa a chamada e acrescenta algo: guarda em cache, registra, mede, tenta de novo. Quem usa não percebe a diferença.

> [!analogia] As camadas do inverno
>
> Camiseta, blusa, casaco, capa de chuva. Cada uma faz uma coisa, e por fora continua sendo **você**: os braços saem pelos mesmos lugares. Choveu? Ponha a capa. Ninguém costura a capa na camiseta. E a ordem importa: camiseta por cima do casaco não esquenta, e faz as pessoas olharem.

```animacao
camadas-do-inverno-php
```

## A peça de dentro

```php cotacao.php
<?php

interface Cotacao
{
    public function centavos(string $flor): int;
}

final class CotacaoDoAtacado implements Cotacao
{
    private int $chamadas = 0;

    public function centavos(string $flor): int
    {
        $this->chamadas++;
        if ($this->chamadas === 1) {
            throw new RuntimeException('o atacado não respondeu');     // falha de propósito, na primeira
        }

        return ['rosa' => 310, 'lírio' => 690][$flor];
    }
}
```

## As camadas

```php camadas.php
<?php

require 'cotacao.php';

final readonly class ComNovaTentativa implements Cotacao
{
    public function __construct(private Cotacao $dentro, private int $vezes = 3) {}

    public function centavos(string $flor): int
    {
        for ($i = 1; ; $i++) {
            try {
                return $this->dentro->centavos($flor);
            } catch (RuntimeException $e) {
                if ($i >= $this->vezes) {
                    throw $e;
                }
            }
        }
    }
}

final class ComCache implements Cotacao
{
    /** @var array<string, int> */
    private array $guardado = [];

    public function __construct(private readonly Cotacao $dentro) {}

    public function centavos(string $flor): int
    {
        return $this->guardado[$flor] ??= $this->dentro->centavos($flor);
    }
}

final readonly class ComRegistro implements Cotacao
{
    public function __construct(private Cotacao $dentro, private string $onde) {}

    public function centavos(string $flor): int
    {
        try {
            $valor = $this->dentro->centavos($flor);
            echo "  [{$this->onde}] $flor: $valor\n";

            return $valor;
        } catch (RuntimeException $e) {
            echo "  [{$this->onde}] $flor: {$e->getMessage()}\n";
            throw $e;
        }
    }
}

$cotacao = new ComCache(
    new ComNovaTentativa(
        new ComRegistro(new CotacaoDoAtacado(), 'atacado'),
    ),
);

echo $cotacao->centavos('rosa'), "\n";
echo $cotacao->centavos('rosa'), " (de novo)\n";
```

Rodando com `php camadas.php`:

```text saída
  [atacado] rosa: o atacado não respondeu
  [atacado] rosa: 310
310
310 (de novo)
```

O registro mostra duas idas ao atacado: a que falhou e a que deu certo. A segunda pergunta nem chegou lá, porque o cache respondeu.

`CotacaoDoAtacado` não sabe de nada disso. E cada camada serve a **qualquer** `Cotacao`.

## A ordem

Se o registro ficasse por fora do cache, contaria **todas** as perguntas, inclusive as repetidas. Por dentro, conta só as idas reais. Os dois são úteis, para perguntas diferentes.

Cache por fora da nova tentativa é o certo. Ao contrário, você repetiria a consulta ao cache.

## Por que não herança

Com `extends`, seriam `CotacaoComCache`, `CotacaoComRegistro`, `CotacaoComCacheERegistro`… Três recursos dão oito combinações. Com camadas, três classes e você monta.

## Nos frameworks

```php
// Symfony
#[AsDecorator(CotacaoDoAtacado::class)]
final readonly class ComCache implements Cotacao { /* ... */ }

// Laravel
$this->app->extend(Cotacao::class, fn (Cotacao $dentro) => new ComCache($dentro));
```

Ninguém que pede `Cotacao` muda uma linha.

## O que irrita

Uma interface com dez métodos obriga a camada a repassar **dez**, para mexer em um. É mais um motivo para [interfaces pequenas](/conceitos/segregacao-de-interfaces-em-php).

E uma pilha funda deixa o erro difícil de seguir. Três ou quatro camadas, com nomes que contam o que fazem, `ComCache`, `ComRegistro`, estão ótimas.

## Decorator, proxy, middleware

São primos. O **proxy** também embrulha com a mesma interface, para **controlar o acesso**: criar só quando precisar, conferir permissão. O [middleware](/conceitos/pipeline-e-middleware-em-php) é um decorator com uma lista em volta.

## O que fica

- [ ] A classe de dentro não sabe das camadas.
- [ ] Cada camada faz uma coisa só.
- [ ] A ordem foi pensada e está em um lugar.
- [ ] Testei cada camada com um dublê por dentro.

> [!nao] Cache e permissão, cuidado
>
> Se o cache fica por fora da conferência de permissão, a segunda pessoa recebe a resposta da primeira, sem conferência nenhuma. Permissão sempre por fora.

> [!atencao] Lembre assim
>
> Vista a capa por cima. Por fora, continua sendo você.
