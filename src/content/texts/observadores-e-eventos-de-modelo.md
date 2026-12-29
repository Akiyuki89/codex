> [!definicao]
>
> O Eloquent avisa em cada momento da vida de um registro: vai ser criado, foi criado, mudou, foi apagado. Um **observador** é uma classe que escuta esses avisos.

> [!analogia] O sininho e o barbante
>
> A porta da loja tem um sininho. Entrou alguém, ele toca. O Nino não precisa vigiar. Ótimo. Um dia, o neto pendura no mesmo barbante uma luz, um rádio e o alarme do forno. Agora, quando o carteiro entra, o forno apita, e ninguém sabe por quê. O barbante **não se vê** da rua.

```animacao
campainha-da-porta-php
```

## Um bom uso

Guardar a história dos preços, seja qual for a tela que mudou:

```bash
php artisan make:observer FlorObserver --model=Flor
```

```php app/Observers/FlorObserver.php
<?php

namespace App\Observers;

use App\Models\Flor;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;

class FlorObserver
{
    public function saving(Flor $flor): void
    {
        $flor->nome = mb_strtolower(trim($flor->nome));
    }

    public function updated(Flor $flor): void
    {
        if ($flor->wasChanged('centavos')) {
            Log::info('preço mudou', [
                'flor' => $flor->nome,
                'de' => $flor->getPrevious()['centavos'],
                'para' => $flor->centavos,
            ]);
        }
    }

    public function saved(Flor $flor): void
    {
        Cache::forget('vitrine');
    }
}
```

```php app/Models/Flor.php
<?php

namespace App\Models;

use App\Observers\FlorObserver;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\ObservedBy;
use Illuminate\Database\Eloquent\Attributes\Table;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

#[Table('flores')]
#[Fillable(['nome', 'centavos', 'estoque'])]
#[ObservedBy(FlorObserver::class)]
class Flor extends Model
{
    use HasFactory;
}
```

O `#[ObservedBy]` no modelo é importante. Quem abre a classe **vê** o barbante.

```php prova.php
<?php

use App\Models\Flor;

$rosa = Flor::create(['nome' => '  Rosa ', 'centavos' => 550]);
echo "[{$rosa->nome}]\n";

$rosa->update(['centavos' => 600]);
$rosa->update(['estoque' => 10]);          // o preço não mudou

Flor::query()->update(['centavos' => 1]);  // em massa
```

Rodando com `php prova.php`:

```text saída
[rosa]
— no registro:
INFO: preço mudou {"flor":"rosa","de":550,"para":600} 
```

## Os momentos

**Ao criar e ao mudar**

```fluxo
saving | Antes de gravar, nos dois casos
creating ou updating | Antes. Se devolver false, cancela
Banco | A linha é gravada
created ou updated | Depois
saved | Depois, nos dois casos
```

Há também `deleting`, `deleted`, `restored` e `retrieved`. O último roda a cada linha **lida**. Evite.

## A armadilha silenciosa

A última linha da prova pôs todas as flores a um centavo, e o registro **não mostrou nada**. `update()` em uma consulta vai direto ao banco, sem criar objetos. O mesmo vale para `upsert`, `insert`, `increment` em consulta e qualquer SQL.

Se a história dos preços é **obrigatória** por lei ou contrato, observador não serve. Use um gatilho no próprio banco, ou um único caminho de gravação, que grava a história junto.

## O que não pôr aqui

```php
class PedidoObserver
{
    public function created(Pedido $pedido): void
    {
        $this->cartao->cobrar($pedido);
        $this->estoque->baixar($pedido);
        Mail::to($pedido->cliente)->send(new Confirmacao($pedido));
    }
}
```

Agora, **qualquer** `Pedido::create` cobra um cartão: o do seeder, o do teste, o da importação dos pedidos antigos. Quem escreve `create` não imagina isso.

Uma ação importante tem nome e é chamada pelo nome: `FazerPedido`. Quem lê o controlador vê o que vai acontecer.

| Aqui | Em uma classe com nome |
| --- | --- |
| Arrumar o próprio registro | Cobrar |
| Limpar o cache dele | Baixar estoque |
| Anotar a mudança | Avisar pessoas |

## Desligar

`Flor::withoutEvents(fn () => …)` ou `$flor->saveQuietly()`. Útil em importações. Se você precisa disso toda hora, o observador está fazendo coisas demais.

## Dentro de uma transação

O `created` roda **antes** da confirmação. Se ele avisa alguém de fora, faça a classe implementar `ShouldHandleEventsAfterCommit`.

## O que fica

- [ ] O modelo mostra o seu observador com `#[ObservedBy]`.
- [ ] Ele só mexe no próprio registro.
- [ ] Sei que mudança em massa não dispara.
- [ ] Nada que custe dinheiro começa em um observador.

> [!nao] Para identificadores
>
> Um UUID no lugar do número não precisa de observador. O modelo com `use HasUuids;` já cuida disso.

> [!atencao] Lembre assim
>
> Sininho, sim. O alarme do forno no mesmo barbante, não.
