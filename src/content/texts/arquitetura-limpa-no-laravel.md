> [!definicao]
>
> Usar arquitetura limpa **no Laravel** é deixá-lo na borda: ele recebe a visita, monta os objetos e responde. As regras vivem em uma pasta que não o menciona.

> [!analogia] O inquilino e o prédio
>
> O prédio dá água, luz, portaria e elevador. O apartamento é seu, com os seus móveis. Você **usa** o prédio inteiro, e nem por isso cimenta o sofá na parede. No dia da mudança, os móveis saem pela porta, e o elevador fica.

```animacao
inquilino-e-predio-php
```

## Onde fica cada coisa

```arvore
app/
  Http/Controllers/PedidoController.php
  Http/Requests/FazerPedidoRequest.php
  Providers/PedidoServiceProvider.php
src/
  Pedido/
    Dominio/
    Aplicacao/
    Infra/
```

No `composer.json`, uma linha a mais, e depois `composer dump-autoload`:

```json
"psr-4": {
    "App\\": "app/",
    "Nino\\": "src/"
}
```

## Os adaptadores

Um só é novo: a transação, que passa a ser a do Laravel. Os do banco são os **mesmos** `PedidosPdo` e `CatalogoPdo` do projeto sem framework.

```php src/Pedido/Infra/Laravel/TransacaoDoLaravel.php
<?php

namespace Nino\Pedido\Infra\Laravel;

use Illuminate\Database\ConnectionInterface;
use Nino\Pedido\Aplicacao\Transacao;

final readonly class TransacaoDoLaravel implements Transacao
{
    public function __construct(private ConnectionInterface $banco) {}

    public function tudoOuNada(callable $fazer): mixed
    {
        return $this->banco->transaction($fazer(...));
    }
}
```

## A montagem

```php app/Providers/PedidoServiceProvider.php
<?php

namespace App\Providers;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\ServiceProvider;
use Nino\Pedido\Aplicacao\{Avisos, Catalogo, Pedidos, Relogio, Transacao};
use Nino\Pedido\Infra\Avisos\AvisosNoTerminal;
use Nino\Pedido\Infra\Banco\{CatalogoPdo, PedidosPdo};
use Nino\Pedido\Infra\Laravel\TransacaoDoLaravel;
use Nino\Pedido\Infra\RelogioDoSistema;

final class PedidoServiceProvider extends ServiceProvider
{
    /** @var array<class-string, class-string> */
    public array $bindings = [
        Avisos::class => AvisosNoTerminal::class,
        Relogio::class => RelogioDoSistema::class,
        Transacao::class => TransacaoDoLaravel::class,
    ];

    public function register(): void
    {
        $this->app->bind(Pedidos::class, fn (): Pedidos => new PedidosPdo(DB::connection()->getPdo()));
        $this->app->bind(Catalogo::class, fn (): Catalogo => new CatalogoPdo(DB::connection()->getPdo()));
    }
}
```

`FazerPedido` não aparece. O contêiner lê o construtor dele, vê as cinco interfaces e usa esta tabela.

## A borda

```php app/Http/Requests/FazerPedidoRequest.php
<?php

namespace App\Http\Requests;

use DateTimeImmutable;
use Illuminate\Foundation\Http\FormRequest;
use Nino\Pedido\Aplicacao\NovoPedido;

final class FazerPedidoRequest extends FormRequest
{
    /** @return array<string, list<string>> */
    public function rules(): array
    {
        return [
            'cliente' => ['required', 'email'],
            'entrega' => ['required', 'date_format:Y-m-d'],
            'flores' => ['required', 'array'],
            'flores.*' => ['required', 'integer:strict'],
        ];
    }

    public function novoPedido(): NovoPedido
    {
        return new NovoPedido(
            $this->string('cliente')->toString(),
            new DateTimeImmutable($this->validated('entrega')),
            $this->validated('flores'),
        );
    }
}
```

