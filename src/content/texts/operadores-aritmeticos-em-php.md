> [!definicao]
>
> Os **operadores aritméticos** são os sinais que fazem contas com números.

> [!analogia] Dividir as flores em vasos
>
> São 50 rosas, e cada vaso leva 12. Quantos vasos ficam cheios? **Quatro**. Quantas rosas sobram na mesa? **Duas**. São duas perguntas diferentes sobre a mesma divisão, e o Seu Nino precisa das duas respostas. O PHP tem um sinal para cada uma.

```animacao
rosas-em-vasos-php
```

## Os sinais

```php contas.php
<?php

$rosas = 50;
$porVaso = 12;

echo $rosas + $porVaso, "\n";
echo $rosas - $porVaso, "\n";
echo $rosas * $porVaso, "\n";
echo $rosas / $porVaso, "\n";
echo intdiv($rosas, $porVaso), " vasos cheios\n";
echo $rosas % $porVaso, " rosas na mesa\n";
echo 2 ** 10, "\n";
```

Rodando com `php contas.php`:

```text saída
62
38
600
4.1666666666667
4 vasos cheios
2 rosas na mesa
1024
```

| Sinal | Conta |
| --- | --- |
| `/` | Divide, com casas decimais se precisar |
| `intdiv(a, b)` | Quantas vezes cabe, sem quebrar |
| `%` | O que **sobra** |
| `**` | Potência: 2 multiplicado por si, 10 vezes |

## Para que serve o resto

Mais do que parece:

```php resto.php
<?php

foreach ([1, 2, 3, 4, 5, 6] as $linha) {
    echo $linha, $linha % 2 === 0 ? ' par' : ' ímpar', $linha % 3 === 0 ? ', fecha o buquê' : '', "\n";
}
```

Rodando com `php resto.php`:

```text saída
1 ímpar
2 par
3 ímpar, fecha o buquê
4 par
5 ímpar
6 par, fecha o buquê
```

Resto **zero** quer dizer “divide certinho”. É assim que se pinta linha sim, linha não, em uma tabela.

## A ordem

```php ordem.php
<?php

echo 10 + 5 * 2, "\n";
echo (10 + 5) * 2, "\n";
```

Rodando com `php ordem.php`:

```text saída
20
30
```

Como na escola: vezes e dividir vêm **antes** de mais e menos. Os parênteses mudam a ordem. Use-os mesmo quando não precisar: quem lê não tem de lembrar da regra.

## Atalhos

| Curto | O mesmo que |
| --- | --- |
| `$total += 5;` | `$total = $total + 5;` |
| `$total *= 2;` | `$total = $total * 2;` |
| `$i++;` | `$i = $i + 1;` |
| `$i--;` | `$i = $i - 1;` |

## Arredondar

```php arredonda.php
<?php

echo round(7.456, 2), ' ', round(7.5), ' ', floor(7.9), ' ', ceil(7.1), "\n";
echo ceil(50 / 12), " vasos para caber tudo\n";
```

Rodando com `php arredonda.php`:

```text saída
7.46 8 7 8
5 vasos para caber tudo
```

`floor` vai para baixo, `ceil` vai para cima e `round` vai para o mais próximo. Para saber quantos vasos **comprar**, é `ceil`: o quinto vai pela metade, mas você precisa dele.

## Dividir por zero

```php zero.php
<?php

try {
    echo 10 / 0;
} catch (DivisionByZeroError $erro) {
    echo $erro->getMessage(), "\n";
}
```

Rodando com `php zero.php`:

```text saída
Division by zero
```

Não existe resposta, e o PHP para. Antes de calcular uma média, pergunte se há pelo menos um item.

- [ ] Sei quando quero `/`, `intdiv` ou `%`
- [ ] Verifico o divisor antes de dividir

> [!nao] Limitar um valor
>
> O PHP 8.6 trouxe o `clamp($valor, $minimo, $maximo)`, que segura um número dentro de uma faixa. `clamp(150, 0, 100)` dá 100. Antes, escrevia-se `max(0, min(100, $valor))`.

> [!atencao] `%` com casas decimais
>
> `7.9 % 2` corta o 7.9 para 7 antes da conta, e avisa. Para resto com decimais, use `fmod(7.9, 2)`.
