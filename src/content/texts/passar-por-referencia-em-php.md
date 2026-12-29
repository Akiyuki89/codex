> [!definicao]
>
> Passar **por referência** é entregar à função a sua própria variável, e não uma cópia do valor. O que ela mudar, muda para você.

> [!analogia] Emprestar o caderno
>
> Pedir ao Téo: “**me diga** quanto deu a soma”. Ele olha, calcula e responde, e o caderno fica como estava. Outra coisa é entregar o **caderno e a caneta**: ele volta riscado, e você só descobre o que mudou lendo tudo. Às vezes é isso que se quer. Só que é bom saber **antes** de entregar.

```animacao
emprestar-o-caderno-php
```

## Cópia e referência

```php dois.php
<?php
declare(strict_types=1);

function dobraCopia(int $x): void
{
    $x *= 2;
}

function dobraMesmo(int &$x): void
{
    $x *= 2;
}

$rosas = 12;
dobraCopia($rosas);
echo $rosas, "\n";

dobraMesmo($rosas);
echo $rosas, "\n";
```

Rodando com `php dois.php`:

```text saída
12
24
```

A diferença é um `&` na **declaração**. Olhe agora só para as chamadas: `dobraCopia($rosas)` e `dobraMesmo($rosas)` são idênticas na forma. Quem lê não tem como saber que uma delas mudou a variável.

## O jeito que se explica

```php devolve.php
<?php
declare(strict_types=1);

function dobrar(int $x): int
{
    return $x * 2;
}

$rosas = 12;
$rosas = dobrar($rosas);
echo $rosas, "\n";
```

Rodando com `php devolve.php`:

```text saída
24
```

O `$rosas = ` conta tudo.

## Onde o PHP usa

Você já usou sem perceber:

```php padrao.php
<?php

$flores = ['rosa', 'cravo'];
sort($flores);
echo implode(' ', $flores), "\n";

if (preg_match('/(\d{5})-(\d{3})/', 'CEP 11060-002', $partes)) {
    echo $partes[1], ' ', $partes[2], "\n";
}
```

Rodando com `php padrao.php`:

```text saída
cravo rosa
11060 002
```

O `$partes` nem existia antes. O `preg_match` já devolve “achou ou não”, e usa a referência para entregar uma **segunda** resposta. É o costume de funções antigas.

## Só variáveis

```php literal.php
<?php

$ultima = array_pop(['rosa', 'cravo']);
```

Rodando com `php literal.php`:

```text saída
Fatal error: Uncaught Error: array_pop(): Argument #1 ($array) could not be passed by reference in literal.php:3
```

Não há variável para alterar, e o PHP reclama. Guarde primeiro. Ou use uma função que só lê, como `array_last`.

## Objetos não precisam

Um objeto passado a uma função **já** pode ser alterado por ela, sem `&`. O que se copia é o endereço, e o endereço leva ao mesmo objeto. O artigo sobre [valor e referência](/conceitos/array-por-valor-ou-referencia) mostra a diferença.

- [ ] Minhas funções devolvem em vez de alterar
- [ ] Reconheço as do PHP que alteram: `sort`, `shuffle`, `array_push`, `array_splice`

> [!nao] “Mas é mais rápido”
>
> Não é. O PHP só copia quando alguém altera. Com `&`, às vezes ele faz **mais** trabalho.

> [!atencao] Usar para devolver três coisas
>
> `function calcular($x, &$soma, &$media, &$erro)`. Quem chama precisa criar três variáveis vazias. Devolva um array com nomes, ou um objeto pequeno.
