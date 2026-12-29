> [!definicao]
>
> **Cache** é uma cópia de um resultado caro, guardada em um lugar rápido. **Em camadas** quer dizer procurar primeiro no lugar mais perto e ir se afastando até a origem. **TTL**, *time to live*, é por quanto tempo a cópia vale.

> [!analogia] O açúcar da cozinha
>
> O pote fica na mesa. Acabou? Há um pacote na despensa. Acabou? Mercado. Ninguém vai ao mercado **a cada café**. Só que, se a família decidiu trocar por adoçante, alguém tem de esvaziar o pote: a despensa mudou, e o pote não ficou sabendo.

```animacao
acucar-da-cozinha-php
```

## As camadas

| Camada | Quem enxerga | Bom para |
| --- | --- | --- |
| Variável na memória | só esta visita | o mesmo dado pedido três vezes na página |
| APCu | todos os processos deste servidor | configuração, listas pequenas |
| Redis | todos os servidores | resultado de consulta, sessão |
| CDN e navegador | o visitante | imagem, CSS, página pública |

O OPcache é outra coisa: guarda o **código**, e não os dados.

## Quanto cada uma custa

A mesma lista de preços, lida de quatro lugares:

```php tempos.php
<?php

$pdo = new PDO('pgsql:host=127.0.0.1;dbname=floricultura', 'lia', 'laboratorio');
$redis = new Redis();
$redis->connect('127.0.0.1');

$consultar = fn (): array => $pdo->query(
    "SELECT n % 40 AS flor, avg(n * 7 % 900)::int AS preco
     FROM generate_series(1, 60000) n GROUP BY 1 ORDER BY 1"
)->fetchAll(PDO::FETCH_KEY_PAIR);

$precos = $consultar();
apcu_store('precos', $precos);
$redis->set('precos', json_encode($precos));

$lugares = [
    'variável' => fn () => $precos,
    'APCu' => fn () => apcu_fetch('precos'),
    'Redis' => fn () => json_decode($redis->get('precos'), true),
    'banco' => $consultar,
];

foreach ($lugares as $nome => $ler) {
    $inicio = hrtime(true);

    for ($i = 0; $i < 100; $i++) {
        $ler();
    }

    printf("%s %9.4f ms\n", mb_str_pad($nome, 9), (hrtime(true) - $inicio) / 1e6 / 100);
}
```

Rodando com `php tempos.php`:

```text saída
variável     0.0001 ms
APCu         0.0009 ms
Redis        0.0370 ms
banco        6.4744 ms
```

O Redis aqui está no mesmo computador. Em outro servidor, some a ida e a volta pela rede.

## Procurar de perto para longe

```php camadas.php
<?php

final class Camadas
{
    private array $nestaVisita = [];

    public function __construct(private Redis $redis) {}

    public function lembrar(string $chave, int $segundos, callable $origem): mixed
    {
        if (array_key_exists($chave, $this->nestaVisita)) {
            return $this->nestaVisita[$chave];
        }

        $guardado = $this->redis->get($chave);

        if ($guardado !== false) {
            return $this->nestaVisita[$chave] = json_decode($guardado, true);
        }

        $valor = $origem();
        $prazo = $segundos + random_int(0, intdiv($segundos, 10));
        $this->redis->set($chave, json_encode($valor), ['ex' => $prazo]);

        return $this->nestaVisita[$chave] = $valor;
    }

    public function esquecer(string $chave): void
    {
        unset($this->nestaVisita[$chave]);
        $this->redis->del($chave);
    }
}
```

```php usar.php
<?php

require 'camadas.php';

$redis = new Redis();
$redis->connect('127.0.0.1');
$redis->del('flor:rosa');

$banco = ['rosa' => 650];
$ler = function () use (&$banco): int {
    echo "  (fui ao banco)\n";

    return $banco['rosa'];
};

$cache = new Camadas($redis);
echo $cache->lembrar('flor:rosa', 300, $ler), "\n";
echo $cache->lembrar('flor:rosa', 300, $ler), "\n";

echo "outra visita\n";
$cache = new Camadas($redis);
echo $cache->lembrar('flor:rosa', 300, $ler), "\n";

echo "o preço mudou, e ninguém avisou o cache\n";
$banco['rosa'] = 720;
echo $cache->lembrar('flor:rosa', 300, $ler), "\n";

echo "agora avisando\n";
$cache->esquecer('flor:rosa');
echo $cache->lembrar('flor:rosa', 300, $ler), "\n";
```

