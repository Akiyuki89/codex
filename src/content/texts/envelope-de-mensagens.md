> [!definicao]
>
> O **envelope** são os dados **sobre** a mensagem, iguais em todo o sistema. O **payload** é o conteúdo.

> [!analogia] O envelope e a carta
>
> O carteiro lê remetente, data e código de rastreio **sem abrir** a carta. Se cada empresa escrevesse isso em um lugar diferente, ninguém rastrearia nada.

## Um padrão

```json
{
  "id": "0b8f6c2e-3f0f-4c39-9f43-2a6b8f0c7d11",
  "tipo": "pedido.criado",
  "versao": 1,
  "ocorridoEm": "2026-05-04T12:00:00Z",
  "correlationId": "req-7f3a",
  "tenantId": "loja-9",
  "dados": { "pedidoId": "p_7", "totalCentavos": 15990 }
}
```

O AMQP já tem lugar para vários desses campos. Preencha também, porque aparecem no painel:

```ts
canal.publish("pedidos.eventos", evento.tipo, Buffer.from(JSON.stringify(evento)), {
  persistent: true,
  contentType: "application/json",
  messageId: evento.id,
  type: evento.tipo,
  timestamp: Math.floor(Date.now() / 1000), // em segundos
  correlationId: evento.correlationId,
  headers: { tenantId: evento.tenantId },
});
```

| Campo | Responde |
| --- | --- |
| `messageId` | Já processei **esta**? |
| `correlationId` | A qual **operação** ela pertence? |
| `timestamp` | Quando **aconteceu**? |

## Quanto colocar nos dados

| Pouco: só o id | Demais: o objeto inteiro |
| --- | --- |
| Todos precisam consultar quem enviou | Vaza dado pessoal e prende o formato |

Fique no meio: o que a maioria dos consumidores usa.

> [!nao] Um PDF dentro da mensagem
>
> A mensagem é copiada para cada fila e cada réplica. Salve no storage e mande o **endereço**.
