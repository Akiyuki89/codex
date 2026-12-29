> [!definicao]
>
> O banco só guarda textos, números e datas. Os **casts** convertem cada coluna para um tipo do PHP. Os **acessores** criam campos que são contas. Os **escopos** dão nome a pedaços de consulta.

> [!analogia] A loja de tintas
>
> O balconista tem três ajudas. O **catálogo de nomes**: ninguém diz “18 de azul, 4 de branco”, diz “azul-praia”. O **rótulo traduzido**: o código na lata vira um nome que se lê. E a **etiqueta calculada**: “cobre 40 m²” não está escrito na lata, sai da conta do tamanho.

```animacao
loja-de-tintas-php
```

```php app/Loja/Status.php
<?php

namespace App\Loja;

enum Status: string
{
    case Aberto = 'aberto';
    case Pago = 'pago';
    case Entregue = 'entregue';
}
```

```php app/Models/Pedido.php
<?php

namespace App\Models;

use App\Loja\Status;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['cliente_id', 'status', 'total_centavos', 'entrega_em'])]
class Pedido extends Model
{
    use HasFactory;

    protected function casts(): array
    {
        return [
            'status' => Status::class,
            'entrega_em' => 'immutable_date',
        ];
    }

    protected function total(): Attribute
    {
        return Attribute::get(fn (): string => 'R$ ' . number_format($this->total_centavos / 100, 2, ',', '.'));
    }

    #[Scope]
    protected function paraEntregar(Builder $consulta, string $dia): void
    {
        $consulta->where('status', Status::Pago)->whereDate('entrega_em', $dia);
    }

    public function cliente(): BelongsTo
    {
        return $this->belongsTo(Cliente::class);
    }
}
```

```php prova.php
<?php

use App\Loja\Status;
use App\Models\Pedido;

Pedido::factory()->create(['status' => Status::Pago, 'total_centavos' => 123450, 'entrega_em' => '2027-05-09']);
Pedido::factory()->create(['entrega_em' => '2027-05-09']);

$pedido = Pedido::paraEntregar('2027-05-09')->sole();

echo $pedido->status === Status::Pago ? "é um enum\n" : "é texto\n";
echo $pedido->entrega_em->addDay()->format('d/m'), "\n";
echo $pedido->total, "\n";
```

Rodando com `php prova.php`:

```text saída
  SQL: select * from "pedidos" where "status" = 'pago' and date("entrega_em") = '2027-05-09' limit 2
é um enum
10/05
R$ 1.234,50
```

## Casts

Sem ele, `status` é um texto, e `'pagoo'` passa sem ninguém notar. Com ele, um valor fora do enum dá erro na hora.

| Cast | Vira |
| --- | --- |
| `Status::class` | O seu enum |
| `immutable_datetime` | Uma data que não muda sem querer |
| `boolean`, `integer` | O tipo certo |
| `array`, `AsCollection::class` | Uma coluna JSON |
| `encrypted` | Criptografado no banco, legível no código |
| `hashed` | Hash de senha, ao gravar |

Dinheiro pode ter um cast **seu**, que entrega um objeto [Dinheiro](/conceitos/objetos-de-valor-em-php). `php artisan make:cast` cria a classe, com um método para ler e outro para gravar.

## Acessores

`$pedido->total` não existe no banco. É calculado quando você pede. Para arrumar um valor **ao gravar**, o mesmo `Attribute` aceita os dois lados:

```php
protected function email(): Attribute
{
    return Attribute::make(set: fn (string $v): string => mb_strtolower(trim($v)));
}
```

Um acessor nunca deve ir ao banco. Ele parece uma propriedade, e ninguém espera uma consulta ali. Em uma lista, viraria um N+1 escondido.

## Escopos

`paraEntregar('2027-05-09')` se lê como o Nino fala. A regra fica em **um** lugar: se “para entregar” passar a excluir os cancelados, você muda aqui. Dá para encadear com qualquer outra coisa da consulta.

Em código mais antigo, em vez do `#[Scope]`, o método se chama `scopeParaEntregar`. Funciona igual.

## O escopo global

Ele vale para **toda** consulta do modelo, sem ser chamado:

```php
#[ScopedBy(SoDaMinhaLoja::class)]
class Pedido extends Model {}
```

É útil quando várias lojas dividem o mesmo banco, porque ninguém esquece o filtro. E é perigoso pelo mesmo motivo: ninguém o **vê**. Uma consulta devolve menos do que devia, e você perde a tarde. Tenha poucos e escreva no topo da classe.

## O que fica

- [ ] Todo `status` tem um enum e um cast.
- [ ] Datas são imutáveis.
- [ ] O filtro que apareceu três vezes virou escopo.
- [ ] Nenhum acessor consulta o banco.

> [!nao] O cast converte o que já está gravado?
>
> Não. Ele traduz na leitura e na escrita. Se havia `'PAGO'` em maiúsculas, a leitura falha. Arrume os dados antigos com uma migração.

> [!atencao] Lembre assim
>
> Azul-praia, e não “18 de azul e 4 de branco”.
