> [!definicao]
>
> O **construtor de consultas** monta SQL a partir de chamadas em PHP, com os valores sempre separados do comando. O Eloquent o usa por baixo. Para relatórios, dá para usá-lo direto, sem criar objetos.

> [!analogia] O pedido na padaria
>
> “Dois cafés. Se tiver bolo de fubá, um pedaço. E, da prateleira, o pão que saiu **por último**.” Uma frase só, com uma condição e uma pergunta dentro da outra. O balconista vai **uma vez** e volta com tudo. Quem faz três pedidos separados pega a fila três vezes.

```animacao
pedido-na-padaria-php
```

## O filtro que pode não vir

A tela de busca tem três campos, todos opcionais. Sem `when`, vira uma escada de `if`:

```php busca.php
<?php

use App\Models\Flor;

function buscar(array $filtros)
{
    return Flor::query()
        ->when($filtros['nome'] ?? null, fn ($q, $nome) => $q->whereLike('nome', "%$nome%"))
        ->when($filtros['ate'] ?? null, fn ($q, $ate) => $q->where('centavos', '<=', $ate))
        ->when($filtros['so_com_estoque'] ?? false, fn ($q) => $q->where('estoque', '>', 0))
        ->orderBy('nome');
}

echo buscar([])->toRawSql(), "\n";
echo buscar(['ate' => 600, 'so_com_estoque' => true])->toRawSql(), "\n";
```

Rodando com `php busca.php`:

```text saída
select * from "flores" order by "nome" asc
select * from "flores" where "centavos" <= 600 and "estoque" > 0 order by "nome" asc
```

`toRawSql()` mostra o comando com os valores no lugar. Use para entender, copiar para o banco e pedir um `EXPLAIN`. Nunca para executar.

## Uma pergunta dentro da outra

“Cada cliente, com a data da última compra.” Trazer todos os pedidos para achar o último é desperdício:

```php ultima.php
<?php

use App\Models\Cliente;
use App\Models\Pedido;

$clientes = Cliente::addSelect(['ultima' => Pedido::select('created_at')
    ->whereColumn('cliente_id', 'clientes.id')
    ->latest()
    ->limit(1),
])->orderByDesc('ultima')->get();

foreach ($clientes as $c) {
    echo str_pad($c->nome, 7), $c->ultima ? substr($c->ultima, 0, 10) : 'nunca comprou', "\n";
}
```

Rodando com `php ultima.php`:

```text saída
Marta  2027-05-07
João  2027-04-20
Bia    nunca comprou
```

Uma ida ao banco. O `whereColumn` compara **duas colunas**. Com `where`, o texto `'clientes.id'` seria tratado como um valor.

## Relatório

Para somar e agrupar, você não quer objetos. Use `DB::table`:

```php relatorio.php
<?php

use Illuminate\Support\Facades\DB;

$linhas = DB::table('itens')
    ->join('flores', 'flores.id', '=', 'itens.flor_id')
    ->select('flores.nome')
    ->selectRaw('sum(itens.quantidade) as unidades')
    ->selectRaw('sum(itens.quantidade * itens.centavos) as centavos')
    ->groupBy('flores.nome')
    ->having('unidades', '>=', 2)
    ->orderByDesc('centavos')
    ->get();

foreach ($linhas as $l) {
    echo "{$l->nome}: {$l->unidades} por ", $l->centavos / 100, "\n";
}
```

Rodando com `php relatorio.php`:

```text saída
rosa: 18 por 99
lírio: 2 por 24
```

:::perigo
`selectRaw`, `whereRaw` e `orderByRaw` aceitam texto cru. Se entrar uma variável, passe-a no segundo parâmetro, com `?`. Nunca dentro das aspas. Veja [injeção de SQL](/conceitos/injecao-de-sql-em-php).
:::

## Gravar muitos

O fornecedor mandou trezentos preços. Um laço com `updateOrCreate` faz seiscentas idas:

```php lote.php
<?php

use App\Models\Flor;

Flor::upsert(
    [
        ['nome' => 'rosa', 'centavos' => 580],
        ['nome' => 'tulipa', 'centavos' => 900],
    ],
    uniqueBy: ['nome'],
    update: ['centavos'],
);

echo Flor::orderBy('nome')->pluck('centavos', 'nome')->map(fn ($c, $n) => "$n $c")->implode(', '), "\n";
```

Rodando com `php lote.php`:

```text saída
cravo 400, lírio 1200, rosa 580, tulipa 900
```

A rosa mudou, a tulipa entrou, em um comando. Precisa de um índice único em `nome`. E, como não há objetos, não há eventos.

## Percorrer milhões

`chunkById(500, ...)` e `lazyById(500)` trazem aos pedaços. Prefira os que têm `ById`: o `chunk` simples pula linhas se você mudar, dentro do laço, a coluna que usa no filtro.

## Quando escrever SQL

Funções de janela, consultas recursivas, um relatório de quarenta linhas. `DB::select($sql, $valores)` existe para isso. SQL claro é melhor que uma acrobacia que ninguém lê.

## O que fica

- [ ] Os filtros opcionais usam `when`.
- [ ] Vi o SQL das telas mais usadas, e ele tem índice.
- [ ] Gravação em massa usa `upsert` ou `insert`.
- [ ] Nenhum `raw` com variável no meio.

> [!nao] Onde coloco essas consultas?
>
> Um escopo, se for um filtro. Uma classe em `app/` com nome de pergunta, `VendasPorFlor`, se for um relatório. No controlador, só o `->get()`.

> [!atencao] Lembre assim
>
> Um pedido bem feito, uma ida ao balcão.
