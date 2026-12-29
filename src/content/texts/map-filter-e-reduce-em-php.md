> [!definicao]
>
> São três funções que recebem uma **lista** e uma **regra**. `map` transforma cada item, `filter` escolhe quais ficam e `reduce` junta todos em um resultado.

> [!analogia] Três bancadas
>
> As flores passam por três bancadas. Na primeira, **cada uma** é limpa: entram cem, saem cem. Na segunda, as murchas são **retiradas**: entram cem, saem oitenta. Na terceira, tudo vira **um** buquê. Quem trabalha em cada bancada só conhece a sua regra, e não precisa saber quantas flores vêm.

```animacao
tres-bancadas-php
```

## Mudar cada um

```php mapa.php
<?php

$precos = [5, 8, 7];

$comAumento = array_map(fn (int $preco): float => $preco * 1.1, $precos);

echo implode(' ', $comAumento), "\n";
```

Rodando com `php mapa.php`:

```text saída
5.5 8.8 7.7
```

`fn ($preco) => ...` é a **regra**: uma função bem curta. Leia “dado um preço, devolva ele vezes 1,1”. Entraram três, saíram três.

## Escolher

```php filtro.php
<?php

$flores = [
    ['nome' => 'rosa', 'estoque' => 0],
    ['nome' => 'lírio', 'estoque' => 4],
    ['nome' => 'cravo', 'estoque' => 9],
];

$disponiveis = array_filter($flores, fn (array $flor): bool => $flor['estoque'] > 0);

echo json_encode(array_keys($disponiveis)), "\n";
echo implode(', ', array_column($disponiveis, 'nome')), "\n";
```

Rodando com `php filtro.php`:

```text saída
[1,2]
lírio, cravo
```

A regra responde **sim ou não**. Quem recebe “sim”, fica.

Olhe as chaves: 1 e 2. O `array_filter` **não renumera**. Se for virar JSON ou se você precisar da posição 0, passe por `array_values`.

## Resumir em um

```php resumo.php
<?php

$pedidos = [['total' => 80], ['total' => 60], ['total' => 45]];

$soma = array_reduce($pedidos, fn (int $ate, array $p): int => $ate + $p['total'], 0);

echo $soma, "\n";
echo array_sum(array_column($pedidos, 'total')), "\n";
```

Rodando com `php resumo.php`:

```text saída
185
185
```

`$ate` é o que já foi somado até ali, e começa em `0`, o último argumento. A cada item, a regra devolve o novo valor.

O `reduce` é o mais difícil dos três, e o menos necessário. Para somar, `array_sum` diz tudo. Há também `max`, `min` e `count`.

## Juntos

Quanto rendem as flores em estoque?

```php junto.php
<?php

$flores = [
    ['nome' => 'rosa', 'preco' => 5, 'estoque' => 0],
    ['nome' => 'lírio', 'preco' => 8, 'estoque' => 4],
    ['nome' => 'cravo', 'preco' => 3, 'estoque' => 9],
];

$emEstoque = array_filter($flores, fn (array $f): bool => $f['estoque'] > 0);
$valores = array_map(fn (array $f): int => $f['preco'] * $f['estoque'], $emEstoque);

echo array_sum($valores), "\n";
```

Rodando com `php junto.php`:

```text saída
59
```

Um passo por linha, com nome. É melhor que tudo aninhado em uma linha só, que se lê de dentro para fora. O PHP 8.5 trouxe o operador `|>`, que resolve isso de outro jeito, e você o verá no módulo de funções.

## Laço ou função?

| Situação | Prefira |
| --- | --- |
| Transformar ou escolher, com regra curta | `array_map`, `array_filter` |
| Gravar, enviar, imprimir | `foreach` |
| Parar no meio | `foreach` com `break` |
| Regra de dez linhas | `foreach`, ou uma função com nome |

- [ ] Renumero depois do `array_filter` quando importa
- [ ] Não uso `array_map` para imprimir

> [!nao] A ordem dos argumentos
>
> `array_map(regra, lista)`, mas `array_filter(lista, regra)`. É ao contrário mesmo, e todo mundo confunde. O editor ajuda.

> [!atencao] `array_filter` sem regra
>
> `array_filter([5, 0, null, 'x'])` tira tudo o que conta como falso, **inclusive o zero**. Escreva a regra: `fn ($x) => $x !== null`.
