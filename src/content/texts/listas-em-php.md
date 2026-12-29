> [!definicao]
>
> Uma **lista** guarda vários valores em ordem, em uma variável só. Em PHP, a estrutura que faz isso se chama **array**.

> [!analogia] A prateleira numerada
>
> Na estufa há uma prateleira comprida, com os lugares numerados. Só que o carpinteiro começou a numerar do **zero**. O primeiro vaso está no lugar 0, e o quinto, no 4. Todo mundo estranha na primeira semana. Depois, ninguém mais pensa nisso. Só não esqueça: com cinco vasos, **não há** lugar 5.

```animacao
prateleira-numerada-php
```

## Criar e ler

```php flores.php
<?php

$flores = ['rosa', 'lírio', 'cravo'];

echo $flores[0], "\n";
echo $flores[2], "\n";
echo count($flores), " flores\n";
```

Rodando com `php flores.php`:

```text saída
rosa
cravo
3 flores
```

Colchetes para criar, com vírgulas entre os itens. Colchetes com um número para pegar um.

Em código antigo, você verá `array('rosa', 'lírio')`. É a mesma coisa.

## Acrescentar, trocar e tirar

```php mexe.php
<?php

$flores = ['rosa', 'lírio'];

$flores[] = 'cravo';
$flores[0] = 'rosa branca';
array_unshift($flores, 'girassol');
echo implode(', ', $flores), "\n";

$ultima = array_pop($flores);
$primeira = array_shift($flores);
echo "saíram $primeira e $ultima; ficou ", implode(', ', $flores), "\n";
```

Rodando com `php mexe.php`:

```text saída
girassol, rosa branca, lírio, cravo
saíram girassol e cravo; ficou rosa branca, lírio
```

| Quero | Uso |
| --- | --- |
| Pôr no fim | `$lista[] = $x` |
| Pôr no começo | `array_unshift($lista, $x)` |
| Tirar do fim | `array_pop($lista)` |
| Tirar do começo | `array_shift($lista)` |

`implode` junta os itens em um texto. É o jeito rápido de **ver** uma lista. Um `echo $flores` escreve só a palavra `Array`, com um aviso.

## O primeiro e o último

```php pontas.php
<?php

$flores = ['rosa', 'lírio', 'cravo'];

echo array_first($flores), ' ', array_last($flores), "\n";
var_dump(array_first([]));
```

Rodando com `php pontas.php`:

```text saída
rosa cravo
NULL
```

As duas funções chegaram no PHP 8.5. Antes, o último era `$flores[count($flores) - 1]`: com três itens, a posição é a 2.

## Fora da prateleira

```php fora.php
<?php

$flores = ['rosa', 'lírio', 'cravo'];

echo $flores[3] ?? 'não há', "\n";
echo $flores[3], "\n";
```

Rodando com `php fora.php`:

```text saída
não há
Warning: Undefined array key 3 in fora.php on line 6
```

Pedir um lugar que não existe dá um aviso e devolve nada. Se pode faltar, use o `??`.

## Tirar do meio deixa buraco

```php buraco.php
<?php

$flores = ['rosa', 'lírio', 'cravo'];
unset($flores[1]);

echo json_encode($flores), "\n";
echo json_encode(array_values($flores)), "\n";
```

Rodando com `php buraco.php`:

```text saída
{"0":"rosa","2":"cravo"}
["rosa","cravo"]
```

O `unset` tirou o vaso, e os outros **não andaram**: há um 0 e um 2, sem o 1. Virou outra coisa, tanto que o JSON mudou de forma. `array_values` renumera.

- [ ] Sei que o último é `count - 1`
- [ ] Depois de um `unset`, renumero com `array_values`

> [!nao] Pode misturar tipos
>
> `['rosa', 12, true]` funciona. Mas quem percorre a lista espera que todos sejam parecidos. Se são coisas diferentes sobre o mesmo assunto, você quer um array **associativo**.

> [!atencao] `count` dentro da condição do `for`
>
> Funciona, mas o `foreach` nem precisa dele, e não erra a última posição.
