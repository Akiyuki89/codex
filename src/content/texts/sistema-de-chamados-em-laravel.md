> [!definicao]
>
> Um **sistema de chamados** registra pedidos de ajuda e acompanha cada um até a solução. Aqui, a Marta reclama de um buquê murcho, e a floricultura tem quatro horas para responder.

> [!analogia] O quadro da oficina
>
> Na parede, três ganchos: **chegou**, **em conserto**, **pronto**. A plaquinha de cada carro muda de gancho, e nunca pula do primeiro para o último. O dono do carro pergunta pelo **dele**. E o mecânico-chefe, às quatro, passa os olhos procurando placa parada no primeiro gancho desde cedo.

```animacao
quadro-da-oficina-php
```

## O plano

```arvore
app/
  Enums/Situacao.php  # os ganchos, e quem passa para onde
  Models/Chamado.php
  Policies/ChamadoPolicy.php  # quem vê e quem responde
  Actions/ResponderChamado.php  # a ação do negócio
  Events/ChamadoRespondido.php
  Listeners/AvisarOutraParte.php  # na fila
  Http/Controllers/ChamadoController.php
routes/console.php  # vigia dos prazos
```

## Os ganchos

```php app/Enums/Situacao.php
<?php

namespace App\Enums;

enum Situacao: string
{
    case Aberto = 'aberto';
    case EmAndamento = 'em_andamento';
    case Resolvido = 'resolvido';

    public function podeIrPara(self $nova): bool
    {
        return match ($this) {
            self::Aberto => $nova === self::EmAndamento,
            self::EmAndamento => $nova === self::Resolvido,
            self::Resolvido => $nova === self::EmAndamento,   // a cliente reabriu
        };
    }
}
```

## As tabelas e os modelos

```php database/migrations/2026_01_02_000000_criar_chamados.php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', fn (Blueprint $t) => $t->boolean('eh_da_equipe')->default(false));

        Schema::create('chamados', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained();
            $table->string('assunto', 120);
            $table->string('situacao')->default('aberto');
            $table->timestamp('responder_ate');
            $table->timestamp('avisado_em')->nullable();
            $table->timestamps();
            $table->index(['situacao', 'responder_ate']);
        });

        Schema::create('respostas', function (Blueprint $table) {
            $table->id();
            $table->foreignId('chamado_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->constrained();
            $table->text('texto');
            $table->timestamps();
        });
    }
};
```

```php app/Models/Chamado.php
<?php

namespace App\Models;

use App\Enums\Situacao;
use DomainException;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['assunto', 'responder_ate'])]
class Chamado extends Model
{
    protected $attributes = ['situacao' => 'aberto'];

    protected $casts = [
        'situacao' => Situacao::class,
        'responder_ate' => 'immutable_datetime',
        'avisado_em' => 'immutable_datetime',
    ];

    public function mudarPara(Situacao $nova): void
    {
        if ($this->situacao === $nova) {
            return;
        }

        if (! $this->situacao->podeIrPara($nova)) {
            throw new DomainException("Não dá para ir de {$this->situacao->value} para {$nova->value}.");
        }

        $this->situacao = $nova;
        $this->save();
    }

    public function dono(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function respostas(): HasMany
    {
        return $this->hasMany(Resposta::class);
    }

    #[Scope]
    protected function atrasados(Builder $q): void
    {
        $q->where('situacao', Situacao::Aberto)->where('responder_ate', '<', now())->whereNull('avisado_em');
    }
}
```

`situacao` não está no `Fillable`. O único jeito de mudá-la é `mudarPara`, e ele conhece as regras.

## A ação

