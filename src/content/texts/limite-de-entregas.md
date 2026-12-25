> [!definicao]
>
> Uma mensagem **venenosa** falha sempre. O **limite de entregas** impede que ela fique girando para sempre.

> [!analogia] Três tentativas e vai para o balcão
>
> O entregador tenta três vezes. Depois, o pacote fica no **balcão**, e o cliente é chamado. Ninguém passa a vida tocando a mesma campainha.

## Configurar

```ts
await canal.assertQueue("estoque", {
  durable: true,
  arguments: {
    "x-queue-type": "quorum",
    "x-delivery-limit": 5,
    "x-dead-letter-exchange": "dlx",
    "x-dead-letter-routing-key": "estoque",
  },
});
```

> [!atencao] O padrão é 20, e sem DLQ a mensagem é apagada
>
> Desde o RabbitMQ 4.0, toda fila quorum tem esse limite. Configure uma DLQ em **todas**.

## nack ou reject? Agora faz diferença

Testamos no RabbitMQ 4.3, com limite 3 e devolução imediata:

| Resposta | Entregas | Fim |
| --- | --- | --- |
| `reject(msg, true)` | 4 | Foi para a DLQ |
| `nack(msg, false, true)` | Mais de 60, até pararmos | **Laço infinito** |

O `reject` quer dizer "falhei". O `nack` passou a significar "devolvo, não foi culpa da mensagem". Antes da 4.3, os dois contavam.

> [!nao] Atualizou o broker, e o limite parou de valer
>
> Se o seu código usa `nack` com devolução, troque por `reject`.

## A quarentena, na prática

```fluxo
Chegou na DLQ: alerta
Alguém lê o motivo
Corrige o dado ou o código
Reenvia uma, e confere
Reenvia o resto, aos poucos
```

Para devolver em massa, o plugin Shovel move mensagens de uma fila para outra:

```bash
rabbitmq-plugins enable rabbitmq_shovel rabbitmq_shovel_management
```
