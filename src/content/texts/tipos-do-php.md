> [!definicao]
>
> O **tipo** diz que espécie de coisa é um valor, e o que se pode fazer com ele. Números somam. Textos se juntam.

> [!analogia] Cada coisa no seu recipiente
>
> Água vai no regador. Terra vai no saco. Sementes vão no pacotinho. Ninguém guarda água em saco de papel. O recipiente já conta **o que se pode fazer**: regar, encher, semear. O tipo é o recipiente do valor. Quando o PHP reclama de tipo, está dizendo que alguém tentou regar com um saco de terra.

```animacao
cada-coisa-no-recipiente-php
```

## Os que você usa todo dia

```php tipos.php
<?php

var_dump('girassol');
var_dump(12);
var_dump(7.5);
var_dump(true);
var_dump(null);
var_dump(['rosa', 'lírio']);
```

Rodando com `php tipos.php`:

```text saída
string(8) "girassol"
int(12)
float(7.5)
bool(true)
NULL
array(2) {
  [0]=>
  string(4) "rosa"
  [1]=>
  string(6) "lírio"
}
```

`var_dump` é o raio X: mostra o **tipo** e depois o valor. Repare no `string(8)`: é o tamanho do texto.

| Tipo | Guarda | Exemplo |
| --- | --- | --- |
| `string` | Texto | `'girassol'` |
| `int` | Número inteiro | `12`, `-3` |
| `float` | Número com casas decimais | `7.5` |
| `bool` | Sim ou não | `true`, `false` |
| `array` | Vários valores | `['rosa', 'lírio']` |
| `null` | Nada | `null` |

Existem outros. `object`, para objetos, é o mais importante, e tem um módulo inteiro. 

## Ponto, e não vírgula

Em código, os decimais usam **ponto**: `7.5`. A vírgula separa coisas. `echo 7,5;` escreve `75`: são dois números, um depois do outro.

Para ler números grandes, o PHP aceita um traço baixo: `1_000_000`.

## Aspas mudam tudo

```php aspas.php
<?php

var_dump(12);
var_dump('12');
var_dump(true);
var_dump('true');
```

Rodando com `php aspas.php`:

```text saída
int(12)
string(2) "12"
bool(true)
string(4) "true"
```

`12` é um número. `'12'` é um **desenho** de número: dois sinais em um papel. E tudo o que vem de um formulário chega como texto, mesmo que a pessoa tenha digitado 12.

## Perguntar o tipo

```php pergunta.php
<?php

$preco = 7.5;

echo get_debug_type($preco), "\n";
var_dump(is_int($preco), is_float($preco));
```

Rodando com `php pergunta.php`:

```text saída
float
bool(false)
bool(true)
```

Cada tipo tem a sua pergunta: `is_string`, `is_array`, `is_bool`, `is_null`. A mais útil para texto que veio de fora é `is_numeric('12')`: “isto **parece** um número?”.

## A variável não tem tipo fixo

A mesma variável pode guardar um número agora e um texto depois. É prático no começo e perigoso em sistemas grandes. Por isso o PHP de hoje deixa você **declarar** os tipos em funções e classes, e o [strict_types](/conceitos/declare-strict-types) faz com que ele cobre.

- [ ] Usei `var_dump` em algo que me confundia
- [ ] Sei por que `'12'` não é `12`

> [!nao] O maior inteiro
>
> Em um computador de 64 bits, `int` vai até 9.223.372.036.854.775.807. Passou disso, o PHP muda para `float` sozinho, e perde precisão. Para números maiores existe a extensão GMP.

> [!atencao] Dinheiro em `float`
>
> 0,1 + 0,2 não dá exatamente 0,3. Guarde o preço em **centavos**, como `int`, ou use o [BCMath](/conceitos/bcmath).