Rodando com `php usar.php`:

```text saída
  (fui ao banco)
650
650
outra visita
650
o preço mudou, e ninguém avisou o cache
650
agora avisando
  (fui ao banco)
720
```

O sorteio no prazo é proposital. Se mil chaves são criadas juntas com o mesmo prazo, elas vencem juntas, e o banco recebe tudo de uma vez.

## Jogar fora na hora certa

É a parte difícil. Três estratégias, que podem ser combinadas:

- **Só o prazo.** Simples. Serve quando um dado velho por cinco minutos não faz mal.
- **Apagar ao mudar.** Quem altera o preço apaga a chave, **depois** de confirmar a transação. Apagar antes permite que outra visita guarde de novo o valor antigo.
- **Versão na chave.** `catalogo:v8:rosas`. Aumentar a versão abandona todas as chaves antigas de uma vez, e elas vencem sozinhas.

Mesmo apagando, mantenha um prazo. É ele que conserta o dia em que alguém mudou o banco por fora.

## A corrida ao banco

A página inicial é pedida cem vezes por segundo, e o cache dela vence. Todas as visitas daquele instante vão juntas ao banco. É a **debandada**, ou *cache stampede*.

O conserto é deixar **uma** recalcular. Oito processos pedindo ao mesmo tempo um valor que demora 300 ms:

```php corrida.php
<?php

$comTrava = $argv[1] === 'com';
$redis = new Redis();
$redis->connect('127.0.0.1');
$redis->del('vitrine', 'vitrine:trava', 'idas');

for ($i = 0; $i < 8; $i++) {
    if (pcntl_fork() === 0) {
        $redis = new Redis();
        $redis->connect('127.0.0.1');

        while ($redis->get('vitrine') === false) {
            // só o primeiro consegue criar a trava, que some em 5 segundos
            if ($comTrava && ! $redis->set('vitrine:trava', '1', ['nx', 'ex' => 5])) {
                usleep(20_000);
                continue;
            }

            $redis->incr('idas');
            usleep(300_000);                          // a consulta cara
            $redis->set('vitrine', 'pronta', ['ex' => 60]);
        }

        exit;
    }
}

while (pcntl_wait($estado) > 0);

echo "$argv[1] trava, idas ao banco: ", $redis->get('idas'), "\n";
```

Rodando com `php corrida.php`:

```text saída
sem trava, idas ao banco: 8
com trava, idas ao banco: 1
```

O prazo da trava existe para o caso de o processo morrer com ela na mão. O componente Cache, do Symfony, já faz isso, e o Laravel tem `Cache::flexible`, que entrega o valor antigo enquanto um processo busca o novo.

## O navegador também guarda

A visita mais rápida é a que não chega ao servidor:

```php
header('Cache-Control: public, max-age=31536000, immutable');   // arquivo com versão no nome
header('Cache-Control: private, no-store');                     // página com dados do cliente
```

:::perigo
Página com dados pessoais **nunca** com `public`. Uma CDN, a rede que guarda cópias perto dos visitantes, entregaria a conta da Marta para o João. E toda chave de cache com dado de cliente precisa ter o **número do cliente**.
:::

## O que não guardar

- Estoque na hora de fechar a compra: leia do banco.
- Permissão de acesso, a não ser por segundos.
- Algo que já é rápido. Cache tem custo: mais uma peça, e mais uma chance de mostrar dado velho.
- Consulta lenta por falta de índice. Conserte a consulta, senão ela volta no pior momento, quando o cache vence.

> [!nao] O sistema precisa viver sem ele
>
> Se o Redis cair, a loja deve ficar mais lenta, e não fora do ar. Trate a falha do cache como “não achei”, com um tempo limite curto.

> [!atencao] O que fica
>
> Procure perto e vá se afastando. Prazo sempre, apagar ao mudar, uma trava para o valor disputado. E o dado de uma pessoa nunca na chave de todas.