```php app/Actions/ResponderChamado.php
<?php

namespace App\Actions;

use App\Enums\Situacao;
use App\Events\ChamadoRespondido;
use App\Models\Chamado;
use App\Models\Resposta;
use App\Models\User;
use Illuminate\Support\Facades\DB;

final class ResponderChamado
{
    public function __invoke(Chamado $chamado, User $autor, string $texto): Resposta
    {
        return DB::transaction(function () use ($chamado, $autor, $texto): Resposta {
            $resposta = $chamado->respostas()->create(['user_id' => $autor->id, 'texto' => $texto]);

            if ($autor->eh_da_equipe || $chamado->situacao === Situacao::Resolvido) {
                $chamado->mudarPara(Situacao::EmAndamento);
            }

            ChamadoRespondido::dispatch($resposta);

            return $resposta;
        });
    }
}
```

O evento espera a transação terminar, porque implementa `ShouldDispatchAfterCommit`. O ouvinte manda o aviso pela fila:

```php app/Listeners/AvisarOutraParte.php
<?php

namespace App\Listeners;

use App\Events\ChamadoRespondido;
use App\Models\User;
use App\Notifications\NovaResposta;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Support\Facades\Notification;

final class AvisarOutraParte implements ShouldQueue
{
    public function handle(ChamadoRespondido $evento): void
    {
        $chamado = $evento->resposta->chamado;

        $quem = $evento->resposta->autor->eh_da_equipe
            ? $chamado->dono
            : User::where('eh_da_equipe', true)->get();

        Notification::send($quem, new NovaResposta($chamado->id));
    }
}
```

## Quem pode

```php app/Policies/ChamadoPolicy.php
<?php

namespace App\Policies;

use App\Models\Chamado;
use App\Models\User;
use Illuminate\Auth\Access\Response;

final class ChamadoPolicy
{
    public function view(User $user, Chamado $chamado): Response
    {
        return $user->eh_da_equipe || $chamado->user_id === $user->id
            ? Response::allow()
            : Response::denyAsNotFound();
    }

    public function resolve(User $user): bool
    {
        return $user->eh_da_equipe;
    }
}
```

## O controlador, magro

```php app/Http/Controllers/ChamadoController.php
<?php

namespace App\Http\Controllers;

use App\Actions\ResponderChamado;
use App\Enums\Situacao;
use App\Models\Chamado;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

final class ChamadoController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $meus = $request->user()->eh_da_equipe ? Chamado::query() : $request->user()->chamados();

        return response()->json($meus->latest('id')->paginate(20, ['id', 'assunto', 'situacao']));
    }

    public function store(Request $request): JsonResponse
    {
        $dados = $request->validate(['assunto' => ['required', 'string', 'max:120']]);

        $chamado = $request->user()->chamados()->create([...$dados, 'responder_ate' => now()->addHours(4)]);

        return response()->json($chamado, 201);
    }

    public function responder(Request $request, Chamado $chamado, ResponderChamado $responder): JsonResponse
    {
        Gate::authorize('view', $chamado);
        $dados = $request->validate(['texto' => ['required', 'string', 'max:5000']]);

        return response()->json($responder($chamado, $request->user(), $dados['texto']), 201);
    }

    public function resolver(Chamado $chamado): JsonResponse
    {
        Gate::authorize('resolve', $chamado);
        $chamado->mudarPara(Situacao::Resolvido);

        return response()->json($chamado);
    }
}
```

A `DomainException` das regras vira um **409** em um lugar só, no `bootstrap/app.php`.

## O vigia

```php routes/console.php
<?php

use App\Models\Chamado;
use App\Models\User;
use App\Notifications\ChamadoAtrasado;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Schedule;

Artisan::command('chamados:vigiar', function (): void {
    $equipe = User::where('eh_da_equipe', true)->get();

    Chamado::atrasados()->each(function (Chamado $chamado) use ($equipe): void {
        Notification::send($equipe, new ChamadoAtrasado($chamado->id));
        $chamado->forceFill(['avisado_em' => now()])->save();
    });
});

Schedule::command('chamados:vigiar')->everyFiveMinutes()->withoutOverlapping(10)->onOneServer();
```

