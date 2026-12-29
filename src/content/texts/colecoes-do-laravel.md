> [!definicao]
>
> Uma **coleção** é um objeto que embrulha uma lista e oferece métodos para trabalhar com ela. Tudo que o Eloquent devolve em `get()` é uma coleção.

> [!analogia] A linha de lavar louça
>
> A pilha de pratos passa por uma pessoa que raspa, outra que lava, outra que seca, outra que separa por tamanho. Cada uma faz **uma** coisa e passa adiante. Quem olha entende o processo sem perguntar. Só há um cuidado: se dava para usar menos pratos no almoço, nem a melhor linha compensa.

```animacao
linha-de-lavar-louca-php
```

## A linha

```php prova.php
<?php

$vendas = collect([
    ['flor' => 'rosa', 'cor' => 'vermelha', 'qtd' => 12, 'centavos' => 550],
    ['flor' => 'lírio', 'cor' => 'branca', 'qtd' => 3, 'centavos' => 1200],
    ['flor' => 'rosa', 'cor' => 'branca', 'qtd' => 6, 'centavos' => 600],
    ['flor' => 'cravo', 'cor' => 'vermelha', 'qtd' => 0, 'centavos' => 400],
]);

echo $vendas
    ->filter(fn (array $v): bool => $v['qtd'] > 0)
    ->groupBy('flor')
    ->map(fn ($grupo) => $grupo->sum(fn (array $v): int => $v['qtd'] * $v['centavos']))
    ->sortDesc()
    ->map(fn (int $total, string $flor): string => str_pad($flor, 8) . number_format($total / 100, 2, ',', '.'))
    ->implode("\n"), "\n";
```

Rodando com `php prova.php`:

```text saída
rosa    102,00
lírio  36,00
```

Leia de cima para baixo: tira os zerados, junta por flor, soma cada grupo, ordena, escreve. Com `array_filter` e `array_map`, a mesma coisa se lê de **dentro para fora**.

A lista original não muda. Cada passo devolve outra.

## Os que você mais vai usar

| Método | Faz |
| --- | --- |
| `pluck('nome', 'id')` | Uma lista `id => nome`, ótima para um `<select>` |
| `keyBy('id')` | Procura rápida pela chave |
| `partition(fn)` | Separa em duas: os que sim e os que não |
| `chunk(50)` | Fatia em grupos |
| `firstWhere('flor', 'rosa')` | O primeiro que combina |
| `contains`, `every`, `some` | Perguntas de sim ou não |
| `unique`, `sortBy`, `take` | O que o nome diz |
| `reduce` | O que nenhum outro resolve |

```php mais.php
<?php

$precos = collect(['rosa' => 550, 'lírio' => 1200, 'cravo' => 400]);

[$caras, $baratas] = $precos->partition(fn (int $c): bool => $c > 500);
echo $caras->keys()->join(', ', ' e '), ' | ', $baratas->keys()->join(', '), "\n";

echo $precos->map(fn (int $c): int => $c * 2)->toJson(JSON_UNESCAPED_UNICODE), "\n";
echo $precos->every(fn (int $c): bool => $c > 0) ? "tudo tem preço\n" : "falta preço\n";
```

Rodando com `php mais.php`:

```text saída
rosa e lírio | cravo
{"rosa":1100,"lírio":2400,"cravo":800}
tudo tem preço
```

## No banco ou na memória

O engano mais comum:

```php
Pedido::all()->where('status', 'pago')->sum('total_centavos');   // traz TODOS os pedidos
Pedido::where('status', 'pago')->sum('total_centavos');          // o banco soma e devolve um número
```

As duas linhas se parecem muito. A primeira transporta a tabela inteira pela rede para somar no PHP. A regra: tudo que vem **antes** do `get()` roda no banco. O que vem **depois**, na memória.

## Lista enorme

`lazy()` traz aos poucos, e você usa os mesmos métodos:

```php preguicosa.php
<?php

use App\Models\Pedido;

Pedido::factory()->count(200)->recycle(App\Models\Cliente::factory()->create())->create(['total_centavos' => 1000]);

$soma = Pedido::lazyById(50)
    ->filter(fn (Pedido $p): bool => $p->id % 2 === 0)
    ->sum('total_centavos');

echo $soma / 100, "\n";
```

Rodando com `php preguicosa.php`:

```text saída
1000
consultas de 50 em 50: 5
```

Nunca houve mais de 50 pedidos na memória. É a ideia dos [generators](/conceitos/arquivos-grandes-com-generators).

## A coleção do Eloquent

Ela tem alguns métodos a mais: `load('cliente')`, `find(3)`, `modelKeys()`, `toQuery()`. O último transforma a lista de volta em uma consulta, para mudar todos de uma vez.

## O que fica

- [ ] Filtro, soma e ordenação grandes estão antes do `get()`.
- [ ] Uma cadeia com mais de seis passos ganhou nomes no meio.
- [ ] Uso o método com nome (`pluck`, `sum`) em vez de `reduce`.
- [ ] Relatório usa `lazyById`.

> [!nao] `filter` deixou buracos nas chaves
>
> As chaves originais são mantidas, e o JSON sai como objeto em vez de lista. Termine com `->values()`.

> [!atencao] Lembre assim
>
> Cada um faz uma coisa e passa adiante. E, se der, suje menos pratos.
