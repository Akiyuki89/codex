> [!definicao]
>
> **Aplicação parcial** é chamar uma função com alguns argumentos já preenchidos e outros em aberto. Em vez da resposta, você recebe uma **função** que espera o que falta.

> [!analogia] O carimbo meio pronto
>
> O Seu Nino mandou fazer um carimbo: “Floricultura do Nino. Entregue a ______ em ______”. O nome da loja já está **gravado**. As lacunas, preenche-se na hora. É mais rápido que escrever tudo sempre, e ninguém erra o nome da loja. A interrogação do PHP é essa lacuna.

```animacao
carimbo-meio-pronto-php
```

## A lacuna

```php carimbo.php
<?php
declare(strict_types=1);

$reais = number_format(?, 2, ',', '.');

echo $reais(1234.5), "\n";
echo $reais(7), "\n";
```

Rodando com `php carimbo.php`:

```text saída
1.234,50
7,00
```

`number_format` **não foi chamada** na primeira linha. Três argumentos ficaram gravados, e o primeiro, em aberto. `$reais` é uma função que pede um número.

Antes do 8.6, escrevia-se `fn ($n) => number_format($n, 2, ',', '.')`. Dá no mesmo, com um nome inventado no caminho.

## Escolher as lacunas

```php lacunas.php
<?php
declare(strict_types=1);

function entrega(string $cliente, string $bairro, int $km = 5): string
{
    return "$cliente, $bairro, $km km";
}

$noCentro = entrega(?, 'Centro', ?);
echo $noCentro('Marta', 2), "\n";

$paraMarta = entrega('Marta', ...);
echo $paraMarta('Praia'), "\n";
echo $paraMarta('Praia', 9), "\n";

$perto = entrega(km: 1, ...);
echo $perto('João', 'Centro'), "\n";
```

Rodando com `php lacunas.php`:

```text saída
Marta, Centro, 2 km
Marta, Praia, 5 km
Marta, Praia, 9 km
João, Centro, 1 km
```

| Sinal | Quer dizer |
| --- | --- |
| `?` | Falta **este** argumento, e ele passa a ser obrigatório |
| `...` | Faltam **todos** os outros, com os seus padrões |

Os três pontos sozinhos, `entrega(...)`, você já conhece: é a [função inteira](/conceitos/callables-de-primeira-classe) em aberto.

## Com map

```php mapa.php
<?php
declare(strict_types=1);

$telefones = ['(11) 9876', '(13) 5432'];

$soNumeros = array_map(str_replace(['(', ')', ' '], '', ?), $telefones);

echo implode(', ', $soNumeros), "\n";
```

Rodando com `php mapa.php`:

```text saída
119876, 135432
```

`str_replace` recebe o texto por **último**, e a lacuna vai ali. É onde ela mais brilha: funções do PHP com o dado principal em posições diferentes.

## O valor é gravado na hora

```php hora.php
<?php
declare(strict_types=1);

function agora(string $prefixo, string $texto): string
{
    return "$prefixo $texto";
}

function numero(): string
{
    static $n = 0;
    $n++;
    return "[$n]";
}

$anotar = agora(numero(), ?);

echo $anotar('chegou'), "\n";
echo $anotar('saiu'), "\n";
```

Rodando com `php hora.php`:

```text saída
[1] chegou
[1] saiu
```

Os dois saíram com `[1]`. O `numero()` rodou **uma vez**, quando o carimbo foi feito. Com uma `fn`, rodaria a cada uso. Guarde essa diferença para quando houver data ou sorteio.

- [ ] O projeto roda em PHP 8.6 ou mais novo
- [ ] Sei o que ficou gravado e o que ficou em aberto

> [!nao] E nas versões anteriores?
>
> Uma função de seta faz o mesmo papel, e funciona desde o 7.4. Se o servidor ainda é 8.4, fique com ela: o `?` dá erro de escrita.

> [!atencao] Cinco lacunas
>
> `calcular(?, 2, ?, true, ?)` ninguém lê. Uma ou duas. Acima disso, uma função com nome.
