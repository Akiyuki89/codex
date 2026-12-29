> [!definicao]
>
> Um **array associativo** guarda pares de **chave e valor**. Em vez de “o terceiro”, você pede “o preço da rosa”.

> [!analogia] O armário de gavetinhas
>
> A loja de jardinagem tem um armário com cem gavetinhas, cada uma com uma etiqueta: “parafuso 5”, “arame”, “barbante”. Você lê a etiqueta e abre. Ninguém diz “a vigésima terceira”. E não pode haver duas com a **mesma** etiqueta: se alguém cola uma repetida, a de baixo some.

```animacao
armario-de-gavetinhas-php
```

## Criar e usar

```php precos.php
<?php

$precos = [
    'rosa' => 5,
    'lírio' => 8,
];

echo $precos['lírio'], "\n";

$precos['girassol'] = 7;
$precos['rosa'] = 6;

foreach ($precos as $flor => $preco) {
    echo "$flor: $preco\n";
}
```

Rodando com `php precos.php`:

```text saída
8
rosa: 6
lírio: 8
girassol: 7
```

A seta `=>` liga a chave ao valor. A mesma linha serve para **criar** uma gaveta (`girassol`) e para **trocar** o que há em uma que já existe (`rosa`).

## Existe essa chave?

```php existe.php
<?php

$pedido = ['cliente' => 'Marta', 'cartao' => null];

var_dump(isset($pedido['cliente']));
var_dump(isset($pedido['cartao']));
var_dump(array_key_exists('cartao', $pedido));
echo $pedido['endereco'] ?? 'retira na loja', "\n";
```

Rodando com `php existe.php`:

```text saída
bool(true)
bool(false)
bool(true)
retira na loja
```

A gaveta `cartao` existe e está vazia. `isset` diz “não há nada”. `array_key_exists` diz “a gaveta está aí”. Na maioria das vezes, você quer o `isset`, ou direto o `??`.

## Contar com um array

Um uso que aparece o tempo todo:

```php conta.php
<?php

$vendas = ['rosa', 'lírio', 'rosa', 'cravo', 'rosa', 'lírio'];
$total = [];

foreach ($vendas as $flor) {
    $total[$flor] = ($total[$flor] ?? 0) + 1;
}

print_r($total);
```

Rodando com `php conta.php`:

```text saída
Array
(
    [rosa] => 3
    [lírio] => 2
    [cravo] => 1
)
```

Leia o miolo: “o total desta flor é o que já havia, **ou zero**, mais um”. Para esse caso exato existe até uma função pronta, `array_count_values`.

## O que pode ser chave

Só **texto** ou **número inteiro**. E há uma conversão que pega gente:

```php chaves.php
<?php

$x = [];
$x['7'] = 'a';
$x[7] = 'b';
$x['07'] = 'c';

var_dump($x);
```

Rodando com `php chaves.php`:

```text saída
array(2) {
  [7]=>
  string(1) "b"
  ["07"]=>
  string(1) "c"
}
```

`'7'` virou o número 7, e as duas primeiras são a **mesma** gaveta. `'07'`, com zero à esquerda, continuou texto. Cuidado com CEP e código de barras usados como chave.

## Só as chaves, só os valores

`array_keys($precos)` dá a lista das etiquetas. `array_values($precos)` dá a lista do conteúdo.

- [ ] Uso `??` para chaves que podem faltar
- [ ] As chaves seguem um padrão só: tudo minúsculo, sem acento

> [!nao] Quando virar classe
>
> `$pedido['clinete']` é um erro de digitação que só dá aviso ao rodar. Se o mesmo array de cinco chaves passeia por dez funções, ele quer ser uma **classe**, e o editor passa a conferir os nomes.

> [!atencao] Copiar a posição
>
> `$precos[0]` não é “o primeiro preço”. Neste array não há chave `0`. Para o primeiro, `array_first($precos)`.
