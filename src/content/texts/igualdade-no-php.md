> [!definicao]
>
> `===` pergunta se duas coisas são iguais em **valor e tipo**. `==` pergunta se ficam iguais **depois de converter**. Na dúvida, `===`.

> [!analogia] Conferir a chave
>
> A Dora traz uma chave e pergunta: “é esta?”. Você pode olhar de longe e dizer “**parece**”. Ou pode encostar uma na outra e ver dente por dente. De longe, a chave do portão e a do depósito são iguais. Descobre-se a diferença com a caminhonete ligada e a porta fechada. Os três sinais de igual encostam uma chave na outra.

```animacao
conferir-a-chave-php
```

## Os dois lado a lado

```php iguais.php
<?php

$pares = [[12, '12'], [0, ''], [0, 'rosa'], [null, false], ['1', '01'], ['1e3', '1000'], ['abc', 'abc']];

foreach ($pares as [$a, $b]) {
    printf("%-6s %-7s ", var_export($a, true), var_export($b, true));
    echo '==: ', $a == $b ? 'sim' : 'não', '  ===: ', $a === $b ? 'sim' : 'não', "\n";
}
```

Rodando com `php iguais.php`:

```text saída
12     '12'    ==: sim  ===: não
0      ''      ==: não  ===: não
0      'rosa'  ==: não  ===: não
NULL   false   ==: sim  ===: não
'1'    '01'    ==: sim  ===: não
'1e3'  '1000'  ==: sim  ===: não
'abc'  'abc'   ==: sim  ===: sim
```

Olhe para `'1e3'` e `'1000'`. São dois **textos** diferentes, e o `==` disse que são iguais, porque os dois “parecem” o número mil. Imagine isso comparando dois códigos de cupom.

A coluna do `===` não tem surpresa nenhuma. É esse o motivo de preferi-lo.

## Os três sinais

| Sinal | Faz |
| --- | --- |
| `=` | **Guarda** um valor |
| `==` | Compara, convertendo antes |
| `===` | Compara sem converter |
| `!==` | “É diferente?”, sem converter |

## O erro de um sinal só

```php um.php
<?php

$pago = false;

if ($pago = true) {
    echo "Pode entregar!\n";
}
```

Rodando com `php um.php`:

```text saída
Pode entregar!
```

O pedido **não estava pago**. Mas `$pago = true` não perguntou: guardou `true`, e o `if` viu verdadeiro. Não há aviso nenhum. O editor costuma pintar essa linha, e vale prestar atenção.

## Onde a comparação frouxa se esconde

Algumas funções comparam por dentro, e usam `==` se você não disser nada:

```php lista.php
<?php

$cupons = ['1000', '2000'];

var_dump(in_array('1e3', $cupons));
var_dump(in_array('1e3', $cupons, true));
```

Rodando com `php lista.php`:

```text saída
bool(true)
bool(false)
```

O `true` no fim liga o modo estrito. Ponha sempre, em `in_array` e em `array_search`. O `switch` também compara com `==`, e o `match`, mais novo, com `===`.

## “Mas do formulário vem texto!”

Isso mesmo: `$_POST['quantidade'] === 12` nunca é verdade, porque chega `'12'`. A saída não é voltar para o `==`. É [converter na entrada](/conceitos/conversao-de-tipos-em-php), uma vez, conferindo. Depois disso, `===` em todo lugar.

- [ ] Só uso `===` e `!==`
- [ ] Todo `in_array` tem o `true`

> [!nao] Senhas e códigos secretos
>
> Não compare com `===`, que responde mais rápido quando o erro está no começo, e isso vaza informação. Use `password_verify` para senhas e `hash_equals` para códigos.

> [!atencao] `==` com `null`
>
> `$valor == null` é verdade para `null`, `0`, `''`, `false` e `[]`. Escreva o que você quer: `$valor === null`.
