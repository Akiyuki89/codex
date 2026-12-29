> [!definicao]
>
> As formas mais usadas do **Eloquent**, a camada de banco do Laravel, ao lado do SQL que elas geram. Conferido no Laravel 13.

> [!analogia] O dicionário de viagem
>
> “Onde fica a estação?” está de um lado, e a frase na outra língua, do outro. Quem viaja com ele se vira. E quem **olha os dois lados** acaba entendendo a língua: percebe quando pediu “uma água”, e quando pediu, sem querer, uma caixa inteira.

```animacao
dicionario-de-viagem-php
```

## Ver o SQL de uma consulta

```php
Flor::where('preco', '>', 500)->toRawSql();    // o texto, com os valores
Flor::where('preco', '>', 500)->dd();          // mostra e para
Flor::where('preco', '>', 500)->explain();     // o plano do banco
DB::listen(fn ($q) => logger($q->toRawSql())); // todas, no log
```

```php consultas.php
<?php

use App\Models\Cliente;
use App\Models\Pedido;

$mostrar = function (string $o, $q): void {
    echo str_pad($o, 12), str_replace('"', '', $q->toRawSql()), "\n";
};

$mostrar('where', Pedido::where('id', '>', 5)->where('cliente_id', 1));
$mostrar('or', Pedido::where('id', 1)->orWhere(fn ($q) => $q->where('id', 2)->where('cliente_id', 3)));
$mostrar('in, null', Pedido::whereIn('id', [1, 2])->whereNull('created_at'));
$mostrar('entre', Pedido::whereBetween('id', [1, 9])->latest('id')->limit(3));
$mostrar('data', Pedido::whereDate('created_at', '2026-12-05')->select('id'));
$mostrar('when', Pedido::when(null, fn ($q, $v) => $q->where('id', $v)));
$mostrar('has', Cliente::has('pedidos')->select('id'));
$mostrar('withCount', Cliente::withCount('pedidos'));
```

Rodando com `php consultas.php`:

```text saída
where       select * from pedidos where id > 5 and cliente_id = 1
or          select * from pedidos where id = 1 or (id = 2 and cliente_id = 3)
in, null    select * from pedidos where id in (1, 2) and created_at is null
entre       select * from pedidos where id between 1 and 9 order by id desc limit 3
data        select id from pedidos where strftime('%Y-%m-%d', created_at) = cast('2026-12-05' as text)
when        select * from pedidos
has         select id from clientes where exists (select * from pedidos where clientes.id = pedidos.cliente_id)
withCount   select clientes.*, (select count(*) from pedidos where clientes.id = pedidos.cliente_id) as pedidos_count from clientes
```

O exemplo usa SQLite; a conta com a data muda em outros bancos. O `when` com `null` não acrescentou nada: é o jeito limpo de montar filtros opcionais. E o grupo do `orWhere` ganhou parênteses. Sem a função em volta, o `or` engole as outras condições.

Repare que o SQL não carrega um limite se você não pedir. Uma consulta sem `limit` nem `paginate` funciona até o dia em que a tabela cresce.

## Buscar

| Quero | Uso |
| --- | --- |
| por id, ou `null` | `Flor::find(1)` |
| por id, ou erro 404 | `Flor::findOrFail(1)` |
| o primeiro | `->first()`, `->firstOrFail()` |
| exatamente um | `->sole()`: erro se houver zero ou dois |
| todos os que combinam | `->get()` |
| só uma coluna | `->pluck('nome', 'id')` |
| um valor só | `->value('nome')` |
| existe? | `->exists()`, `->doesntExist()` |
| contas | `->count()`, `->sum('preco')`, `->max('preco')` |
| por página | `->paginate(20)`, `->cursorPaginate(20)` |
| tabela enorme | `->chunkById(500, fn ($lote) => …)`, `->lazyById()` |

## Salvar

```php
$flor = Flor::create(['nome' => 'rosa', 'preco' => 650]);     // só o que está em $fillable
$flor->update(['preco' => 700]);
$flor->isDirty('preco');  $flor->wasChanged('preco');         // mudou e não salvou; acabou de salvar
$flor->increment('estoque', 5);                               // a conta é feita no banco
$flor->delete();

Flor::firstOrCreate(['nome' => 'lírio'], ['preco' => 1200]);
Flor::updateOrCreate(['nome' => 'lírio'], ['preco' => 1300]);
Flor::upsert($linhas, uniqueBy: ['nome'], update: ['preco']); // muitas de uma vez

Flor::where('estoque', 0)->update(['ativa' => false]);        // em massa: não dispara eventos
```

`firstOrCreate` com duas pessoas ao mesmo tempo precisa de um índice **único** no banco para não duplicar.

## Relacionar

