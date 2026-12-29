> [!definicao]
>
> Em uma página comum, só o navegador começa a conversa. Um **WebSocket** é uma conexão que fica aberta, e o servidor pode falar quando quiser. O **Reverb** é o servidor de WebSocket do Laravel.

> [!analogia] O rádio do táxi
>
> Ligar para a central a cada minuto, “tem corrida? tem corrida?”, gasta telefone e paciência. No **rádio**, o motorista só deixa ligado. Quando há corrida, a central fala, e todos no canal ouvem. O canal da polícia é outro, e para entrar nele alguém confere quem você é.

```animacao
radio-do-taxi-php
```

## Ligar

```bash
php artisan install:broadcasting --reverb
php artisan reverb:start
```

O segundo comando é um processo que fica no ar, como o da fila.

## O que anunciar

```php app/Events/EstoqueMudou.php
<?php

namespace App\Events;

use App\Models\Flor;
use Illuminate\Broadcasting\Channel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Contracts\Events\ShouldDispatchAfterCommit;
use Illuminate\Foundation\Events\Dispatchable;

final class EstoqueMudou implements ShouldBroadcast, ShouldDispatchAfterCommit
{
    use Dispatchable;

    public function __construct(private readonly Flor $flor) {}

    public function broadcastOn(): Channel
    {
        return new Channel('vitrine');
    }

    public function broadcastAs(): string
    {
        return 'estoque.mudou';
    }

    /** @return array<string, int> */
    public function broadcastWith(): array
    {
        return ['flor' => $this->flor->id, 'estoque' => $this->flor->estoque];
    }
}
```

É um [evento](/conceitos/eventos-e-ouvintes-no-laravel) comum com um contrato a mais. O envio passa pela **fila**: sem `queue:work` no ar, nada chega.

Um cliente ligado no canal, enquanto alguém vende uma rosa em outra janela:

```text saída
HTTP/1.1 101 Switching Protocols
pusher:connection_established
pusher_internal:subscription_succeeded em vitrine
estoque.mudou {"flor":1,"estoque":7}
```

Ninguém perguntou nada. O número chegou.

## No navegador

```js
import Echo from 'laravel-echo'

window.Echo.channel('vitrine')
  .listen('.estoque.mudou', (e) => {
    document.querySelector(`#flor-${e.flor}`).textContent = e.estoque
  })
```

O ponto antes do nome é necessário quando você usa `broadcastAs`. Esquecê-lo é o motivo mais comum de “não acontece nada”.

## Quem pode ouvir

| Canal | Quem entra |
| --- | --- |
| `Channel` | Qualquer pessoa |
| `PrivateChannel` | Quem o servidor autorizar |
| `PresenceChannel` | Idem, e todos sabem quem está lá |

O pedido da Marta vai em um canal privado. A regra fica em `routes/channels.php`:

```php
Broadcast::channel('pedidos.{pedido}', fn (User $user, Pedido $pedido): bool => $user->can('view', $pedido));
```

:::perigo
Canal público é público **mesmo**. Qualquer um com a chave, que está no JavaScript da página, pode ouvir. Nome, endereço e total de pedido nunca vão por ele.
:::

## Avise, não entregue

Mande pouco: “o pedido 42 mudou”. Quem ouve busca o resto pela rota normal, com as permissões de sempre. O aviso pode se perder ou chegar fora de ordem, e a rota sempre diz a verdade.

Pela mesma razão, a tela precisa funcionar sem ele: a conexão cai no metrô, e ao voltar é preciso buscar o estado atual.

## Na produção

- Um processo vivo, com Supervisor ou systemd.
- Na frente, Nginx com TLS e os cabeçalhos `Upgrade` e `Connection`.
- Cada conexão aberta ocupa um arquivo do sistema. O limite padrão, 1.024, acaba rápido.
- Mais de um servidor de Reverb? `REVERB_SCALING_ENABLED=true`, com Redis.
- Ao publicar, `reverb:restart`.

Não quer cuidar disso? O Pusher e o Ably são serviços pagos com o mesmo protocolo. Troca-se só a configuração.

## Será que precisa?

Um relatório que muda de hora em hora não precisa. Perguntar a cada trinta segundos, com `wire:poll.30s`, é uma linha e não tem processo para vigiar. Tempo real vale para conversa, painel de cozinha, posição no mapa.

## O que fica

- [ ] Dados de pessoas só em canal privado.
- [ ] O aviso é pequeno.
- [ ] A tela se recupera quando a conexão volta.
- [ ] Pensei em `poll` antes.

> [!nao] Funciona em casa e não na produção
>
> Confira na ordem: a fila está rodando? O Nginx repassa o `Upgrade`? A página em HTTPS tenta `wss://`? A porta está aberta?

> [!atencao] Lembre assim
>
> Deixe o rádio ligado. A central fala quando há o que dizer.
