> [!definicao]
>
> Uma **API** é a porta por onde outros programas falam com o seu: o aplicativo da entregadora, a loja de um parceiro. Um **recurso** do Laravel é uma classe que traduz um modelo para o JSON que sai por essa porta.

> [!analogia] O atestado do médico
>
> O prontuário tem tudo: exames, histórico, anotações à mão. Ninguém leva o prontuário para o trabalho. Leva um **atestado**: três linhas, com o que interessa a quem vai ler. O médico pode reorganizar o prontuário inteiro, e o atestado continua igual.

```animacao
atestado-do-medico-php
```

## Ligar

```bash
php artisan install:api
```

Ele cria o arquivo `routes/api.php`, registra no `bootstrap/app.php` e instala o [Sanctum](/conceitos/sanctum-e-passport). Tudo que estiver ali ganha `/api` no começo do endereço e **não** usa sessão nem cookies.

## O recurso

```bash
php artisan make:resource PedidoResource
```

```php app/Http/Resources/PedidoResource.php
<?php

namespace App\Http\Resources;

use App\Models\Pedido;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Pedido */
class PedidoResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'situacao' => $this->status,
            'total' => ['centavos' => $this->total_centavos, 'moeda' => 'BRL'],
            'entrega_em' => $this->entrega_em,
            'cliente' => $this->whenLoaded('cliente', fn (): string => $this->cliente->nome),
        ];
    }
}
```

A coluna se chama `status`; na API, `situacao`. Se um dia a coluna mudar de nome, você ajusta **esta** linha, e ninguém lá fora percebe.

`whenLoaded` só põe a cliente se ela já foi buscada. Sem isso, uma lista de cem pedidos faria cem consultas escondidas.

## As rotas e o controlador

```php routes/api.php
<?php

use App\Http\Controllers\PedidoController;
use Illuminate\Support\Facades\Route;

Route::apiResource('pedidos', PedidoController::class)->only(['index', 'show', 'store']);
```

```php app/Http/Controllers/PedidoController.php
<?php

namespace App\Http\Controllers;

use App\Http\Resources\PedidoResource;
use App\Models\Pedido;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class PedidoController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        return PedidoResource::collection(Pedido::with('cliente')->orderBy('id')->cursorPaginate(20));
    }

    public function show(Pedido $pedido): PedidoResource
    {
        return new PedidoResource($pedido->load('cliente'));
    }

    public function store(Request $request): JsonResponse
    {
        $dados = $request->validate([
            'cliente_id' => ['required', 'integer', 'exists:clientes,id'],
            'entrega_em' => ['required', 'date_format:Y-m-d'],
        ]);

        return (new PedidoResource(Pedido::create($dados)->refresh()))
            ->response()
            ->setStatusCode(201);
    }
}
```

```bash saída
$ curl /api/pedidos/1
{
    "data": {
        "id": 1,
        "situacao": "pago",
        "total": {
            "centavos": 6600,
            "moeda": "BRL"
        },
        "entrega_em": "2027-05-09",
        "cliente": "Marta"
    }
}

$ curl -X POST /api/pedidos (sem a data)
{"message":"The entrega em field is required.","errors":{"entrega_em":["The entrega em field is required."]}}
422

$ curl /api/pedidos/99
404
```

O erro de validação já saiu em JSON, com **422** e o nome do campo. O pedido que não existe deu **404**.

:::nota
O projeto novo já vem configurado para responder em JSON a tudo que começa com `api/`. Em um projeto antigo, quem chama precisa mandar `Accept: application/json`. Sem ele, o Laravel acha que é um navegador e, na validação, tenta **redirecionar**.
:::

## Os códigos

| Código | Quando |
| --- | --- |
| 200 | Aqui está |
| 201 | Criei |
| 204 | Feito, sem nada para mostrar |
| 401 | Não sei quem é você |
| 403 | Sei, e você não pode |
| 404 | Não existe |
| 422 | Os dados não servem |
| 429 | Devagar |

## Por que não devolver o modelo

`return $pedido;` funciona e devolve **todas** as colunas. Hoje, tudo bem. Amanhã alguém cria `custo_centavos` ou `anotacao_interna`, e elas aparecem na internet sem que ninguém tenha decidido. O `#[Hidden]` ajuda, mas a regra segura é a contrária: só sai o que foi **escrito**.

## Dinheiro e datas

Dinheiro em centavos, inteiro. Número com vírgula, em JSON, vira aproximação do outro lado. Data com fuso, no formato `2027-05-09T14:00:00-03:00`.

## O padrão JSON:API

É uma convenção pronta de como montar a resposta, com tipos e relações. O Laravel 13 tem uma classe própria, `JsonApiResource`. Vale quando muita gente diferente consome a sua API. Para o aplicativo da Dora, o recurso simples basta.

## O que fica

- [ ] Toda resposta passa por um recurso.
- [ ] As relações usam `whenLoaded`.
- [ ] Nenhuma lista vem sem página.
- [ ] Criar devolve 201; dado errado, 422.

> [!nao] E se só um usuário pode ver um campo?
>
> `$this->when($request->user()->ehGerente(), $this->custo_centavos)`. O campo some da resposta para os outros, em vez de aparecer vazio.

> [!atencao] Lembre assim
>
> Mande o atestado, e nunca o prontuário.
