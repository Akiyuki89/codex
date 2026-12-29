> [!definicao]
>
> Um array pode guardar **outros arrays**. É assim que se representa uma tabela, em que cada item é uma linha com vários campos.

> [!analogia] Caixas de mudança
>
> Na mudança há uma caixa “cozinha”. Dentro dela, uma caixa menor, “talheres”. Dentro, os garfos. Para achar um garfo, você segue a ordem: cozinha, talheres, garfo. Com duas caixas, é fácil. Com seis, uma dentro da outra, você nem lembra por que abriu a primeira.

```animacao
caixas-de-mudanca-php
```

## Uma lista de pedidos

```php pedidos.php
<?php

$pedidos = [
    ['cliente' => 'Marta', 'itens' => ['lírio' => 3, 'rosa' => 12]],
    ['cliente' => 'João', 'itens' => ['cravo' => 6]],
];

echo $pedidos[0]['cliente'], "\n";
echo $pedidos[0]['itens']['rosa'], "\n";
echo count($pedidos[1]['itens']), "\n";
```

Rodando com `php pedidos.php`:

```text saída
Marta
12
1
```

Leia por partes, da esquerda para a direita. `$pedidos[0]` é o primeiro pedido, `['itens']` são os itens dele, e `['rosa']` é quantas rosas.

## Percorrer

```php percorre.php
<?php

$pedidos = [
    ['cliente' => 'Marta', 'itens' => ['lírio' => 3, 'rosa' => 12]],
    ['cliente' => 'João', 'itens' => ['cravo' => 6]],
];

foreach ($pedidos as $pedido) {
    echo $pedido['cliente'], "\n";

    foreach ($pedido['itens'] as $flor => $quantidade) {
        echo "  $quantidade x $flor\n";
    }
}
```

Rodando com `php percorre.php`:

```text saída
Marta
  3 x lírio
  12 x rosa
João
  6 x cravo
```

Um laço para cada nível. Os nomes ajudam: `$pedidos`, `$pedido`, `$flor`.

## Acrescentar lá dentro

```php acrescenta.php
<?php

$pedidos = [['cliente' => 'Marta', 'itens' => []]];

$pedidos[0]['itens']['rosa'] = 12;
$pedidos[] = ['cliente' => 'Bia', 'itens' => ['lírio' => 1]];

echo json_encode($pedidos, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT), "\n";
```

Rodando com `php acrescenta.php`:

```text saída
[
    {
        "cliente": "Marta",
        "itens": {
            "rosa": 12
        }
    },
    {
        "cliente": "Bia",
        "itens": {
            "lírio": 1
        }
    }
]
```

`json_encode` com `JSON_PRETTY_PRINT` é um bom jeito de **enxergar** um array cheio de níveis. O `print_r` também serve.

## Tirar uma coluna

```php coluna.php
<?php

$clientes = [
    ['id' => 10, 'nome' => 'Marta', 'cidade' => 'Santos'],
    ['id' => 25, 'nome' => 'João', 'cidade' => 'Campinas'],
];

echo implode(', ', array_column($clientes, 'nome')), "\n";

$porId = array_column($clientes, null, 'id');
echo $porId[25]['nome'], "\n";
```

Rodando com `php coluna.php`:

```text saída
Marta, João
João
```

A segunda forma é um truque muito útil: transforma a lista em um armário etiquetado pelo `id`. Achar o cliente 25 passa a ser **direto**, sem procurar um por um.

## Agrupar

```php agrupa.php
<?php

$vendas = [['Centro', 80], ['Praia', 60], ['Centro', 45]];
$porBairro = [];

foreach ($vendas as [$bairro, $total]) {
    $porBairro[$bairro][] = $total;
}

echo json_encode($porBairro), "\n";
```

Rodando com `php agrupa.php`:

```text saída
{"Centro":[80,45],"Praia":[60]}
```

`$porBairro[$bairro][]` cria o grupo na primeira vez e acrescenta nas outras.

- [ ] Sei dizer em voz alta o que cada par de colchetes abre
- [ ] Uso `array_column` em vez de um laço para uma coluna

> [!nao] Um nível pode faltar
>
> `$pedido['cliente']['endereco']['rua'] ?? 'sem rua'` é seguro, mesmo que falte qualquer um dos três.

> [!atencao] Array de array de array de array
>
> `$dados[0]['x'][3]['y']['z']` ninguém entende na semana seguinte. Passou de dois níveis, dê nome às partes com variáveis, ou crie classes.
