> [!definicao]
>
> O **WebSocket** é o protocolo. O **Socket.IO** é uma biblioteca com protocolo próprio, que usa WebSocket para transportar.

> [!analogia] Farinha ou massa pronta
>
> O WebSocket é a farinha: faz qualquer coisa, e o trabalho é seu. O Socket.IO é a massa pronta: você só escolhe o recheio, mas o formato já vem definido.

## O que cada um entrega

| Recurso | WebSocket puro | Socket.IO |
| --- | --- | --- |
| Reconexão | Você escreve | Pronta |
| Heartbeat | Você escreve | Pronto |
| Confirmação (ack) | Você escreve | Pronta |
| Salas | Você escreve | Prontas |
| Vários servidores | Você escreve | Adapter |
| Rede que bloqueia WebSocket | Não funciona | Começa com HTTP long polling |
| Cliente | Já vem no navegador | Mais uma biblioteca |
| Conversa com qualquer sistema | **Sim** | Só com clientes Socket.IO |

## Quando usar

| Prefira WebSocket puro | Prefira Socket.IO |
| --- | --- |
| Jogo ou trading, cada byte conta | Chat, notificação, painel |
| Dispositivos e clientes de terceiros | Você controla os dois lados |
| Protocolo binário próprio | Precisa entregar logo |

> [!nao] new WebSocket() em um servidor Socket.IO
>
> Não funciona. O Socket.IO espera o protocolo dele. Use sempre o `socket.io-client`.
