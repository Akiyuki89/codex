> [!definicao]
>
> Os **operadores lógicos** juntam perguntas de sim ou não. `&&` é **e**. `||` é **ou**. `!` é **não**.

> [!analogia] Quem pode levar fiado
>
> O Seu Nino tem uma regra. Leva fiado quem é cliente antigo **e** não está devendo. Falhou a primeira, ele **nem abre o caderno** para ver a segunda. Já o desconto é para quem é aposentado **ou** faz aniversário: disse que é aposentado, ele não pede a data de nascimento. Ele só pergunta o que ainda pode mudar a resposta.

```animacao
quem-leva-fiado-php
```

## As três

```php regras.php
<?php

$antigo = true;
$devendo = false;
$aposentado = false;
$aniversario = true;

var_dump($antigo && !$devendo);
var_dump($aposentado || $aniversario);
var_dump(!$antigo);
```

Rodando com `php regras.php`:

```text saída
bool(true)
bool(true)
bool(false)
```

| A | B | `A && B` | `A \|\| B` |
| --- | --- | --- | --- |
| sim | sim | sim | sim |
| sim | não | **não** | sim |
| não | sim | **não** | sim |
| não | não | não | **não** |

## Ele não faz pergunta à toa

```php curto.php
<?php

function consultarCaderno(): bool
{
    echo "(abri o caderno) ";
    return true;
}

$antigo = false;
var_dump($antigo && consultarCaderno());

$antigo = true;
var_dump($antigo && consultarCaderno());
```

Rodando com `php curto.php`:

```text saída
bool(false)
(abri o caderno) bool(true)
```

Na primeira vez, a função **nem foi chamada**. Não era preciso. Isso se chama **curto-circuito**, e serve para duas coisas:

- **Proteger**: `$cliente !== null && $cliente->ativo`. Se não há cliente, a segunda parte nem roda, e não dá erro
- **Economizar**: ponha a pergunta barata primeiro, e a que vai ao banco depois

## Misturou? Parênteses

```php mistura.php
<?php

$aposentado = true;
$aniversario = false;
$compraGrande = false;

var_dump($aposentado || $aniversario && $compraGrande);
var_dump(($aposentado || $aniversario) && $compraGrande);
```

Rodando com `php mistura.php`:

```text saída
bool(true)
bool(false)
```

As mesmas palavras, duas regras. O `&&` é resolvido antes do `||`, como o vezes antes do mais. Ninguém deveria precisar lembrar disso: ponha os parênteses e a regra fica visível.

## Dê nome à pergunta

```php nomes.php
<?php

$total = 120;
$km = 4;
$cliente = ['antigo' => true, 'deve' => 0];

$podeFiado = $cliente['antigo'] && $cliente['deve'] === 0;
$entregaHoje = $total >= 50 && $km <= 10;

if ($podeFiado && $entregaHoje) {
    echo "Sai hoje, e na conta.\n";
}
```

Rodando com `php nomes.php`:

```text saída
Sai hoje, e na conta.
```

O `if` virou uma frase. Compare com as quatro perguntas espremidas na mesma linha.

## Negar com cuidado

`!($a && $b)` é o mesmo que `!$a || !$b`: ao negar, o **e** vira **ou**. Se a frase tem dois “não”, reescreva. `if (!$naoEntregue)` faz todo mundo parar para pensar.

- [ ] Onde há `&&` e `||` juntos, há parênteses
- [ ] Condições longas têm nome

> [!nao] `xor`
>
> Existe o “um ou outro, mas não os dois”. É raro. Quase sempre `$a !== $b` diz a mesma coisa com mais clareza.

> [!atencao] `and` e `or`
>
> Parecem iguais, mas vêm **depois** do `=` na ordem. Em `$ok = $a and $b`, guarda-se só `$a`. Fique com `&&` e `||`.
