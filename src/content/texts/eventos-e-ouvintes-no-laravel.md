> [!definicao]
>
> Um **evento** é um objeto que conta que algo aconteceu: `PedidoPago`. Um **ouvinte** é uma classe que faz alguma coisa quando ouve esse fato. Quem anuncia não sabe quem ouve.

> [!analogia] O apito do trem
>
> O maquinista apita ao chegar. O carregador vai buscar as malas, o taxista liga o motor, a senhora do café põe a água no fogo. O maquinista **não conhece** nenhum deles. Se amanhã abrir uma banca de jornal, ela também vai ouvir, e ninguém ensina nada ao maquinista. Mas quem **freia** o trem é ele: isso não se deixa para quem ouvir o apito.

```animacao
apito-do-trem-php
```

## O fato

```php app/Events/PedidoPago.php
<?php

namespace App\Events;

use App\Models\Pedido;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

final class PedidoPago
{
    use Dispatchable, SerializesModels;

    public function __construct(public readonly Pedido $pedido) {}
}
```

O nome está no **passado**. `PagarPedido` é uma ordem, e uma ordem tem um dono. `PedidoPago` já aconteceu, e ninguém pode desfazer.

## Quem ouve

```php app/Listeners/DarPontos.php
<?php

namespace App\Listeners;

use App\Events\PedidoPago;

final class DarPontos
{
    public function handle(PedidoPago $evento): void
    {
        echo '  pontos: ', intdiv($evento->pedido->total_centavos, 1000), "\n";
    }
}
```

```php app/Listeners/EnviarRecibo.php
<?php

namespace App\Listeners;

use App\Events\PedidoPago;
use Illuminate\Contracts\Queue\ShouldQueue;

final class EnviarRecibo implements ShouldQueue
{
    public bool $afterCommit = true;

    public int $tries = 5;

    public function handle(PedidoPago $evento): void
    {
        echo "  recibo do pedido {$evento->pedido->id}\n";
    }
}
```

Você não registra nada. O Laravel olha a pasta `app/Listeners` e liga pelo **tipo** do parâmetro do `handle`.

```php prova.php
<?php

use App\Events\PedidoPago;
use App\Models\Pedido;
use Illuminate\Support\Facades\Queue;

$pedido = Pedido::factory()->create(['total_centavos' => 6600]);

echo "anunciando:\n";
PedidoPago::dispatch($pedido);
echo 'na fila: ', Queue::size(), "\n";
```

```bash saída
anunciando:
  pontos: 6
na fila: 1

$ php artisan event:list
  App\Events\PedidoPago ......................................................  
  ⇂ App\Listeners\EnviarRecibo@handle (ShouldQueue)  
  ⇂ App\Listeners\DarPontos@handle  

$ php artisan queue:work --once
  recibo do pedido 1
```

Os pontos foram dados na hora. O recibo, que implementa `ShouldQueue`, foi para a fila.

## O que melhora

Antes, a classe que recebia o pagamento conhecia tudo:

```php
$pedido->marcarComoPago();
$this->pontos->dar($pedido);
$this->recibo->enviar($pedido);
$this->painel->atualizar($pedido);
$this->brinde->separar($pedido);      // e a cada mês, mais uma linha
```

Agora ela marca como pago e anuncia. O brinde do Dia das Mães é um arquivo novo em `app/Listeners`. Acabou a campanha? Apague o arquivo.

## O que piora

Quem lê o código não vê mais, em um lugar, tudo que acontece. `event:list` ajuda. E não encadeie: um evento que dispara um ouvinte, que dispara outro evento, que… ninguém acompanha.

## O essencial fica fora

| Faz parte da venda | Reação à venda |
| --- | --- |
| Baixar o estoque | Dar pontos |
| Gravar o pagamento | Mandar o recibo |
| Reservar a entrega | Atualizar o painel |

A pergunta: “se isto falhar, a venda **vale**?”. Se a resposta for não, chame diretamente, na mesma transação. Se for sim, é ouvinte, e de preferência na fila.

Um ouvinte sem fila que lança uma exceção **derruba** quem anunciou. A Marta não consegue comprar porque o sistema de pontos caiu.

## Evento e transação

`$afterCommit = true` faz o ouvinte da fila esperar a [transação](/conceitos/transacoes-no-laravel) terminar. Para o evento inteiro esperar, a classe dele implementa `ShouldDispatchAfterCommit`.

## Evento ou observador?

O [observador](/conceitos/observadores-e-eventos-de-modelo) ouve o **banco**: “a linha mudou”. O evento conta o **negócio**: “o pedido foi pago”. Uma linha muda por vinte motivos. Um pagamento é um só.

## No teste

```php
Event::fake([PedidoPago::class]);
// ... paga o pedido ...
Event::assertDispatched(PedidoPago::class);
```

E cada ouvinte se testa sozinho, chamando `handle` com um evento feito à mão.

## O que fica

- [ ] O nome do evento está no passado.
- [ ] A venda vale mesmo que todos os ouvintes falhem.
- [ ] Os que falam com fora estão na fila.
- [ ] Nenhum ouvinte dispara outro evento sem um bom motivo.

> [!nao] O ouvinte rodou duas vezes
>
> Você provavelmente o registrou à mão **e** o Laravel o descobriu sozinho. Escolha um. `event:list` mostra a repetição.

> [!atencao] Lembre assim
>
> O maquinista apita e não sabe quem ouve. Mas o freio é com ele.
