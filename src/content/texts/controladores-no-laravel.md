> [!definicao]
>
> Um **controlador** é uma classe cujos métodos atendem às rotas. Ele é a ponte entre a web, com seus formulários e endereços, e as regras da sua loja.

> [!analogia] O garçom
>
> O garçom anota o pedido, leva à cozinha, traz o prato. Ele **não cozinha**. Se começar a fritar ovo no balcão “porque era rápido”, em um mês o salão está sem ninguém para atender, e só ele sabe a receita. Garçom bom conhece o cardápio e o caminho da cozinha.

```animacao
garcom-nao-cozinha-php
```

## Um conjunto completo

```bash
php artisan make:controller FlorController --model=Flor --resource
```

O conjunto que quase todo assunto precisa já tem nomes combinados:

```php routes/web.php
<?php

use App\Http\Controllers\FlorController;
use Illuminate\Support\Facades\Route;

Route::resource('flores', FlorController::class)->parameters(['flores' => 'flor']);
```

```text saída
  GET|HEAD        flores ....... flores.index › FlorController@index
  POST            flores ....... flores.store › FlorController@store
  GET|HEAD        flores/create flores.create › FlorController@crea…
  GET|HEAD        flores/{flor} .. flores.show › FlorController@show
  PUT|PATCH       flores/{flor} flores.update › FlorController@upda…
  DELETE          flores/{flor} flores.destroy › FlorController@des…
  GET|HEAD        flores/{flor}/edit flores.edit › FlorController@e…

                                                  Showing [7] routes
```

O `parameters` está ali porque o Laravel tenta passar “flores” para o singular **em inglês**.

Não precisa das sete? `->only(['index', 'show'])`.

## O controlador magro

```php app/Http/Controllers/FlorController.php
<?php

namespace App\Http\Controllers;

use App\Loja\CadastrarFlor;
use App\Models\Flor;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\View\View;

class FlorController extends Controller
{
    public function index(): View
    {
        return view('flores.lista', ['flores' => Flor::orderBy('nome')->get()]);
    }

    public function store(Request $request, CadastrarFlor $cadastrar): RedirectResponse
    {
        $dados = $request->validate([
            'nome' => ['required', 'string', 'max:60'],
            'centavos' => ['required', 'integer', 'min:1'],
        ]);

        $flor = $cadastrar($dados['nome'], (int) $dados['centavos']);

        return to_route('flores.index')->with('recado', "{$flor->nome} cadastrada");
    }
}
```

```php app/Loja/CadastrarFlor.php
<?php

namespace App\Loja;

use App\Models\Flor;

final class CadastrarFlor
{
    public function __invoke(string $nome, int $centavos): Flor
    {
        return Flor::create(['nome' => mb_strtolower(trim($nome)), 'centavos' => $centavos]);
    }
}
```

Olhe o `store`: `Request` e `CadastrarFlor` foram **pedidos** nos parâmetros, e o Laravel entregou os dois. Quem faz isso é o [contêiner](/conceitos/container-de-servicos).

Um teste percorre o caminho todo:

```php tests/Feature/FloresTest.php
<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class FloresTest extends TestCase
{
    use RefreshDatabase;

    public function test_cadastra_e_volta_para_a_lista(): void
    {
        $this->followingRedirects()
            ->post('/flores', ['nome' => '  Rosa ', 'centavos' => '550'])
            ->assertOk()
            ->assertSee('rosa cadastrada');

        $this->assertDatabaseHas('flores', ['nome' => 'rosa', 'centavos' => 550]);
    }

    public function test_recusa_sem_nome(): void
    {
        $this->post('/flores', ['centavos' => 550])->assertSessionHasErrors('nome');
        $this->assertDatabaseCount('flores', 0);
    }
}
```

```text saída
..                                                                  2 / 2 (100%)

Flores (Tests\Feature\Flores)
 ✔ Cadastra e volta para a lista
 ✔ Recusa sem nome

OK (2 tests, 6 assertions)
```

## Uma ação, uma classe

Quando a ação não cabe nas sete, crie um controlador só para ela, com `__invoke`:

```php
Route::post('/pedidos/{pedido}/cancelar', CancelarPedidoController::class);
```

É melhor que um `PedidoController` com vinte métodos. O nome do arquivo já conta o que ele faz.

## Sinais de que está cozinhando

- [ ] O método passa de umas vinte linhas.
- [ ] Há um `if` sobre **regra do negócio** (“se é cliente antiga, dá desconto”).
- [ ] O mesmo trecho apareceu em um comando do Artisan.
- [ ] Para testar a regra, você precisa simular um pedido web.

Mude o trecho para uma classe em `app/`. O controlador fica com três linhas: ler, chamar, responder.

## Middleware no controlador

Desde a versão 13, dá para dizer ali mesmo quem pode entrar:

```php
#[Middleware('auth')]
class FlorController extends Controller
{
    #[Authorize('create', Flor::class)]
    public function store(Request $request): RedirectResponse { /* … */ }
}
```

## O que fica

- [ ] Nomes padrão: `index`, `show`, `store`, `update`, `destroy`.
- [ ] Depois de um POST que deu certo, redireciono.
- [ ] As dependências entram por parâmetro ou construtor, sem `new`.
- [ ] A regra mora fora.

> [!nao] `Request` ou `request()`?
>
> Fazem o mesmo. Pedir no parâmetro deixa claro do que o método depende. E, em uma classe de regra, não use nenhum dos dois: passe valores.

> [!atencao] Lembre assim
>
> Anota, leva, traz. Não frita ovo no balcão.
