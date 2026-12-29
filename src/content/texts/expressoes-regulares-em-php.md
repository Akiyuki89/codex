> [!definicao]
>
> Uma **expressão regular** (*regex*) é a descrição de um **formato** de texto: “cinco números, um traço, três números”. O PHP procura no texto tudo o que combina.

> [!analogia] O retrato falado
>
> A Dora perdeu um cliente na feira. Não sabe o nome, mas descreve: “chapéu, barba, sacola azul”. O porteiro olha cada um que passa e compara com a **descrição**. Se disser só “de chapéu”, vão trazer vinte. Se disser “chapéu bege com uma fita de 2 cm”, talvez não tragam nem o certo.

```animacao
retrato-falado-php
```

## As peças

| Peça | Combina com | Peça | Combina com |
| --- | --- | --- | --- |
| `\d` | Um número | `+` | Um ou mais |
| `\w` | Letra sem acento, número ou `_` | `*` | Nenhum ou mais |
| `\s` | Espaço | `?` | Nenhum ou um |
| `.` | Qualquer um | `{5}` | Exatamente cinco |
| `[abc]` | a, b ou c | `(x\|y)` | x ou y |
| `^` | O começo | `$` | O fim |

No PHP, a expressão vai entre dois sinais iguais, quase sempre barras: `/\d+/`. Depois da última, vêm as opções: `i` ignora maiúsculas, `u` entende acentos.

## Conferir

```php cep.php
<?php
declare(strict_types=1);

$formato = '/^\d{5}-?\d{3}$/D';

foreach (['11060-002', '11060002', '1106-002', 'rua 11060-002'] as $texto) {
    echo mb_str_pad($texto, 15), preg_match($formato, $texto) ? 'serve' : 'não', "\n";
}
```

Rodando com `php cep.php`:

```text saída
11060-002      serve
11060002       serve
1106-002       não
rua 11060-002  não
```

- `^` e `$` exigem que o texto **inteiro** combine. Sem eles, o último passaria.
- O `D` no fim evita uma surpresa: sem ele, `$` aceita uma quebra de linha sobrando.

## Tirar pedaços

```php pedacos.php
<?php
declare(strict_types=1);

$linha = '[2027-05-09 14:30] pedido=1042 cliente="Marta Lima" total=9000';

if (preg_match('/pedido=(?<numero>\d+) cliente="(?<cliente>[^"]+)"/', $linha, $achado) === 1) {
    echo $achado['numero'], ' de ', $achado['cliente'], "\n";
}

$texto = 'Rosa a R$ 5,50, lírio a R$ 12,00 e cravo a R$ 3,25';
preg_match_all('/R\$ (\d+,\d{2})/', $texto, $todos);
echo implode(' | ', $todos[1]), "\n";
```

Rodando com `php pedacos.php`:

```text saída
1042 de Marta Lima
5,50 | 12,00 | 3,25
```

Os parênteses guardam o pedaço. `?<numero>` dá um nome a ele. `[^"]+` é “um ou mais, **menos** aspas”.

## Trocar

```php trocar.php
<?php
declare(strict_types=1);

echo preg_replace('/\D/', '', '(13) 99999-0000'), "\n";
echo preg_replace('/\s+/', ' ', "rosas   para\n\n a Marta"), "\n";

echo preg_replace_callback(
    '/\b(\d{3})\.(\d{3})\.(\d{3})-(\d{2})\b/',
    fn(array $m): string => "***.{$m[2]}.***-**",
    'CPF 123.456.789-00 no registro',
), "\n";
```

Rodando com `php trocar.php`:

```text saída
13999990000
rosas para a Marta
CPF ***.456.***-** no registro
```

## Acentos

```php acento.php
<?php
echo preg_match('/^\w+$/', 'lírio'), ' ', preg_match('/^\w+$/u', 'lírio'), "\n";
echo preg_match('/^[\p{L} ]+$/u', 'José da Conceição'), "\n";
```

Rodando com `php acento.php`:

```text saída
0 1
1
```

Em português, use sempre o `u`. `\p{L}` é “qualquer letra, de qualquer idioma”.

## Quando não usar

| Quero | Use |
| --- | --- |
| Saber se contém | `str_contains` |
| Começa ou termina com | `str_starts_with`, `str_ends_with` |
| Separar por vírgula | `explode` |
| Conferir e-mail | `filter_var($x, FILTER_VALIDATE_EMAIL)` |
| Ler HTML | `Dom\HTMLDocument` |

A função simples é mais rápida e diz o que faz. Regex para HTML quebra no primeiro atributo fora de ordem.

## A que trava o servidor

```php lenta.php
<?php
declare(strict_types=1);

$texto = str_repeat('a', 40) . '!';

var_dump(preg_match('/^(a+)+$/', $texto));
echo preg_last_error_msg(), "\n";
var_dump(preg_match('/^a+$/', $texto));
```

Rodando com `php lenta.php`:

```text saída
bool(false)
Backtrack limit exhausted
int(0)
```

Um `+` dentro de outro `+` cria milhões de combinações para testar. O PHP desistiu ao chegar no limite e devolveu `false`, que **não é** “não combinou”. Repare: `0` é não; `false` é **erro**. Por isso, compare com `=== 1`.

:::perigo
Se o texto vem de fora, evite repetição dentro de repetição e limite o tamanho antes. Alguém pode mandar de propósito o texto que trava.
:::

## O que fica

- [ ] Vi se uma função simples resolve.
- [ ] Prendi com `^` e `$` ao conferir.
- [ ] Usei `u` quando há português.
- [ ] Testei com o que **não** deve passar.

> [!nao] Um texto do visitante dentro da regex
>
> Passe por `preg_quote($texto, '/')`. Sem isso, um ponto digitado vira “qualquer caractere”.

> [!atencao] Lembre assim
>
> Descreva o bastante para achar um só. Nem “de chapéu”, nem “fita de 2 cm”.
