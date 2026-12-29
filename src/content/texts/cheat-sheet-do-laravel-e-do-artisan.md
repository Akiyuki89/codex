> [!definicao]
>
> As formas mais usadas do **Laravel** e os comandos do **Artisan**, a ferramenta de terminal dele. Conferido no Laravel 13.

> [!analogia] O botão da máquina de lavar
>
> Todo dia você usa o mesmo programa, sem olhar. Em volta do botão estão escritos os outros: **lã, molho longo, só centrifugar**. Eles servem duas vezes por ano, e sempre com pressa. Ninguém decora. O nome está ali, e basta girar até ele.

```animacao
botao-da-lavadora-php
```

## Criar

| Quero | Comando |
| --- | --- |
| modelo e família | `php artisan make:model Flor -mfsc` |
| controller com as sete ações | `php artisan make:controller FlorController --resource --model=Flor` |
| controller de API | `... --api` |
| validação | `php artisan make:request SalvarFlor` |
| resposta de API | `php artisan make:resource FlorResource` |
| migração | `php artisan make:migration adicionar_cor_em_flores` |
| regra de acesso | `php artisan make:policy FlorPolicy --model=Flor` |
| tarefa de fila | `php artisan make:job AvisarCliente` |
| evento e ouvinte | `make:event`, `make:listener` |
| comando | `php artisan make:command FecharCaixa` |
| teste | `php artisan make:test FlorTest`, e `--unit` |

No `-mfsc`: migração, fábrica, *seeder* e controller.

## Olhar

```bash
php artisan about                   # versões, ambiente, caches ligados
php artisan route:list --except-vendor
php artisan model:show Flor         # colunas, tipos e relações
php artisan db:show                 # tabelas e tamanhos
php artisan migrate:status
php artisan config:show database.default
php artisan schedule:list
php artisan tinker                  # conversar com o sistema
```

## Rotas

```php routes/web.php
<?php

use Illuminate\Support\Facades\Route;

Route::get('/', fn () => 'loja do Nino')->name('inicio');
Route::get('/flores/{id}', fn (int $id) => "flor $id")->whereNumber('id')->name('flores.ver');
Route::redirect('/rosas', '/flores/1');

Route::prefix('painel')->name('painel.')->middleware('auth')->group(function () {
    Route::get('/pedidos', fn () => 'pedidos')->name('pedidos');
});

Route::fallback(fn () => response('não achei', 404));
```

```bash
php artisan route:list --except-vendor
```

```text saída
  GET|HEAD       / ............................. inicio › routes/web.php:5
  GET|HEAD       flores/{id} ............... flores.ver › routes/web.php:6
  GET|HEAD       painel/pedidos ....... painel.pedidos › routes/web.php:10
  ANY            rosas ........... Illuminate\Routing › RedirectController
  GET|HEAD       {fallbackPlaceholder} ................. routes/web.php:13

                                                        Showing [5] routes
```

| Em um controller | Resultado |
| --- | --- |
| `return view('flores.lista', ['flores' => $f])` | página |
| `return response()->json($dados, 201)` | JSON com código |
| `return to_route('flores.ver', $flor)` | redireciona |
| `return back()->withErrors(['nome' => 'já existe'])` | volta ao formulário |
| `abort(403)`, `abort_if($x, 404)` | para ali |
| `return $flores->toResourceCollection()` | API com formato |

## Validar

```php
$dados = $request->validate([
    'nome' => ['required', 'string', 'max:80', Rule::unique('flores')->ignore($flor)],
    'preco' => ['required', 'integer', 'min:1'],
    'cor' => ['nullable', Rule::enum(Cor::class)],
    'foto' => ['nullable', 'image', 'max:2048'],           // KB
    'entrega' => ['required', 'date', 'after:today'],
    'itens' => ['required', 'array', 'min:1'],
    'itens.*.flor_id' => ['required', 'exists:flores,id'],
    'senha' => ['required', 'confirmed', Password::min(12)],
]);
```

Use só o que `validate` devolveu. `$request->all()` traz também o que ninguém pediu.

## Blade

```blade
{{ $nome }}                         {{-- escapado: use sempre --}}
{!! $html !!}                       {{-- cru: só com o que você mesmo gerou --}}

@if ($flores->isEmpty()) nada @elseif ($x) … @else … @endif

@foreach ($flores as $flor)
    {{ $loop->iteration }}. {{ $flor->nome }}
@endforeach

@forelse ($pedidos as $p) … @empty nenhum @endforelse

@auth … @endauth      @can('editar', $flor) … @endcan
@error('nome') {{ $message }} @enderror

<x-cartao :flor="$flor" class="mt-2">conteúdo</x-cartao>

<form method="post" action="{{ route('flores.salvar') }}">
    @csrf
    @method('PUT')
    <input name="nome" value="{{ old('nome', $flor->nome) }}">
</form>
```

## Outras formas do dia a dia

| Quero | Uso |
| --- | --- |
| ler configuração | `config('app.name')` |
| guardar por um tempo | `Cache::remember('flores', 600, fn () => Flor::all())` |
| trava | `Cache::lock('caixa', 10)->block(3, fn () => …)` |
| chamar uma API | `Http::timeout(3)->retry(2, 200)->get($url)->throw()->json()` |
| pôr na fila | `AvisarCliente::dispatch($pedido)->afterCommit()` |
| arquivo | `Storage::disk('public')->put($nome, $conteudo)` |
| log com contexto | `Log::info('pedido.criado', ['id' => $id])` |
| transação | `DB::transaction(fn () => …)` |
| quem está logado | `$request->user()` |
| datas | `now()->addDays(3)->toDateString()` |

## Banco

```bash
php artisan migrate
php artisan migrate --pretend       # mostra o SQL e não executa
php artisan migrate:rollback --step=1
php artisan migrate:fresh --seed    # apaga TUDO e refaz
```

:::perigo
`migrate:fresh`, `migrate:refresh` e `db:wipe` apagam os dados. Em produção, `DB::prohibitDestructiveCommands(app()->isProduction())` no `AppServiceProvider` faz com que se recusem a rodar.
:::

## Ao publicar

```bash
composer install --no-dev --classmap-authoritative
php artisan migrate --force
php artisan optimize                # config, rotas, telas e eventos em cache
php artisan queue:restart           # os trabalhadores releem o código
php artisan storage:link            # na primeira vez
```

E `php artisan down --secret=…` com `php artisan up`, se precisar fechar a loja por um instante.

## “Mudei e não aconteceu nada”

- [ ] `php artisan optimize:clear`: há um cache velho.
- [ ] Mudou o `.env`? Com a configuração em cache, ele nem é lido.
- [ ] Mudou uma tarefa de fila? `queue:restart`, ou `queue:listen` em casa.
- [ ] `env()` fora da pasta `config` devolve `null` com o cache ligado.
- [ ] `419 Page Expired`: faltou `@csrf`, ou a sessão acabou.
- [ ] 500 sem explicação: `storage/logs/laravel.log`. Sem arquivo? A pasta não tem permissão de escrita.

> [!nao] Tudo tem ajuda
>
> `php artisan` lista os comandos. `php artisan help make:model` mostra as letras de cada opção. É mais rápido do que procurar na internet, e vale para a **sua** versão.

> [!atencao] O que fica
>
> `make` para criar, `route:list` e `model:show` para ver, `optimize:clear` quando algo parece mágica, `queue:restart` em todo deploy.
