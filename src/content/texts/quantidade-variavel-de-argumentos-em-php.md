> [!definicao]
>
> Uma função **variádica** aceita qualquer quantidade de argumentos. Os três pontos antes do nome recolhem todos em um array.

> [!analogia] O cesto na porta
>
> Para a festa da rua, o Seu Nino pôs um cesto na porta: “deixe aqui a sua flor”. Uma pessoa deixa uma, outra deixa cinco. O cesto **aceita quantas vierem**, e no fim há uma coisa só para carregar: o cesto. Ele não pendurou vinte ganchos imaginando que viriam vinte.

```animacao
cesto-na-porta-php
```

## Recolher

```php somar.php
<?php
declare(strict_types=1);

function somar(int ...$precos): int
{
    return array_sum($precos);
}

echo somar(5, 8), "\n";
echo somar(5, 8, 7, 3, 2), "\n";
echo somar(), "\n";
```

Rodando com `php somar.php`:

```text saída
13
25
0
```

Dentro da função, `$precos` é um **array** comum. Sem argumento nenhum, ele chega vazio. E o `int` vale para **cada** valor: um texto ali daria erro.

## Com outros antes

```php cartao.php
<?php
declare(strict_types=1);

function cartao(string $para, string ...$linhas): string
{
    return "Para $para:\n  " . implode("\n  ", $linhas);
}

echo cartao('Marta', 'Feliz aniversário!', 'Com carinho,', 'João'), "\n";
```

Rodando com `php cartao.php`:

```text saída
Para Marta:
  Feliz aniversário!
  Com carinho,
  João
```

O primeiro argumento vai para `$para`, e **todo o resto** vai para `$linhas`. Por isso o cesto vem sempre por último: depois dele não sobraria nada.

## Já tenho uma lista

```php espalha.php
<?php
declare(strict_types=1);

function somar(int ...$precos): int
{
    return array_sum($precos);
}

$carrinho = [5, 8, 7];
echo somar(...$carrinho), "\n";
```

Rodando com `php espalha.php`:

```text saída
20
```

Os mesmos três pontos, com sentido contrário: na **chamada** eles espalham, e na **declaração** eles recolhem.

Se quem chama quase sempre tem uma lista na mão, declare `array $precos` e pronto.

## Repassar tudo para outra função

```php repassa.php
<?php
declare(strict_types=1);

function cronometrar(callable $funcao, mixed ...$argumentos): mixed
{
    $inicio = hrtime(true);
    $resposta = $funcao(...$argumentos);
    $ms = (hrtime(true) - $inicio) / 1e6;
    echo $ms < 1000 ? "levou menos de um segundo\n" : "demorou\n";

    return $resposta;
}

echo cronometrar('str_repeat', 'flor ', times: 3), "\n";
```

Rodando com `php repassa.php`:

```text saída
levou menos de um segundo
flor flor flor 
```

`cronometrar` não sabe quantos argumentos a outra função pede. Recolhe todos e espalha de novo, com nomes e tudo. É a base de muita ferramenta: registrar, medir, tentar outra vez.

- [ ] Usei só quando quem chama tem valores soltos
- [ ] Ele é o último parâmetro

> [!nao] `func_get_args()`
>
> É o jeito antigo: a função não declarava nada e pescava os argumentos lá dentro. Se encontrar, troque pelos três pontos. Quem lê a declaração passa a saber o que ela aceita.

> [!atencao] Aceitar qualquer coisa
>
> `function criar(...$dados)` com seis valores esperados em certa ordem. Não há tipos nem nomes, e o editor não ajuda. Declare os seis.
