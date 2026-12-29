> [!definicao]
>
> No **carregamento preguiçoso**, a relação só é buscada quando você a usa. Dentro de um laço, isso vira uma consulta por volta: o problema **N+1**. No **antecipado**, você avisa antes, e tudo vem de uma vez.

> [!analogia] A carona para a festa
>
> Dora vai buscar os convidados. Pode ir e voltar **uma vez por pessoa**, quarenta viagens. Ou perguntar antes quem precisa de carona, alugar **uma van** e trazer todos. O tempo dentro do carro é parecido. O que mata são as idas e voltas.

```animacao
carona-para-a-festa-php
```

## As quarenta viagens

```php preguicoso.php
<?php

use App\Models\Pedido;

Pedido::factory()->count(3)->create();
echo "--- a tela\n";

foreach (Pedido::all() as $pedido) {
    echo $pedido->cliente->nome === '' ? '' : "um pedido na tela\n";
}
```

Rodando com `php preguicoso.php`:

```text saída
  SQL: select * from "pedidos"
  SQL: select * from "clientes" where "clientes"."id" = 1 limit 1
um pedido na tela
  SQL: select * from "clientes" where "clientes"."id" = 2 limit 1
um pedido na tela
  SQL: select * from "clientes" where "clientes"."id" = 3 limit 1
um pedido na tela
```

Uma consulta para os pedidos e **mais uma para cada** cliente. Com três pedidos, quatro. Com cem, cento e uma. Em casa, com poucos dados, ninguém percebe.

## A van

```php antecipado.php
<?php

use App\Models\Pedido;

foreach (Pedido::with('cliente')->get() as $pedido) {
    $pedido->cliente->nome;
}
```

Rodando com `php antecipado.php`:

```text saída
  SQL: select * from "pedidos"
  SQL: select * from "clientes" where "clientes"."id" in (1, 2, 3)
```

Duas. Com cem pedidos, continuam duas.

Para ir mais fundo, use o ponto: `Pedido::with(['cliente', 'itens.flor'])` são quatro consultas, sejam quantos forem os pedidos.

## Só o necessário

```php
Pedido::with('cliente:id,nome')->get();          // só duas colunas (o id é obrigatório)

Pedido::with(['itens' => fn ($q) => $q->where('quantidade', '>', 10)])->get();

Pedido::withCount('itens')->withSum('itens', 'quantidade')->get();
```

O último não traz item nenhum. Ele pede ao banco a contagem, e ela aparece como `$pedido->itens_count`. Contar com `$pedido->itens->count()` traz todos só para contar.

Já tem os pedidos na mão? `$pedidos->load('cliente')`.

## Proibir em casa

O melhor jeito de não ter N+1 é o sistema **reclamar**:

```php app/Providers/AppServiceProvider.php
<?php

namespace App\Providers;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function boot(): void
    {
        Model::preventLazyLoading(!$this->app->isProduction());
    }
}
```

```php proibido.php
<?php

use App\Models\Pedido;

try {
    Pedido::all()->first()->cliente;
} catch (Throwable $e) {
    echo class_basename($e), "\n", $e->getMessage(), "\n";
}
```

Rodando com `php proibido.php`:

```text saída
LazyLoadingViolationException
Attempted to lazy load [cliente] on model [App\Models\Pedido] but lazy loading is disabled.
```

A mensagem diz o modelo e a relação. Conserte com `with`, e siga. (Quando há **um** registro só, ele não reclama: ali não existe laço.)

## O automático

O Laravel também sabe fazer sozinho. Com esta linha, na primeira vez que o laço pedir uma relação, ele a busca para **todos** os da lista:

```php
Model::automaticallyEagerLoadRelationships();
```

```text saída
  SQL: select * from "pedidos"
  SQL: select * from "clientes" where "clientes"."id" in (1, 2, 3, 4, 5, 6)
um pedido na tela
um pedido na tela
um pedido na tela
um pedido na tela
um pedido na tela
um pedido na tela
```

O mesmo código preguiçoso, sem `with`, com duas consultas. É ótimo em projeto antigo. Em projeto novo, escrever o `with` ainda tem valor: quem lê sabe o que a tela usa.

## O exagero contrário

`with` de tudo, “por garantia”, traz milhares de linhas que ninguém mostra. Cada tela pede o que usa.

Se a tela precisa da **última** compra de cada cliente, não traga todas: há `latestOfMany()`, que cria uma relação com uma só.

## O que fica

- [ ] `preventLazyLoading` está ligado fora da produção.
- [ ] Toda tela com lista tem o seu `with`.
- [ ] Contagem usa `withCount`.
- [ ] Testei com mil registros, e não com cinco.

> [!nao] Como vejo quantas consultas uma página faz?
>
> Em casa, com o Telescope ou a barra de depuração. Em um teste, `DB::enableQueryLog()` e `assertCount(2, DB::getQueryLog())`. Esse teste impede que o problema volte.

> [!atencao] Lembre assim
>
> Pergunte antes quem precisa de carona. Uma van, uma viagem.
