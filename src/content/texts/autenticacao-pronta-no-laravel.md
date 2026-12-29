> [!definicao]
>
> A **autenticação** do Laravel é o conjunto que sabe quem está usando o site: guarda a senha com hash, abre a sessão e protege as rotas. Os **kits de início** trazem as telas prontas, no seu projeto, para você mudar.

> [!analogia] A fechadura que já vem na porta
>
> Ninguém forja a própria fechadura. Compra uma, **instalada**, com as chaves. Pode trocar a maçaneta e pintar a porta da cor que quiser. O miolo, onde está a segurança, foi feito por quem só faz isso, e foi testado por muita gente mal-intencionada antes de chegar à sua casa.

```animacao
fechadura-da-porta-php
```

## Os kits

```bash
laravel new floricultura
```

Escolha um kit na pergunta. Há quatro com telas: **React**, **Vue**, **Svelte** (os três com Inertia) e **Livewire**.

| Já vem | |
| --- | --- |
| Cadastro, entrada, saída | Sim |
| Confirmar o e-mail | Sim |
| Esqueci a senha | Sim |
| Dois fatores, com aplicativo | Sim |
| Passkeys | Sim |
| Perfil e troca de senha | Sim |
| Equipes | Opcional |

O código das telas fica **no seu projeto**. As regras de cadastro estão em `app/Actions/Fortify`, e o que está ligado, em `config/fortify.php`.

O **Breeze** e o **Jetstream**, que você verá em tutoriais, são os antecessores. Para projeto novo, use os kits.

## Por baixo

Vale ver o mecanismo, porque ele é curto:

```php app/Http/Controllers/EntradaController.php
<?php

namespace App\Http\Controllers;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class EntradaController extends Controller
{
    public function entrar(Request $request): RedirectResponse
    {
        $credenciais = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        if (!Auth::attempt($credenciais, $request->boolean('lembrar'))) {
            return back()->withErrors(['email' => 'E-mail ou senha não conferem.'])->onlyInput('email');
        }

        $request->session()->regenerate();

        return redirect()->intended('/painel');
    }

    public function sair(Request $request): RedirectResponse
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect('/');
    }
}
```

```php routes/web.php
<?php

use App\Http\Controllers\EntradaController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/entrar', fn () => 'formulário')->name('login')->middleware('guest');
Route::post('/entrar', [EntradaController::class, 'entrar'])->middleware('throttle:5,1');
Route::post('/sair', [EntradaController::class, 'sair'])->middleware('auth');
Route::get('/painel', fn (Request $r) => "Olá, {$r->user()->name}")->middleware('auth');
```

É a mesma lista do [login feito à mão](/conceitos/login-do-zero-em-php): hash, número de sessão novo, mensagem única, limite.

- `intended()` leva a pessoa de volta para onde ela **queria ir** antes de cair no login.
- `throttle:5,1` são cinco tentativas por minuto.
- O número da sessão muda no `regenerate()`.

```php tests/Feature/EntradaTest.php
<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class EntradaTest extends TestCase
{
    use RefreshDatabase;

    public function test_volta_para_onde_queria_ir(): void
    {
        $marta = User::factory()->create(['name' => 'Marta', 'password' => 'girassol azul de maio']);

        $this->get('/painel')->assertRedirect('/entrar');
        $this->post('/entrar', ['email' => $marta->email, 'password' => 'girassol azul de maio'])
            ->assertRedirect('/painel');
        $this->get('/painel')->assertSee('Olá, Marta');
    }

    public function test_senha_errada_nao_entra(): void
    {
        $marta = User::factory()->create();

        $this->post('/entrar', ['email' => $marta->email, 'password' => 'errada'])->assertSessionHasErrors('email');
        $this->assertGuest();
    }

    public function test_a_sexta_tentativa_espera(): void
    {
        for ($i = 0; $i < 5; $i++) {
            $this->post('/entrar', ['email' => 'x@example.com', 'password' => 'errada'])->assertStatus(302);
        }

        $this->post('/entrar', ['email' => 'x@example.com', 'password' => 'errada'])->assertTooManyRequests();
    }
}
```

```text saída
...                                                                 3 / 3 (100%)

Entrada (Tests\Feature\Entrada)
 ✔ Volta para onde queria ir
 ✔ Senha errada nao entra
 ✔ A sexta tentativa espera

OK (3 tests, 14 assertions)
```

No teste, `actingAs($marta)` pula o login. Use quando o assunto do teste é outro.

## Quem é a pessoa

```php
$request->user();        // a pessoa, ou null
auth()->id();            // só o número
@auth … @endauth         // na tela
```

## Para outros casos

| Preciso de | Use |
| --- | --- |
| Entrar com Google ou GitHub | Socialite |
| Aplicativo de celular, API | Sanctum |
| Dar acesso a sistemas de **outros** | Passport |
| Só o motor, com telas minhas | Fortify |

## Entrou não é pode

Autenticação diz **quem** é. Ela não diz o que a pessoa pode fazer. `auth` na rota do pedido deixa a Marta abrir o pedido do João, se ela trocar o número. Quem cuida disso são as **políticas** (*policies*), mais adiante no curso.

## O que fica

- [ ] Projeto novo começa com um kit.
- [ ] Não mudei o miolo: hash, sessão e limite são os do Laravel.
- [ ] Toda rota particular tem `auth`, conferido no `route:list -v`.
- [ ] Além de entrar, confiro se **pode**.

> [!nao] Preciso de uma pessoa diferente para o painel
>
> Primeiro pense em uma **permissão**, com a mesma tabela de pessoas. Dois sistemas de login (os *guards*) só valem a pena quando são mesmo mundos separados.

> [!atencao] Lembre assim
>
> Pinte a porta, troque a maçaneta. O miolo, deixe.
