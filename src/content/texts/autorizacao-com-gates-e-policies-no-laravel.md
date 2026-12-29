> [!definicao]
>
> **Autorizar** é decidir se esta pessoa pode fazer esta ação nesta coisa. No Laravel, uma **policy** é a classe com as regras de um modelo. Um **gate** é uma regra avulsa, sem modelo.

> [!analogia] O hospital à noite
>
> A recepcionista confere o seu documento: você é a Marta. Isso não diz se você pode entrar no quarto 12. Quem sabe é a **folha na porta** do quarto: “só parentes”, “visita até as oito”. Cada quarto tem a sua folha. E esconder a placa do corredor não substitui a folha: quem decorou o número do quarto chega lá.

```animacao
folha-na-porta-do-quarto-php
```

## A policy

```bash
php artisan make:policy PedidoPolicy --model=Pedido
```

```php app/Policies/PedidoPolicy.php
<?php

namespace App\Policies;

use App\Models\Pedido;
use App\Models\User;
use Illuminate\Auth\Access\Response;

class PedidoPolicy
{
    public function view(User $user, Pedido $pedido): bool
    {
        return $user->eh_gerente || $pedido->user_id === $user->id;
    }

    public function cancel(User $user, Pedido $pedido): Response
    {
        if (! $this->view($user, $pedido)) {
            return Response::denyAsNotFound();
        }

        return $pedido->status === 'entregue'
            ? Response::deny('Um pedido entregue não pode ser cancelado.')
            : Response::allow();
    }
}
```

O Laravel liga `PedidoPolicy` a `Pedido` pelo nome. Cada método responde a uma pergunta: “esta pessoa pode cancelar **este** pedido?”.

## Usar

```php routes/web.php
<?php

use App\Models\Pedido;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Route;

Route::middleware('auth')->group(function (): void {
    Route::get('/pedidos/{pedido}', fn (Pedido $pedido): array => ['id' => $pedido->id])
        ->can('view', 'pedido');

    Route::delete('/pedidos/{pedido}', function (Pedido $pedido): array {
        Gate::authorize('cancel', $pedido);
        $pedido->update(['status' => 'cancelado']);

        return ['cancelado' => true];
    });
});
```

```php tests/Feature/PermissaoTest.php
<?php

namespace Tests\Feature;

use App\Models\Pedido;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class PermissaoTest extends TestCase
{
    use RefreshDatabase;

    #[DataProvider('casos')]
    public function test_quem_pode(string $quem, string $verbo, string $status, int $esperado): void
    {
        $marta = User::factory()->create();
        $pessoa = match ($quem) {
            'dona' => $marta,
            'gerente' => User::factory()->create(['eh_gerente' => true]),
            'curioso' => User::factory()->create(),
        };
        $pedido = Pedido::factory()->create(['user_id' => $marta->id, 'status' => $status]);

        $this->actingAs($pessoa)->json($verbo, "/pedidos/{$pedido->id}")->assertStatus($esperado);
    }

    public static function casos(): iterable
    {
        yield 'a dona vê' => ['dona', 'GET', 'aberto', 200];
        yield 'a gerente vê' => ['gerente', 'GET', 'aberto', 200];
        yield 'o curioso não vê' => ['curioso', 'GET', 'aberto', 403];
        yield 'a dona cancela' => ['dona', 'DELETE', 'aberto', 200];
        yield 'entregue não se cancela' => ['dona', 'DELETE', 'entregue', 403];
        yield 'para o curioso, nem existe' => ['curioso', 'DELETE', 'aberto', 404];
    }
}
```

Rodando com `php tests/Feature/PermissaoTest.php`:

```text saída
......                                                              6 / 6 (100%)

Permissao (Tests\Feature\Permissao)
 ✔ Quem pode with data set "a dona vê"
 ✔ Quem pode with data set "a gerente vê"
 ✔ Quem pode with data set "o curioso não vê"
 ✔ Quem pode with data set "a dona cancela"
 ✔ Quem pode with data set "entregue não se cancela"
 ✔ Quem pode with data set "para o curioso, nem existe"

OK (6 tests, 6 assertions)
```

Uma tabela de quem pode o quê é o **melhor** teste de permissão que existe. O Nino consegue lê-la.

## 403 ou 404?

403 diz “existe, e não é seu”. Isso já conta algo a um curioso. `denyAsNotFound` responde como se não existisse. Use quando a própria existência for segredo.

## Nas telas

```blade
@can('cancel', $pedido)
    <button>Cancelar</button>
@endcan
```

Isso é **gentileza**: não mostrar um botão que não funciona. A proteção é o `authorize` no servidor. Faça os dois.

## A falha mais comum da internet

Trocar o número no endereço, de `/pedidos/41` para `/pedidos/42`, e ver o pedido de outra pessoa. Está no topo das listas da OWASP há anos. A policy resolve, se for chamada. Duas defesas a mais:

```php
$pedido = $request->user()->pedidos()->findOrFail($id);   // só procura entre os da pessoa
```

E um teste que percorre as rotas e acusa as que não têm `can` nem `authorize`.

As listas são a armadilha: `Pedido::paginate()` mostra os de todos, e nenhuma policy de linha é chamada.

## O gate

Para o que não é de um modelo:

```php
Gate::define('ver-relatorios', fn (User $user): bool => $user->eh_gerente);

Gate::before(fn (User $user): ?bool => $user->eh_dono_do_sistema ? true : null);
```

O `before` vale para tudo. Devolver `null` deixa as outras regras decidirem. Devolver `false` ali barra **todo mundo**.

## Papéis e permissões

Quando a lista de funções cresce e o Nino quer mudá-la por uma tela, use o pacote `spatie/laravel-permission`. E pergunte no código pela **permissão**, e nunca pelo papel: `can('cancelar pedidos')`, em vez de `hasRole('gerente')`. Papéis mudam. O que se pode fazer, muito menos.

## O que fica

- [ ] Toda rota com `{modelo}` confere a permissão.
- [ ] As listas são filtradas por dono.
- [ ] Há um teste com a tabela de quem pode o quê.
- [ ] O padrão é **negar**.

> [!nao] A policy não foi chamada
>
> Ela não roda sozinha. Alguém precisa pedir: `can`, `Gate::authorize`, `#[Authorize]`. Se o nome fugir do padrão, ligue com `#[UsePolicy]` no modelo.

> [!atencao] Lembre assim
>
> A recepção sabe quem você é. A folha na porta diz se você entra.