```php app/Http/Controllers/PedidoController.php
<?php

namespace App\Http\Controllers;

use App\Http\Requests\FazerPedidoRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Response;
use Nino\Pedido\Aplicacao\{CancelarPedido, FazerPedido};

final class PedidoController
{
    public function store(FazerPedidoRequest $request, FazerPedido $fazer): JsonResponse
    {
        $feito = $fazer($request->novoPedido());

        return response()->json(['numero' => $feito->numero, 'total' => $feito->totalEmCentavos], 201);
    }

    public function destroy(int $numero, CancelarPedido $cancelar): Response
    {
        $cancelar($numero);

        return response()->noContent();
    }
}
```

E os erros, em um lugar:

```php bootstrap/app.php
<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Nino\Pedido\Aplicacao\PedidoNaoEncontrado;
use Nino\Pedido\Dominio\PedidoRecusado;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(api: __DIR__ . '/../routes/api.php', commands: __DIR__ . '/../routes/console.php')
    ->withMiddleware(function (Middleware $middleware): void {})
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->dontReport([PedidoRecusado::class, PedidoNaoEncontrado::class]);
        $exceptions->render(fn (PedidoRecusado $e) => response()->json(['erro' => $e->getMessage()], 409));
        $exceptions->render(fn (PedidoNaoEncontrado $e) => response()->json(['erro' => 'Pedido não encontrado.'], 404));
    })
    ->create();
```

```bash visitas.sh
q() { echo "$ $1 $2 $3"; curl -s -w '\n%{http_code}\n\n' -X "$1" "$U/api$2" -H 'Accept: application/json' -H 'Content-Type: application/json' ${3:+-d "$3"}; }
DIA=$(date -d '+9 days' +%F)
q POST /pedidos "{\"cliente\":\"marta@example.com\",\"entrega\":\"$DIA\",\"flores\":{\"rosa\":12}}"
q POST /pedidos "{\"cliente\":\"joao@example.com\",\"entrega\":\"$DIA\",\"flores\":{\"rosa\":5,\"lírio\":9}}"
q DELETE /pedidos/42
q DELETE /pedidos/7
```

```bash saída
$ POST /pedidos {"cliente":"marta@example.com","entrega":"2027-01-07","flores":{"rosa":12}}
{"numero":42,"total":6600}
201

$ POST /pedidos {"cliente":"joao@example.com","entrega":"2027-01-07","flores":{"rosa":5,"lírio":9}}
{"erro":"Não há 9 de lírio."}
409

$ DELETE /pedidos/42 

204

$ DELETE /pedidos/7 
{"erro":"Pedido não encontrado."}
404
```

## Conferindo a promessa

O domínio não sabe onde está:

```bash saída
$ grep -rlE "Illuminate|App\\\\|Laravel" src/Pedido
src/Pedido/Infra/Laravel/TransacaoDoLaravel.php
```

Um arquivo, em `Infra`. É ele que muda se o Laravel mudar.

## Do que você abre mão

- `Pedido::factory()`, `$pedido->itens`, route model binding: no `src/`, não existem.
- Pacotes que esperam um modelo Eloquent, como Scout e Filament, precisam de um.
- Quem chega sabendo Laravel vai estranhar. Explique no LEIA-ME.

Por isso, em cadastros, continue com Eloquent no controlador. E, em regras médias, uma [action](/conceitos/action-e-service-em-php) com Eloquent é um meio-termo honesto.

## O que fica

- [ ] `src/` só cita `Illuminate` dentro de `Infra`.
- [ ] O provedor tem uma linha por porta.
- [ ] O controlador não tem `if`.
- [ ] Cadastros seguem o jeito comum do Laravel.

> [!nao] E as facades nos casos de uso?
>
> Evite. `Mail::fake()` ajuda no teste, mas o caso de uso passa a precisar do Laravel ligado para rodar. A interface `Avisos` faz o mesmo papel sem isso.

> [!atencao] Lembre assim
>
> Use o elevador. Não cimente o sofá.
