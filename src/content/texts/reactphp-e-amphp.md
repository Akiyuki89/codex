> [!definicao]
>
> **ReactPHP** e **AMPHP** são conjuntos de bibliotecas para PHP **assíncrono**: começar uma espera e fazer outra coisa enquanto ela não termina. As duas têm um **laço de eventos**, que dorme até chegar uma novidade e acorda a tarefa certa.

> [!analogia] O garçom de dez mesas
>
> Ele anota o pedido da mesa 1, leva à cozinha e **não fica parado olhando o fogão**: vai para a mesa 2. Quando a cozinha toca a sineta, ele leva o prato. Um garçom atende dez mesas assim. Mas, se resolver sentar para contar um caso, as dez esperam.

```animacao
garcom-de-dez-mesas-php
```

## O problema

Três fornecedores, 1 segundo cada. Um por vez, 3 segundos. O objetivo é esperar pelos três juntos.

## Com AMPHP

```bash
composer require amphp/http-client
```

```php amp.php
<?php

use Amp\Http\Client\HttpClientBuilder;
use Amp\Http\Client\Request;

use function Amp\async;
use function Amp\Future\await;

require 'vendor/autoload.php';

$http = HttpClientBuilder::buildDefault();
$servidor = $argv[1];

$consultar = fn (string $flor): string =>
    $http->request(new Request("$servidor/$flor"))->getBody()->buffer();

$inicio = microtime(true);

$respostas = await([
    async($consultar, 'rosa'),
    async($consultar, 'lirio'),
    async($consultar, 'cravo'),
]);

echo implode("\n", $respostas), "\n";
printf("levou %.1f s\n", microtime(true) - $inicio);
```

Rodando com `php amp.php`:

```text saída
Rosa em estoque
Cravo em estoque
Lirio em estoque
levou 1.0 s
```

`async` começa a tarefa e devolve um **futuro**, um recibo do resultado que ainda não existe. `await` espera pelos recibos. Dentro de `$consultar`, o código é comum, linha após linha: por baixo há uma [Fiber](/conceitos/fibers-em-php) que pausa.

## Com ReactPHP

```bash
composer require react/http react/async
```

```php react.php
<?php

use React\Http\Browser;

use function React\Async\await;
use function React\Promise\all;

require 'vendor/autoload.php';

$http = new Browser();
$servidor = $argv[1];

$consultar = fn (string $flor) => $http->get("$servidor/$flor")
    ->then(fn ($resposta) => (string) $resposta->getBody());

$inicio = microtime(true);

$respostas = await(all([
    $consultar('rosa'),
    $consultar('lirio'),
    $consultar('cravo'),
]));

echo implode("\n", $respostas), "\n";
printf("levou %.1f s\n", microtime(true) - $inicio);
```

Rodando com `php react.php`:

```text saída
Rosa em estoque
Lirio em estoque
Cravo em estoque
levou 1.0 s
```

Aqui o recibo se chama **promessa**, e `then` diz o que fazer quando ela se cumprir. É o mesmo nome usado no JavaScript.

## O erro que trava as duas

Um aviso deveria sair a cada 0,2 segundo. No meio, alguém chamou o `sleep` comum:

```php trava.php
<?php

use function Amp\async;
use function Amp\delay;
use function Amp\Future\await;

require 'vendor/autoload.php';

$inicio = microtime(true);
$marcar = fn (string $o) => printf("%.1f s  %s\n", microtime(true) - $inicio, $o);

await([
    async(function () use ($marcar): void {
        for ($i = 1; $i <= 4; $i++) {
            $marcar("aviso $i");
            delay(0.2);
        }
    }),
    async(function () use ($marcar): void {
        delay(0.3);
        $marcar('começou o sleep(1)');
        sleep(1);
        $marcar('acabou o sleep(1)');
    }),
]);
```

Rodando com `php trava.php`:

```text saída
0.0 s  aviso 1
0.2 s  aviso 2
0.3 s  começou o sleep(1)
1.3 s  acabou o sleep(1)
1.3 s  aviso 3
1.5 s  aviso 4
```

Durante o `sleep(1)`, nenhum aviso saiu. O laço é um só, e quem o segura para todos. Vale para `file_get_contents` com endereço de rede, PDO e qualquer biblioteca que não foi feita para isso.

| Em vez de | Use |
| --- | --- |
| `sleep` | `Amp\delay` ou `React\Async\delay` |
| PDO | `amphp/postgres`, `amphp/mysql`, `react/mysql` |
| `file_get_contents` de um endereço | o cliente HTTP da biblioteca |
| conta demorada | `amphp/parallel`, que usa outros processos |

## Qual escolher

- **AMPHP** se você prefere código que parece comum. Desde a versão 3 é toda baseada em Fibers.
- **ReactPHP** se já usa promessas ou precisa de uma peça que só ela tem. Existe desde 2012.
- **Nenhuma** se é só uma página com três consultas: o cliente HTTP do framework já faz juntas.

A AMPHP usa o **Revolt**, um laço de eventos que outras bibliotecas também podem usar. Há um adaptador para o ReactPHP rodar sobre ele, e as duas convivem.

O lugar natural delas é um programa que fica ligado: um servidor de WebSocket, um robô que acompanha muitos endereços, um consumidor que faz muitas chamadas. Aí valem os cuidados de [processos que ficam ligados](/conceitos/php-de-longa-duracao).

> [!nao] Não misture sem querer
>
> Assíncrono espalhado em um projeto comum traz pouco e complica muito. Isole em um programa à parte, com nome e motivo próprios.

> [!atencao] O que fica
>
> Um laço, muitas esperas. Tudo o que roda ali precisa saber pausar. Uma chamada comum e demorada para todo mundo.
