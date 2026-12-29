> [!definicao]
>
> Um **middleware** é uma camada entre o pedido e o seu código. Ele pode deixar passar, mudar algo, ou responder ali mesmo e encerrar.

> [!analogia] As portas do banco
>
> Para chegar ao gerente, você passa pela porta giratória, pelo segurança, pela senha. Cada um cuida de **uma** coisa. Se a porta trava, o gerente nem fica sabendo que você veio. E na saída o caminho é o mesmo, ao contrário: o segurança dá tchau, e a porta gira de novo.

```animacao
portas-do-banco-php
```

## A forma

```bash
php artisan make:middleware LojaAberta
```

```php app/Http/Middleware/LojaAberta.php
<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Symfony\Component\HttpFoundation\Response;

class LojaAberta
{
    public function handle(Request $request, Closure $next, int $fecha = 18): Response
    {
        if (Carbon::now()->hour >= $fecha) {
            return response('Fechamos. Volte amanhã às 8h.', 503)->header('Retry-After', '50400');
        }

        return $next($request);
    }
}
```

`$next($request)` é “pode passar”. Quem não o chama encerra a conversa, e o controlador nunca roda.

```php app/Http/Middleware/MedirTempo.php
<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class MedirTempo
{
    public function handle(Request $request, Closure $next): Response
    {
        $inicio = hrtime(true);
        $resposta = $next($request);
        $resposta->headers->set('Server-Timing', sprintf('app;dur=%.1f', (hrtime(true) - $inicio) / 1e6));

        return $resposta;
    }
}
```

Este trabalha na **volta**: o que está depois do `$next` roda com a resposta pronta.

## Ligar

Para **uma** rota, na própria rota. Para todas da web, em `bootstrap/app.php`:

```php routes/web.php
<?php

use Illuminate\Support\Facades\Route;

Route::get('/flores', fn () => 'rosas');
Route::get('/comprar', fn () => 'pedido feito')->middleware('aberta');
Route::get('/balcao', fn () => 'pedido feito')->middleware('aberta:22');
```

```php bootstrap/app.php
<?php

use App\Http\Middleware\LojaAberta;
use App\Http\Middleware\MedirTempo;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(web: __DIR__.'/../routes/web.php', health: '/up')
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->web(append: [MedirTempo::class]);
        $middleware->alias(['aberta' => LojaAberta::class]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {})
    ->create();
```

O que vem depois dos dois-pontos é o terceiro parâmetro. Na rota do balcão, a loja fecha às 22.

```php tests/Feature/HorarioTest.php
<?php

namespace Tests\Feature;

use PHPUnit\Framework\Attributes\TestWith;
use Tests\TestCase;

class HorarioTest extends TestCase
{
    #[TestWith(['/comprar', '17:59', 200])]
    #[TestWith(['/comprar', '18:00', 503])]
    #[TestWith(['/balcao', '18:00', 200])]
    #[TestWith(['/flores', '23:00', 200])]
    public function test_horario(string $endereco, string $hora, int $codigo): void
    {
        $this->travelTo("2027-05-07 $hora");

        $this->get($endereco)->assertStatus($codigo)->assertHeader('Server-Timing');
    }
}
```

```text saída
....                                                                4 / 4 (100%)

Horario (Tests\Feature\Horario)
 ✔ Horario with data set #0
 ✔ Horario with data set #1
 ✔ Horario with data set #2
 ✔ Horario with data set #3

OK (4 tests, 8 assertions)
```

Repare: até a resposta 503 saiu com `Server-Timing`. O `MedirTempo` está **por fora** do `LojaAberta`, e vê tudo o que volta.

## Os que já vêm

| Nome | Faz |
| --- | --- |
| `auth` | Manda para o login quem não entrou |
| `guest` | O contrário: a página de login não é para quem já entrou |
| `verified` | Exige e-mail confirmado |
| `throttle:60,1` | No máximo 60 pedidos por minuto |
| `can:update,flor` | Confere a permissão |
| `signed` | O endereço tem uma assinatura sua |

E o grupo `web` já traz sessão, cookies criptografados e a proteção contra CSRF.

## Que tipo de coisa vai aqui

Vai: o que vale para **muitas** páginas e não depende do que cada uma faz. Login, idioma, limite, cabeçalhos, registro.

Não vai: regra do negócio. “Só pode comprar rosas se houver estoque” não é da porta giratória. É do gerente.

## O que fica

- [ ] Cada middleware cuida de uma coisa.
- [ ] Sei se o meu trabalho é na ida ou na volta.
- [ ] A ordem está pensada: quem barra barato vem antes.
- [ ] Todo `return` sem `$next` tem um motivo.

> [!nao] Onde está o `Kernel.php`?
>
> Saiu na versão 11. O que se registrava nele agora vai em `withMiddleware`, no `bootstrap/app.php`.

> [!atencao] Lembre assim
>
> Porta giratória, segurança, senha. Se um barrar, o gerente nem fica sabendo.