`avisado_em` impede o mesmo aviso a cada cinco minutos.

## A história, em testes

```php tests/Feature/ChamadosTest.php
<?php

namespace Tests\Feature;

use App\Models\Chamado;
use App\Models\User;
use App\Notifications\ChamadoAtrasado;
use App\Notifications\NovaResposta;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

class ChamadosTest extends TestCase
{
    use RefreshDatabase;

    private User $marta;

    private User $teo;

    protected function setUp(): void
    {
        parent::setUp();
        Notification::fake();
        $this->marta = User::factory()->create();
        $this->teo = User::factory()->create(['eh_da_equipe' => true]);
    }

    private function abrir(): Chamado
    {
        $this->actingAs($this->marta)->postJson('/chamados', ['assunto' => 'O buquê chegou murcho'])->assertCreated();

        return Chamado::sole();
    }

    public function test_da_abertura_a_solucao(): void
    {
        $id = $this->abrir()->id;

        $this->actingAs($this->teo)->postJson("/chamados/$id/respostas", ['texto' => 'Vamos mandar outro.'])->assertCreated();
        Notification::assertSentTo($this->marta, NovaResposta::class);

        $this->postJson("/chamados/$id/resolver")->assertOk()->assertJsonPath('situacao', 'resolvido');
    }

    public function test_nao_se_resolve_sem_responder(): void
    {
        $id = $this->abrir()->id;

        $this->actingAs($this->teo)->postJson("/chamados/$id/resolver")
            ->assertStatus(409)
            ->assertJsonPath('message', 'Não dá para ir de aberto para resolvido.');
    }

    public function test_um_curioso_nao_acha_o_chamado(): void
    {
        $id = $this->abrir()->id;
        $this->actingAs(User::factory()->create());

        $this->postJson("/chamados/$id/respostas", ['texto' => 'oi'])->assertNotFound();
        $this->getJson('/chamados')->assertJsonPath('total', 0);
    }

    public function test_o_atraso_avisa_a_equipe_uma_vez(): void
    {
        $this->abrir();

        $this->artisan('chamados:vigiar');
        Notification::assertNothingSentTo($this->teo);

        $this->travel(5)->hours();
        $this->artisan('chamados:vigiar');
        $this->artisan('chamados:vigiar');
        Notification::assertSentToTimes($this->teo, ChamadoAtrasado::class, 1);
    }
}
```

Rodando com `php tests/Feature/ChamadosTest.php`:

```text saída
....                                                                4 / 4 (100%)

Chamados (Tests\Feature\Chamados)
 ✔ Da abertura a solucao
 ✔ Nao se resolve sem responder
 ✔ Um curioso nao acha o chamado
 ✔ O atraso avisa a equipe uma vez

OK (4 tests, 14 assertions)
```

## Onde cada coisa mora

| Regra | Lugar |
| --- | --- |
| O que pode vir depois do quê | `Situacao` |
| Quem vê e quem resolve | `ChamadoPolicy` |
| O que acontece ao responder | `ResponderChamado` |
| O que é consequência | Ouvinte, na fila |
| O que se repete no tempo | A agenda |

O controlador só recebe, confere e devolve. Uma tela em Livewire ou no Filament chamaria a **mesma** `ResponderChamado`.

## Para continuar

- [ ] Anexar uma foto do buquê, em disco particular.
- [ ] Contar o prazo só em horário de funcionamento.
- [ ] Atualizar a tela da equipe com o Reverb.
- [ ] Um painel no Filament para os atrasados.
- [ ] Responder por e-mail.

> [!nao] Por que a ação não está no modelo?
>
> Ela mexe em duas tabelas, abre transação e anuncia um evento. O modelo cuida do que é dele: mudar de situação com regra.

> [!atencao] Lembre assim
>
> Três ganchos, ninguém pula, e às quatro alguém olha o quadro.
