> [!definicao]
>
> A **conversão automática** é o PHP mudando o tipo de um valor sozinho para a conta fazer sentido. Quem pede de propósito faz um **cast**: `(int) '12'`.

> [!analogia] O ajudante prestativo
>
> O Téo é tão prestativo que **adivinha**. Pedem “dez mais cinco” em um papel rabiscado, e ele traz quinze. Ótimo. No dia em que pedem “põe o dez do lado do cinco”, ele também resolve. Mas um cliente escreve “12 rosas, e não 13”, e ele lê só o 12 e sai correndo. Ajudante assim é bom, desde que você **confira** o que ele entendeu.

```animacao
ajudante-que-adivinha-php
```

## O sinal decide

```php decide.php
<?php

var_dump('10' + 5);
var_dump('10' . 5);
var_dump('1.5' + 1);
var_dump(true + true);
```

Rodando com `php decide.php`:

```text saída
int(15)
string(3) "105"
float(2.5)
int(2)
```

`+` é de números: o texto vira número. O ponto é de textos: o número vira texto. O tipo do valor não manda. Quem manda é o **sinal**.

## Quando o texto não é bem um número

```php quase.php
<?php

var_dump('12 rosas' + 1);

try {
    var_dump('rosas' + 1);
} catch (TypeError $erro) {
    echo $erro->getMessage(), "\n";
}
```

Rodando com `php quase.php`:

```text saída
Warning: A non-numeric value encountered in quase.php on line 3
int(13)
Unsupported operand types: string + int
```

- Começa com número: ele **aproveita o começo** e avisa
- Não tem número nenhum: erro, e para. Antes do PHP 8, virava zero em silêncio

## Pedir de propósito

```php cast.php
<?php

foreach (['12', '12 rosas', 'rosas', '7.9', ''] as $texto) {
    echo str_pad("'$texto'", 12), (int) $texto, "\n";
}
```

Rodando com `php cast.php`:

```text saída
'12'        12
'12 rosas'  12
'rosas'     0
'7.9'       7
''          0
```

O cast **nunca reclama**. `'12 rosas'` virou 12, `'rosas'` virou 0, e `7.9` virou 7: ele corta, não arredonda. Isso é perigoso com dados de fora: o cliente digitou “doze”, e você gravou zero.

| Cast | Vira |
| --- | --- |
| `(int)` | Inteiro, cortando os decimais |
| `(float)` | Número com decimais |
| `(string)` | Texto |
| `(bool)` | Verdadeiro ou falso |

## O jeito que confere

```php confere.php
<?php

foreach (['12', '12 rosas', 'doze'] as $digitado) {
    $quantidade = filter_var($digitado, FILTER_VALIDATE_INT);

    echo $quantidade === false
        ? "'$digitado' não é uma quantidade\n"
        : "ok, $quantidade\n";
}
```

Rodando com `php confere.php`:

```text saída
ok, 12
'12 rosas' não é uma quantidade
'doze' não é uma quantidade
```

`filter_var` só aceita se o texto **inteiro** for um número. Para o que vem de um formulário, é este que você quer.

## O que conta como falso

Em um `if`, tudo vira sim ou não. São “não”: `false`, `null`, `0`, `0.0`, `''`, `'0'` e `[]`. **Todo o resto é “sim”**, inclusive o texto `'false'` e um espaço em branco.

- [ ] Dado de formulário passa por `filter_var`, e não por `(int)`
- [ ] Não somo o que não sei que é número

> [!nao] Os nomes compridos
>
> `(integer)` e `(boolean)` ainda funcionam, mas estão marcados para sair desde o PHP 8.5. Use `(int)` e `(bool)`.

> [!atencao] Confiar porque “sempre funcionou”
>
> Um campo novo no formulário, e chega `'1.200'`. Para o PHP, isso é **um** vírgula dois. O pedido de mil e duzentas rosas virou uma.
