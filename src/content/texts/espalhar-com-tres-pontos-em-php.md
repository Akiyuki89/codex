> [!definicao]
>
> O operador `...`, **espalhar**, tira os itens de dentro de um array e os põe, um por um, onde você está escrevendo.

> [!analogia] Virar a caixa na mesa
>
> Há uma caixa de rosas e uma de lírios, e você quer um arranjo com as duas. Se puser as **caixas** no vaso, terá um vaso com duas caixas. O que você quer é **virar** cada caixa sobre a mesa e misturar as flores. Os três pontos viram a caixa.

```animacao
virar-a-caixa-php
```

## Juntar

```php junta.php
<?php

$rosas = ['branca', 'vermelha'];
$lirios = ['amarelo'];

echo json_encode([$rosas, $lirios]), "\n";
echo json_encode([...$rosas, ...$lirios]), "\n";
echo json_encode(['folhagem', ...$rosas, 'fita']), "\n";
```

Rodando com `php junta.php`:

```text saída
[["branca","vermelha"],["amarelo"]]
["branca","vermelha","amarelo"]
["folhagem","branca","vermelha","fita"]
```

A primeira linha guardou **as caixas**: uma lista com duas listas. A segunda virou tudo na mesa.

## Com chaves: padrões e escolhas

```php opcoes.php
<?php

$padrao = ['cor' => 'branca', 'fita' => 'dourada', 'cartao' => false];
$pedido = ['cor' => 'azul', 'cartao' => true];

echo json_encode([...$padrao, ...$pedido]), "\n";
echo json_encode([...$pedido, ...$padrao]), "\n";
```

Rodando com `php opcoes.php`:

```text saída
{"cor":"azul","fita":"dourada","cartao":true}
{"cor":"branca","cartao":false,"fita":"dourada"}
```

Com chave repetida, **o último vence**. Por isso o padrão vem primeiro, e a escolha do cliente vem depois. Trocar a ordem ignora o cliente, como mostra a segunda linha.

## Copiar mudando uma coisa

```php copia.php
<?php

$pedido = ['cliente' => 'Marta', 'situacao' => 'pago'];

$enviado = [...$pedido, 'situacao' => 'enviado'];

echo $pedido['situacao'], ' e ', $enviado['situacao'], "\n";
```

Rodando com `php copia.php`:

```text saída
pago e enviado
```

O original ficou como estava. Esse jeito de “copiar com uma diferença” evita muita confusão.

## Em uma chamada

```php chama.php
<?php
declare(strict_types=1);

function etiqueta(string $flor, int $quantidade, string $cor = 'branca'): string
{
    return "$quantidade $flor ($cor)";
}

$dados = ['rosa', 12];
echo etiqueta(...$dados), "\n";

$dados = ['quantidade' => 3, 'flor' => 'lírio', 'cor' => 'amarela'];
echo etiqueta(...$dados), "\n";
echo max(...[5, 8, 7]), "\n";
```

Rodando com `php chama.php`:

```text saída
12 rosa (branca)
3 lírio (amarela)
8
```

Cada item virou um argumento. Se há chaves, elas são usadas como **nomes**, e a ordem deixa de importar.

## Três pontos têm três usos

| Onde | Faz |
| --- | --- |
| `[...$lista]` | Espalha dentro de um array |
| `funcao(...$lista)` | Espalha nos argumentos |
| `function f(...$itens)` | O contrário: **recolhe** o que vier em uma lista |

- [ ] O padrão vem antes, e a escolha, depois
- [ ] Sei se estou espalhando ou recolhendo

> [!nao] E o `array_merge`?
>
> Faz o mesmo que `[...$a, ...$b]`. Os dois são bons. Com uma lista de listas, `array_merge(...$listas)` junta todas de uma vez, e é muito usado.

> [!atencao] Espalhar dentro de um laço
>
> `$tudo = [...$tudo, ...$parte]` recopia tudo a cada volta. Com milhares de voltas, fica lento. Guarde as partes e junte uma vez no fim.
