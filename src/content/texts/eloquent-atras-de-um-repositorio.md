> [!definicao]
>
> Pôr o Eloquent **atrás de um repositório** é usá-lo só dentro do adaptador do banco. Para o resto do sistema, existe a entidade `Pedido` em PHP puro. O modelo vira uma ferramenta para ler e gravar linhas.

> [!analogia] O motor atrás do painel
>
> Quem dirige usa volante e pedal. O motor é potente, quente e cheio de óleo, e fica **atrás do capô**. Trocar o tipo de motor muda a oficina, e não o jeito de dirigir. Agora, em um carrinho de rolimã, com um motor à mostra e um só dono, capô é peso.

```animacao
motor-atras-do-painel-php
```

## Os modelos

```php src/Pedido/Infra/Eloquent/LinhaDePedido.php
<?php

namespace Nino\Pedido\Infra\Eloquent;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

final class LinhaDePedido extends Model
{
    protected $table = 'pedidos';
    protected $primaryKey = 'numero';
    public $incrementing = false;
    public $timestamps = false;
    protected $guarded = [];

    /** @return HasMany<LinhaDeItem, $this> */
    public function itens(): HasMany
    {
        return $this->hasMany(LinhaDeItem::class, 'pedido')->orderBy('id');
    }
}
```

```php src/Pedido/Infra/Eloquent/LinhaDeItem.php
<?php

namespace Nino\Pedido\Infra\Eloquent;

use Illuminate\Database\Eloquent\Model;

final class LinhaDeItem extends Model
{
    protected $table = 'itens';
    public $timestamps = false;
    protected $guarded = [];
}
```

Chamei de `LinhaDePedido`, e não de `Pedido`, de propósito. Dois `Pedido` no mesmo projeto confundem o editor e as pessoas. Nenhuma regra aqui: só nomes de tabela e relações.

`$guarded = []` é aceitável porque **só o repositório** cria essas linhas, a partir de uma entidade válida. Nunca com dados crus da visita.

## A ponte

```php src/Pedido/Infra/Eloquent/PedidosEloquent.php
<?php

namespace Nino\Pedido\Infra\Eloquent;

use DateTimeImmutable;
use Nino\Pedido\Aplicacao\{PedidoNaoEncontrado, Pedidos};
use Nino\Pedido\Dominio\{Dinheiro, Item, Pedido, Situacao};

final class PedidosEloquent implements Pedidos
{
    public function proximoNumero(): int
    {
        return ((int) LinhaDePedido::max('numero') ?: 41) + 1;
    }

    public function comNumero(int $numero): Pedido
    {
        $linha = LinhaDePedido::with('itens')->find($numero)
            ?? throw new PedidoNaoEncontrado("Não existe o pedido $numero.");

        return Pedido::guardado(
            $linha->numero,
            $linha->cliente,
            new DateTimeImmutable($linha->entrega),
            $linha->itens->map(
                fn (LinhaDeItem $i): Item => new Item($i->flor, $i->quantidade, Dinheiro::centavos($i->centavos)),
            )->all(),
            Situacao::from($linha->situacao),
        );
    }

    public function guardar(Pedido $pedido): void
    {
        $linha = LinhaDePedido::updateOrCreate(['numero' => $pedido->numero], [
            'cliente' => $pedido->cliente,
            'entrega' => $pedido->entrega->format('Y-m-d'),
            'situacao' => $pedido->situacao->value,
        ]);

        if ($linha->wasRecentlyCreated) {
            $linha->itens()->createMany(array_map(fn (Item $i): array => [
                'flor' => $i->flor,
                'quantidade' => $i->quantidade,
                'centavos' => $i->preco->centavos,
            ], $pedido->itens));
        }
    }
}
```

Os itens só são gravados na criação, porque nesta loja um pedido feito não muda de itens. Se mudasse, seria preciso comparar e apagar os que saíram. É aí que a ponte engorda.

## Funciona?

```php conferir.php
<?php

use Illuminate\Support\Facades\DB;
use Nino\Pedido\Dominio\{Dinheiro, Item, Pedido};
use Nino\Pedido\Infra\Eloquent\PedidosEloquent;

$pedidos = new PedidosEloquent();
$agora = new DateTimeImmutable('2027-05-05 10:00');

$pedidos->guardar(Pedido::novo(
    $pedidos->proximoNumero(),
    'marta@example.com',
    new DateTimeImmutable('2027-05-09'),
    [new Item('rosa', 12, Dinheiro::centavos(550)), new Item('lírio', 1, Dinheiro::centavos(1200))],
    $agora,
));

DB::enableQueryLog();
$pedido = $pedidos->comNumero(42);
echo $pedido::class, ': ', $pedido->total()->centavos, " centavos\n";

$pedido->cancelar($agora);
$pedidos->guardar($pedido);
echo $pedidos->comNumero(42)->situacao->name, "\n\n";

foreach (DB::getQueryLog() as $q) {
    echo $q['query'], "\n";
}
```

Rodando com `php conferir.php`:

```text saída
Nino\Pedido\Dominio\Pedido: 7800 centavos
Cancelado

select * from "pedidos" where "pedidos"."numero" = ? limit 1
select * from "itens" where "itens"."pedido" in (42) order by "id" asc
select * from "pedidos" where ("numero" = ?) limit 1
update "pedidos" set "situacao" = ? where "numero" = ?
select * from "pedidos" where "pedidos"."numero" = ? limit 1
select * from "itens" where "itens"."pedido" in (42) order by "id" asc
```

Olhe a terceira consulta: `updateOrCreate` faz um `SELECT` antes, para saber o que mudou, e o `update` toca só `situacao`. O Eloquent continua útil, atrás do capô.

## O que você perde

| Antes | Agora |
| --- | --- |
| `$pedido->itens` busca sozinho | O repositório traz tudo, ou um método diz o que trazer |
| `$pedido->save()` grava só o que mudou | Você decide em `guardar` |
| Escopos encadeados em qualquer lugar | Um método no repositório por pergunta |
| `PedidoResource`, factories, Filament | Usam a `LinhaDePedido`, em leituras |

## Leituras podem furar a fila

Uma lista para a tela não precisa virar entidade. Uma classe de consulta em `Infra` usa o Eloquent à vontade e devolve DTOs ou arrays. A entidade serve para **mudar** coisas com regra.

## Quando deixar para lá

O repositório que devolve o próprio modelo é o pior dos dois mundos:

```php
interface PedidoRepositoryInterface
{
    public function find(int $id): ?App\Models\Pedido;   // o Eloquent saiu pela porta
}
```

Quem recebe o modelo pode chamar `->save()`, `->itens()->delete()`. Nada foi escondido, e há dois arquivos a mais. Se não vai existir uma entidade própria, use o Eloquent direto. É o que ele faz bem.

## O que fica

- [ ] Nenhum `Model` aparece fora de `Infra`.
- [ ] O modelo e a entidade têm nomes diferentes.
- [ ] Há um teste de ida e volta contra o banco.
- [ ] As telas de lista não passam por entidades.

> [!nao] Dá para a entidade embrulhar o modelo?
>
> Dá: `Pedido` recebe a `LinhaDePedido` por dentro e só expõe as ações. Poupa a cópia, e em troca o domínio volta a precisar do Laravel para existir. É um meio-termo, e há times contentes com ele.

> [!atencao] Lembre assim
>
> Motor atrás do capô. No rolimã, dispense o capô.
