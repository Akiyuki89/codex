> [!definicao]
>
> O PHP tem uma função para cada tipo de busca em uma lista: por valor igual ou por uma **regra** que você escreve.

> [!analogia] A lista de convidados
>
> Chega alguém à festa da floricultura. Com uma folha de duzentos nomes **fora de ordem**, você lê do primeiro até achar. Uma vez, tudo bem. Com fila na porta, não. Aí você faz o contrário: escreve um **crachá** para cada um e deixa em ordem, e cada pessoa acha o seu na hora. Dá trabalho uma vez, e economiza duzentas.

```animacao
lista-de-convidados-php
```

## Está na lista?

```php esta.php
<?php

$disponiveis = ['rosa', 'lírio', 'cravo'];

var_dump(in_array('lírio', $disponiveis, true));
var_dump(in_array('Lírio', $disponiveis, true));
var_dump(array_search('cravo', $disponiveis, true));
var_dump(array_search('tulipa', $disponiveis, true));
```

Rodando com `php esta.php`:

```text saída
bool(true)
bool(false)
int(2)
bool(false)
```

Maiúscula faz diferença. E ponha sempre o `true` no fim: sem ele, a comparação [converte os tipos](/conceitos/igualdade-no-php) e pode achar o que não existe.

`array_search` devolve a **chave**, ou `false`. Cuidado: se achou no lugar zero, vem `0`, que conta como falso. Compare com `!== false`.

## O primeiro que serve

```php primeiro.php
<?php

$pedidos = [
    ['id' => 1, 'cliente' => 'Marta', 'pago' => true],
    ['id' => 2, 'cliente' => 'João', 'pago' => false],
    ['id' => 3, 'cliente' => 'Bia', 'pago' => false],
];

$devendo = array_find($pedidos, fn (array $p): bool => !$p['pago']);
echo $devendo['cliente'] ?? 'ninguém', "\n";

var_dump(array_any($pedidos, fn (array $p): bool => !$p['pago']));
var_dump(array_all($pedidos, fn (array $p): bool => $p['pago']));
```

Rodando com `php primeiro.php`:

```text saída
João
bool(true)
bool(false)
```

As três chegaram no PHP 8.4, e **param assim que sabem a resposta**.

| Pergunta | Função | Devolve |
| --- | --- | --- |
| Qual o primeiro que serve? | `array_find` | O item, ou `null` |
| Em que chave ele está? | `array_find_key` | A chave, ou `null` |
| Algum serve? | `array_any` | Sim ou não |
| Todos servem? | `array_all` | Sim ou não |

## Muitas buscas: use as chaves

Com 5 mil códigos, e procurando cada um deles:

```php muitas.php
<?php

$codigos = range(1, 5_000);

$inicio = hrtime(true);
$achados = 0;
foreach ($codigos as $codigo) {
    if (in_array($codigo, $codigos, true)) {
        $achados++;
    }
}
$um = hrtime(true) - $inicio;

$inicio = hrtime(true);
$cracha = array_flip($codigos);
$outros = 0;
foreach ($codigos as $codigo) {
    if (isset($cracha[$codigo])) {
        $outros++;
    }
}
$dois = hrtime(true) - $inicio;

echo "$achados e $outros achados\n";
echo 'na lista:   ', number_format($um / 1e6, 2, ',', ''), " ms\n";
echo 'nas chaves: ', number_format($dois / 1e6, 2, ',', ''), " ms\n";
```

Rodando com `php muitas.php`:

```text saída
5000 e 5000 achados
na lista:   12,82 ms
nas chaves: 0,08 ms
```

`in_array` lê a folha do começo a cada pergunta. `array_flip` troca valores por chaves, e `isset` vai **direto** ao crachá. Com a lista maior, a diferença cresce ainda mais.

## Comparar duas listas

```php duas.php
<?php

$pedido = ['rosa', 'tulipa', 'lírio'];
$estoque = ['rosa', 'lírio', 'cravo'];

echo 'tenho: ', implode(', ', array_intersect($pedido, $estoque)), "\n";
echo 'falta: ', implode(', ', array_diff($pedido, $estoque)), "\n";
```

Rodando com `php duas.php`:

```text saída
tenho: rosa, lírio
falta: tulipa
```

`array_diff` responde “o que há na primeira e não na segunda”. A ordem importa.

- [ ] Todo `in_array` tem o `true`
- [ ] Busca dentro de laço usa `isset` nas chaves

> [!nao] Lista vazia
>
> `array_any([])` é `false`, e `array_all([])` é `true`. “Todos os pedidos estão pagos?” Não havendo nenhum, sim. Confira se isso faz sentido para você.

> [!atencao] `if (array_search('rosa', $flores))`
>
> A rosa está no lugar 0. A condição diz que não achou. Se só quer saber **se** está, use `in_array`.
