> [!definicao]
>
> O **BCMath** é uma extensão do PHP que faz contas com decimais **exatos**. Serve para dinheiro, onde um centavo a mais ou a menos é erro.

> [!analogia] A régua que não tem a marca
>
> Uma régua dividida em **oitavos** mede bem a metade e o quarto. Mas peça a ela um **décimo**: não há marca ali. Você escolhe a mais próxima e segue. Uma vez, ninguém nota. Emende mil pedaços, e a cerca sai torta. O computador usa uma régua dessas para o `float`, e um décimo não tem marca nela.

```animacao
regua-sem-a-marca-php
```

## O problema

```php problema.php
<?php

var_dump(0.1 + 0.2);
var_dump(0.1 + 0.2 === 0.3);
var_dump((int) (19.90 * 100));
```

Rodando com `php problema.php`:

```text saída
float(0.30000000000000004)
bool(false)
int(1989)
```

Veja a última: R$ 19,90 viraram **1989** centavos. O computador guardava 1989,9999..., e o `(int)` cortou. Um centavo sumiu, em silêncio. Isso não é defeito do PHP: acontece em quase toda linguagem.

## Saída 1: centavos

A mais simples, e a que resolve a maioria dos sistemas. Guarde em **centavos**, com números inteiros:

```php centavos.php
<?php

$buque = 1990;
$cartao = 350;
$total = 3 * $buque + $cartao;

echo $total, "\n";
echo 'R$ ', number_format($total / 100, 2, ',', '.'), "\n";
```

Rodando com `php centavos.php`:

```text saída
6320
R$ 63,20
```

Só divide por 100 na hora de **mostrar**. Inteiros não têm surpresa.

## Saída 2: BCMath

Quando há porcentagem, juros ou muitas casas, use `BcMath\Number`:

```php exato.php
<?php

use BcMath\Number;

$preco = new Number('19.90');
$imposto = new Number('0.075');

$total = $preco * 3;
$valorImposto = $total * $imposto;

echo $total, "\n";
echo $valorImposto, "\n";
echo ($total + $valorImposto)->round(2), "\n";
var_dump(new Number('0.1') + new Number('0.2') == new Number('0.3'));
```

Rodando com `php exato.php`:

```text saída
59.70
4.47750
64.18
bool(true)
```

Os sinais de sempre (`+`, `*`) funcionam, e o resultado é exato. Existe desde o PHP 8.4.

Repare que os números entram **entre aspas**. Se você escrever `new Number(0.1)`, sem aspas, o valor já passou pela régua torta antes de chegar.

## As funções antigas

Em muitos projetos, você verá o mesmo com funções. O terceiro número é quantas casas guardar:

```php antigo.php
<?php

echo bcadd('0.1', '0.2', 1), "\n";
echo bcmul('59.70', '0.075', 4), "\n";
echo bcmul('59.70', '0.075', 2), "\n";
```

Rodando com `php antigo.php`:

```text saída
0.3
4.4775
4.47
```

Atenção à última linha: elas **cortam**, não arredondam.

## Qual escolher

| Situação | Use |
| --- | --- |
| Preços, somas, carrinho | Centavos em `int` |
| Imposto, juros, câmbio | `BcMath\Number` |
| Temperatura, distância, nota média | `float`, sem culpa |
| Coluna no banco | `INTEGER` em centavos, ou `NUMERIC(12,2)` |

- [ ] Nenhum valor em dinheiro é `float`
- [ ] Arredondo uma vez só, no fim da conta

> [!nao] Precisa instalar?
>
> No Windows, basta ligar no `php.ini`. No Ubuntu, `sudo apt install php-bcmath`. No Docker, `docker-php-ext-install bcmath`. Os centavos não precisam de nada.

> [!atencao] Arredondar a cada passo
>
> Arredondou o imposto de cada item, e depois o total. A soma não bate com a nota por alguns centavos, e ninguém acha onde. Some tudo exato e arredonde no fim, ou siga a regra que a lei do imposto mandar.
