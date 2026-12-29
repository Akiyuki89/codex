> [!definicao]
>
> `declare(strict_types=1);` liga o **modo estrito**: ao chamar uma função que pede um inteiro, só um inteiro serve. O PHP não converte mais por você.

> [!analogia] O porteiro que lê a lista
>
> Um porteiro **simpático** deixa entrar quem tem nome parecido: “Marta, Marina, deve ser a mesma”. Na maior parte dos dias, dá certo. O porteiro **rigoroso** lê a lista: não é Marina, não entra. Parece antipático. Só que, quando há um engano, ele aparece **na porta**, e não lá dentro, com a festa pela metade.

```animacao
porteiro-que-le-a-lista-php
```

## Sem a linha

```php frouxo.php
<?php

function dobrar(int $rosas): int
{
    return $rosas * 2;
}

var_dump(dobrar('12'));
```

Rodando com `php frouxo.php`:

```text saída
int(24)
```

A função pede `int`. Chegou o texto `'12'`. O PHP converteu calado, e deu certo **desta vez**.

## Com a linha

```php estrito.php
<?php

declare(strict_types=1);

function dobrar(int $rosas): int
{
    return $rosas * 2;
}

var_dump(dobrar(12));
var_dump(dobrar('12'));
```

Rodando com `php estrito.php`:

```text saída
int(24)
Fatal error: Uncaught TypeError: dobrar(): Argument #1 ($rosas) must be of type int, string given, called in estrito.php on line 11 and defined in estrito.php:5
Stack trace:
```

Leia a mensagem: *o argumento 1 deve ser int, e veio string*. E ela diz **quem chamou** com o valor errado.

O engano ainda existe. A diferença é onde ele aparece: na linha certa, no primeiro teste, e não três telas depois, em um total esquisito.

## O que ela não faz

| Continua igual | Por quê |
| --- | --- |
| `'10' + 5` dá 15 | Vale para **chamadas de função**, e não para contas |
| `==` continua convertendo | Use [===](/conceitos/igualdade-no-php) |
| Outro arquivo sem a linha | Cada arquivo escolhe para as chamadas que **ele** faz |

Uma única troca continua permitida: um `int` onde se pede `float`. O 5 vira 5.0, e nada se perde.

## Onde pôr

Sempre a **primeira** coisa do arquivo:

```php
<?php

declare(strict_types=1);

// o resto
```

Se houver qualquer coisa antes, até um `echo`, o PHP se recusa a rodar.

## Então, o que faço com o que vem do formulário?

Do formulário tudo chega como texto. Converta **na entrada**, conferindo:

```php entrada.php
<?php

declare(strict_types=1);

function dobrar(int $rosas): int
{
    return $rosas * 2;
}

$digitado = '12';
$rosas = filter_var($digitado, FILTER_VALIDATE_INT);

if ($rosas === false) {
    echo "Digite um número.\n";
} else {
    echo dobrar($rosas), "\n";
}
```

Rodando com `php entrada.php`:

```text saída
24
```

Daí para dentro, o programa inteiro trabalha com números de verdade.

- [ ] Todo arquivo novo começa com a linha
- [ ] O que vem de fora é conferido na entrada

> [!nao] Neste curso
>
> Daqui em diante, os exemplos com funções usam `strict_types`. É o costume dos projetos atuais, e ferramentas de estilo podem pôr a linha por você.

> [!atencao] Ligar em um sistema antigo, tudo de uma vez
>
> Cem arquivos novos com `TypeError` na mesma tarde. Ligue um por um, começando pelos que têm teste.
