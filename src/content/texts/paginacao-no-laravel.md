> [!definicao]
>
> **Paginar** é dividir uma lista grande em partes e buscar só a parte da vez. O Laravel lê a página do endereço (`?page=2`), faz a consulta e prepara os botões.

> [!analogia] O livro sem marcador
>
> “Abra na página 300.” Você folheia desde o começo, contando. Quanto mais longe, mais demora. Quem usa **marcador** abre direto onde parou, seja na página 3 ou na 3.000. Só não consegue responder “em que página estou?” sem contar.

```animacao
livro-sem-marcador-php
```

## A comum

```php routes/web.php
<?php

use App\Models\Pedido;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/pedidos', function (Request $request) {
    $pedidos = Pedido::with('cliente')
        ->when($request->string('status')->toString(), fn ($q, $s) => $q->where('status', $s))
        ->latest()
        ->orderByDesc('id')
        ->paginate(20)
        ->withQueryString();

    return view('pedidos', compact('pedidos'));
});
```

```blade resources/views/pedidos.blade.php
<p>Mostrando {{ $pedidos->firstItem() }} a {{ $pedidos->lastItem() }} de {{ $pedidos->total() }}</p>

@foreach ($pedidos as $pedido)
    <p>#{{ $pedido->id }}</p>
@endforeach

<a rel="prev" href="{{ $pedidos->previousPageUrl() }}">Anterior</a>
<a rel="next" href="{{ $pedidos->nextPageUrl() }}">Próxima</a>
```

```html saída
<p>Mostrando 21 a 40 de 65</p>
    <p>#45</p>
    <p>#44</p>
<a rel="prev" href="/pedidos?status=aberto&amp;page=1">Anterior</a>
<a rel="next" href="/pedidos?status=aberto&amp;page=3">Próxima</a>
```

Pela tela inteira pronta, com os números, use `{{ $pedidos->links() }}`. O `withQueryString()` manteve o `status=aberto` nos botões. Sem ele, a página 2 mostraria **todos**, e a pessoa acharia que o filtro quebrou.

## A ordem precisa ser única

Ordenei por data **e** por número. Se dois pedidos têm a mesma data, o banco pode devolvê-los em qualquer ordem, e ela pode mudar de uma consulta para outra. Um pedido aparece duas vezes, e outro, nunca. O `id` no fim desempata.

## As três formas

```php tres.php
<?php

use App\Models\Pedido;

Pedido::orderByDesc('id')->paginate(20, page: 3);
Pedido::orderByDesc('id')->simplePaginate(20, page: 3);
$primeira = Pedido::orderByDesc('id')->cursorPaginate(20);
Pedido::orderByDesc('id')->cursorPaginate(20, cursor: $primeira->nextCursor());
```

Rodando com `php tres.php`:

```text saída
  SQL: select count(*) as "aggregate" from "pedidos"
  SQL: select * from "pedidos" order by "id" desc limit 20 offset 40
  SQL: select * from "pedidos" order by "id" desc limit 21 offset 40
  SQL: select * from "pedidos" order by "id" desc limit 21
  SQL: select * from "pedidos" where ("id" < 46) order by "id" desc limit 21
```

Compare:

- `paginate` faz **duas** consultas: a contagem de tudo e a página.
- `simplePaginate` não conta. Pede 21 para saber se há próxima.
- `cursorPaginate` não usa `offset`. Ele diz “a partir **do último que vi**”.

O `offset 40` manda o banco ler quarenta linhas e **jogar fora**. Na página cinco mil, são cem mil jogadas fora. Com o marcador, ele vai direto pelo índice.

| | Números | Pular para a 50 | Longe continua rápida |
| --- | --- | --- | --- |
| `paginate` | Sim | Sim | Não |
| `simplePaginate` | Não | Pelo endereço | Não |
| `cursorPaginate` | Não | Não | **Sim** |

Rolagem sem fim e APIs: cursor. Painel do Nino, com poucas páginas: `paginate`.

## Na API

Devolver o resultado direto já gera JSON com `data`, os endereços das outras páginas e o total.

## Limites

Se quem pede escolhe o tamanho, ponha um teto:

```php
$tamanho = min($request->integer('por_pagina', 20), 100);
```

Sem ele, alguém pede um milhão.

## O que fica

- [ ] Nenhuma lista que cresce usa `get()` puro.
- [ ] A ordenação termina com uma coluna única.
- [ ] Os filtros sobrevivem à troca de página.
- [ ] Há índice nas colunas da ordenação.

> [!nao] A contagem está lenta
>
> Em tabelas enormes, contar é o que demora, e não a página. Será que alguém precisa saber que são 1.284.332? “Próxima” costuma bastar: `simplePaginate`.

> [!atencao] Lembre assim
>
> Folheando desde o começo, ou pelo marcador. Depende de quão longe se vai.
