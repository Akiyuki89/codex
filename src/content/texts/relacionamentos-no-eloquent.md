> [!definicao]
>
> Um **relacionamento** é um método no modelo que diz como duas tabelas se ligam. Depois disso, `$pedido->cliente` traz a cliente, e `$cliente->pedidos`, a lista de pedidos dela.

> [!analogia] O crachá do evento
>
> No crachá do participante está escrito “empresa 12”. É **ele** que carrega o número. A empresa não tem no crachá a lista de todos os funcionários; para saber, alguém pergunta: “quem tem 12 no crachá?”. Uma informação, dois jeitos de percorrer. E há as **oficinas**: cada pessoa vai a várias, cada uma tem várias pessoas. Aí nenhum crachá serve. É preciso uma lista na porta.

```animacao
cracha-do-evento-php
```

## Quem carrega o número

A tabela `pedidos` tem a coluna `cliente_id`. Então o pedido **pertence** à cliente:

```php app/Models/Pedido.php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['cliente_id', 'status', 'total_centavos', 'entrega_em'])]
class Pedido extends Model
{
    use HasFactory;

    /** @return BelongsTo<Cliente, $this> */
    public function cliente(): BelongsTo
    {
        return $this->belongsTo(Cliente::class);
    }

    /** @return HasMany<Item, $this> */
    public function itens(): HasMany
    {
        return $this->hasMany(Item::class);
    }
}
```

E a cliente **tem muitos** pedidos: `return $this->hasMany(Pedido::class);`

```php passeio.php
<?php

use App\Models\Cliente;
use App\Models\Flor;

$marta = Cliente::create(['nome' => 'Marta', 'email' => 'marta@example.com']);
$rosa = Flor::create(['nome' => 'rosa', 'centavos' => 550]);

$pedido = $marta->pedidos()->create(['total_centavos' => 6600]);     // o cliente_id entra sozinho
$pedido->itens()->create(['flor_id' => $rosa->id, 'quantidade' => 12, 'centavos' => 550]);

echo $pedido->cliente->nome, "\n";
echo $marta->pedidos->first()->itens->first()->flor->nome, "\n";
echo $marta->pedidos()->where('status', 'aberto')->count(), " aberto\n";
```

Rodando com `php passeio.php`:

```text saída
Marta
rosa
1 aberto
```

## Com e sem parênteses

É a diferença que mais confunde:

| | Devolve |
| --- | --- |
| `$marta->pedidos` | A **lista** pronta. Busca na primeira vez e guarda |
| `$marta->pedidos()` | Uma **consulta** por montar: aceita `where`, `count`, `create` |

`$marta->pedidos->where(...)` filtra **na memória**, depois de trazer todos. `$marta->pedidos()->where(...)` filtra no banco. Com dez pedidos não faz diferença. Com dez mil, faz.

## Muitos com muitos

Um buquê leva várias flores, e cada flor entra em vários buquês. Precisa de uma tabela no meio:

```php database/migrations/2026_01_02_000000_criar_buques.php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('buques', function (Blueprint $table) {
            $table->id();
            $table->string('nome');
            $table->timestamps();
        });

        Schema::create('buque_flor', function (Blueprint $table) {
            $table->foreignId('buque_id')->constrained('buques')->cascadeOnDelete();
            $table->foreignId('flor_id')->constrained('flores');
            $table->unsignedInteger('quantidade');
            $table->primary(['buque_id', 'flor_id']);
        });
    }
};
```

```php app/Models/Buque.php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

#[Fillable(['nome'])]
class Buque extends Model
{
    public function flores(): BelongsToMany
    {
        return $this->belongsToMany(Flor::class)->withPivot('quantidade');
    }
}
```

```php buque.php
<?php

use App\Models\Buque;
use App\Models\Flor;

$rosa = Flor::create(['nome' => 'rosa vermelha', 'centavos' => 550]);
$lirio = Flor::create(['nome' => 'lírio', 'centavos' => 1200]);
$buque = Buque::create(['nome' => 'Dia das Mães']);

$buque->flores()->attach($rosa, ['quantidade' => 12]);
$buque->flores()->sync([$rosa->id => ['quantidade' => 6], $lirio->id => ['quantidade' => 3]]);

foreach ($buque->flores as $flor) {
    echo $flor->pivot->quantidade, ' ', $flor->nome, "\n";
}
```

Rodando com `php buque.php`:

```text saída
6 rosa vermelha
3 lírio
```

- `attach` acrescenta, `detach` tira.
- `sync` deixa **exatamente** esta lista: acrescenta, muda e tira o que for preciso. É o que você quer depois de um formulário com caixinhas.
- Os dados da tabela do meio ficam em `pivot`.

Se a tabela do meio crescer, com preço, data e regras, ela virou um assunto: dê a ela um modelo. Foi o que fizemos com `Item`.

## Perguntar pela relação

```php
Cliente::has('pedidos')->get();                                       // quem já comprou
Cliente::doesntHave('pedidos')->get();                                // quem nunca comprou
Cliente::whereRelation('pedidos', 'status', 'aberto')->get();         // quem tem pedido aberto
Cliente::withCount('pedidos')->orderByDesc('pedidos_count')->get();   // com a contagem
```

## A chave no banco

O método no modelo **não** protege nada. Quem impede um pedido sem cliente é a chave estrangeira: `foreignId('cliente_id')->constrained('clientes')`. Decida também o que acontece ao apagar:

| | |
| --- | --- |
| `cascadeOnDelete()` | Apagou o pedido, somem os itens |
| `restrictOnDelete()` | Não deixa apagar a flor que já foi vendida |
| `nullOnDelete()` | Fica sem dono |

## O que fica

- [ ] `belongsTo` do lado que tem o `_id`.
- [ ] Uso parênteses quando quero filtrar no banco.
- [ ] Toda relação tem chave estrangeira.
- [ ] Lista que cresce sem parar não é trazida inteira.

> [!nao] Existe também a relação que aponta para vários tipos
>
> A *polimórfica*: um comentário que pode ser de uma flor ou de um buquê. É prática, e o banco não consegue proteger com chave estrangeira. Use só quando a alternativa for pior.

> [!atencao] Lembre assim
>
> Quem carrega o número no crachá? É esse que `belongsTo`.