| No modelo | Quer dizer | A chave fica em |
| --- | --- | --- |
| `return $this->belongsTo(Cliente::class)` | o pedido é de um cliente | nesta tabela |
| `return $this->hasMany(Pedido::class)` | o cliente tem vários | na outra |
| `return $this->hasOne(Endereco::class)` | tem um | na outra |
| `return $this->belongsToMany(Flor::class)->withPivot('quantidade')` | muitos para muitos | em uma tabela do meio |
| `return $this->hasManyThrough(Item::class, Pedido::class)` | itens, passando pelos pedidos | nas duas |
| `return $this->morphMany(Foto::class, 'dono')` | fotos de vários tipos de coisa | na outra, com o tipo |
| `return $this->hasOne(Pedido::class)->latestOfMany()` | o mais recente | na outra |

```php
$cliente->pedidos;                              // coleção, já buscada
$cliente->pedidos()->where('pago', true);       // consulta, ainda por fazer
$cliente->pedidos()->create([...]);             // já liga ao cliente
$pedido->cliente()->associate($cliente)->save();
$buque->flores()->attach($id, ['quantidade' => 3]);
$buque->flores()->sync([1 => ['quantidade' => 2], 4]);   // deixa exatamente estas
```

Com parênteses, consulta. Sem parênteses, resultado.

## Trazer junto

```php juntos.php
<?php

use App\Models\Cliente;
use App\Models\Pedido;
use Illuminate\Support\Facades\DB;

foreach (['Marta', 'João', 'Bia'] as $nome) {
    $c = Cliente::factory()->create(['nome' => $nome]);
    Pedido::factory()->count(2)->for($c)->create();
}

$contar = function (string $o, callable $f): void {
    DB::flushQueryLog();
    DB::enableQueryLog();
    $f();
    echo str_pad($o, 14), count(DB::getQueryLog()), " no banco\n";
};

$contar('sem with', fn () => Pedido::all()->each(fn ($p) => $p->cliente->nome));
$contar('com with', fn () => Pedido::with('cliente')->get()->each(fn ($p) => $p->cliente->nome));
$contar('count', fn () => Cliente::all()->each(fn ($c) => $c->pedidos->count()));
$contar('withCount', fn () => Cliente::withCount('pedidos')->get()->each(fn ($c) => $c->pedidos_count));
```

Rodando com `php juntos.php`:

```text saída
sem with      7 no banco
com with      2 no banco
count         4 no banco
withCount     1 no banco
```

| Quero | Uso |
| --- | --- |
| a relação da relação | `with('itens.flor')` |
| só algumas colunas | `with('cliente:id,nome')`, sempre com o `id` |
| filtrar o que vem junto | `with(['pedidos' => fn ($q) => $q->where('pago', true)])` |
| filtrar os donos | `whereHas('pedidos', fn ($q) => …)`, ou `whereRelation('pedidos', 'pago', true)` |
| depois de já ter buscado | `$clientes->load('pedidos')`, `loadMissing` |
| somar | `withSum('itens', 'preco')`, `withExists('pedidos')` |

Em casa, `Model::shouldBeStrict(! app()->isProduction())` transforma relação esquecida em erro.

## No modelo

```php
final class Flor extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = ['nome', 'preco', 'cor'];
    protected $hidden = ['custo'];                       // fora do JSON

    protected function casts(): array
    {
        return ['cor' => Cor::class, 'ativa' => 'boolean', 'medidas' => 'array', 'colhida_em' => 'immutable_date'];
    }

    protected function nome(): Attribute                 // ao ler e ao gravar
    {
        return Attribute::make(get: fn ($v) => ucfirst($v), set: fn ($v) => trim($v));
    }

    #[Scope]
    protected function disponivel(Builder $q): void      // Flor::disponivel()->get()
    {
        $q->where('estoque', '>', 0);
    }
}
```

## Proteger do uso ao mesmo tempo

```php
DB::transaction(function () use ($id) {
    $flor = Flor::lockForUpdate()->findOrFail($id);      // os outros esperam
    abort_if($flor->estoque < 1, 409);
    $flor->decrement('estoque');
}, attempts: 3);
```

:::perigo
Em `whereRaw`, `orderByRaw` e `DB::raw`, passe valores por `?`: `whereRaw('preco > ?', [$v])`. Um valor colado no texto é injeção de SQL. E o nome da coluna de ordenação, vindo da URL, tem de sair de uma lista fechada.
:::

> [!nao] Quando largar o Eloquent
>
> Relatório com cinco tabelas e somas fica melhor com `DB::table(...)` ou com SQL escrito. O Eloquent brilha para ler uma coisa, mudar e salvar.

> [!atencao] O que fica
>
> Olhe os dois lados: a linha em PHP e o SQL. `with` no laço, `exists` para saber, `chunkById` no que é grande, trava no que é disputado.
