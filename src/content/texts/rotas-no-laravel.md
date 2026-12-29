> [!definicao]
>
> Uma **rota** liga um método e um endereço (`GET /flores/3`) a um pedaço do seu código. Elas ficam em `routes/web.php`.

> [!analogia] O guichê da rodoviária
>
> No alto há um painel: “Santos, plataforma 4”. Você não precisa conhecer a rodoviária: lê o destino e vai à plataforma. Se a plataforma **mudar** para a 7, trocam o painel, e as passagens continuam valendo, porque nelas está escrito o **nome** do destino, e não o número da plataforma.

```animacao
guiche-da-rodoviaria-php
```

## O básico

```php routes/web.php
<?php

use App\Models\Flor;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/', fn () => 'Bem-vindo');

Route::get('/flores/{flor}', fn (Flor $flor) => $flor->nome)->name('flores.ver');

Route::get('/busca/{termo?}', fn (?string $termo = null) => 'busca: ' . ($termo ?? 'tudo'));

Route::get('/pedidos/{numero}', fn (int $numero) => "pedido $numero")->whereNumber('numero');

Route::post('/pedidos', fn (Request $r) => response("pedi {$r->input('flor')}", 201));

Route::fallback(fn () => response('Não achei esta página', 404));
```

```php app/Models/Flor.php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Table;
use Illuminate\Database\Eloquent\Model;

#[Table('flores')]
#[Fillable(['nome', 'centavos'])]
class Flor extends Model {}
```

```text saída
/              200  Bem-vindo
/flores/1      200  rosa
/flores/99     404  (página de erro do Laravel)
/busca         200  busca: tudo
/busca/rosa    200  busca: rosa
/pedidos/1042  200  pedido 1042
/pedidos/abc   404  Não achei esta página
```

## Três coisas que ele fez sozinho

**Buscou a flor.** O parâmetro se chama `{flor}`, e a função pede uma `Flor $flor`. O Laravel ligou os dois, buscou pelo número e, sem achar, respondeu **404**. Sem um `if` seu.

**Converteu.** `int $numero` chegou como número.

**Conferiu a forma.** `/pedidos/abc` não combina com `whereNumber`, então aquela rota nem foi tentada.

Quer o endereço `/flores/rosa-vermelha`? Use outra coluna: `{flor:apelido}`.

## Nomes

Nunca escreva o endereço à mão em um link:

```php
<a href="/flores/3">                              // muda o endereço, quebra o link
<a href="{{ route('flores.ver', $flor) }}">       // sempre certo
```

É a passagem com o nome do destino. Se um dia `/flores` virar `/catalogo`, você muda uma linha.

## Grupos

Muitas rotas com algo em comum:

```php
Route::middleware('auth')
    ->prefix('painel')
    ->name('painel.')
    ->group(function (): void {
        Route::get('/pedidos', [PedidosController::class, 'lista'])->name('pedidos');
        Route::get('/estoque', [EstoqueController::class, 'lista'])->name('estoque');
    });
```

Todas pedem login, começam com `/painel` e têm nome `painel.…`.

## Ver a lista

```bash
php artisan route:list --except-vendor
```

```text saída
  GET|HEAD   / .......................................... routes/web.php:7
  GET|HEAD   busca/{termo?} ............................ routes/web.php:11
  GET|HEAD   flores/{flor} ................. flores.ver › routes/web.php:9
  POST       pedidos ................................... routes/web.php:15
  GET|HEAD   pedidos/{numero} .......................... routes/web.php:13
  GET|HEAD   {fallbackPlaceholder} ..................... routes/web.php:17

                                                        Showing [6] routes
```

Em projeto grande, filtre: `route:list --path=pedidos`.

## GET não muda nada

`Route::get('/flores/3/apagar', …)` é um convite ao desastre. O navegador carrega endereços por conta própria, e robôs seguem links. Mudou algo? `post`, `put`, `patch` ou `delete`.

O HTML só sabe enviar GET e POST. Para os outros, o Blade tem `@method('DELETE')`, que põe um campo escondido.

## A ordem importa

As rotas são testadas de cima para baixo. Se `/flores/{flor}` vier antes de `/flores/nova`, a palavra “nova” é procurada no banco. Ponha as fixas primeiro.

## O que fica

- [ ] Toda rota usada em um link tem nome.
- [ ] Os parâmetros têm forma: número, UUID ou uma lista.
- [ ] O modelo vem pelo parâmetro, e não por um `find` à mão.
- [ ] O arquivo só tem rotas. O código está nos controladores.

> [!nao] O 404 acima mostra HTML
>
> Em casa e na rua, o Laravel tem uma página de erro para cada código. Para fazer a sua, crie `resources/views/errors/404.blade.php`.

> [!atencao] Lembre assim
>
> Na passagem está o nome do destino. A plataforma pode mudar.
