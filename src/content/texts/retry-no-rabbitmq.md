> [!definicao]
>
> **Retry com atraso** é devolver a mensagem só depois de um tempo, para dar chance de o problema passar.

> [!analogia] A sala de espera
>
> O cliente chega e o sistema está fora. Em vez de voltar ao guichê a cada segundo, ele senta na **sala de espera** e é chamado daqui a 30 segundos.

## O jeito novo: a própria fila espera

Em filas **quorum** do RabbitMQ 4.3 ou mais novo:

```ts
await canal.assertQueue("estoque", {
  durable: true,
  arguments: {
    "x-queue-type": "quorum",
    "x-delayed-retry-type": "all",
    "x-delayed-retry-min": 1_000,   // 1 s, 2 s, 3 s...
    "x-delayed-retry-max": 60_000,
    "x-delivery-limit": 5,
    "x-dead-letter-exchange": "dlx",
    "x-dead-letter-routing-key": "estoque",
  },
});

canal.reject(msg, true); // devolve; a fila segura pelo tempo certo
```

A espera cresce em linha: mínimo × número de falhas. Com mínimo de 300 ms, medimos entregas em 0, 0,3, 0,9 e 1,8 segundo.

## O jeito clássico: TTL + DLX

Para versões anteriores, crie uma fila **sem consumidor**, em que a mensagem vence e volta:

```animacao
sala-de-espera
```

```ts
await canal.assertExchange("espera", "direct", { durable: true });
await canal.assertExchange("volta", "direct", { durable: true });

await canal.assertQueue("estoque", {
  durable: true,
  arguments: { "x-queue-type": "quorum", "x-dead-letter-exchange": "espera", "x-dead-letter-routing-key": "estoque" },
});
await canal.assertQueue("estoque.retry-30s", {
  durable: true,
  arguments: {
    "x-queue-type": "quorum",
    "x-message-ttl": 30_000,
    "x-dead-letter-exchange": "volta",
    "x-dead-letter-routing-key": "estoque",
  },
});
await canal.bindQueue("estoque.retry-30s", "espera", "estoque");
await canal.bindQueue("estoque", "volta", "estoque");
```

O `nack(msg, false, false)` manda para a espera, e o broker conta em `x-death`:

```ts
const mortes = msg.properties.headers?.["x-death"] ?? [];
const tentativas = mortes.find((m) => m.queue === "estoque")?.count ?? 0;

if (tentativas >= 5) {
  canal.publish("dlx", "estoque", msg.content, { persistent: true, headers: { motivo: erro.message } });
  canal.ack(msg);
} else {
  canal.nack(msg, false, false);
}
```

## Espera progressiva

Crie uma fila por degrau (`retry-10s`, `retry-1m`, `retry-10m`, `retry-1h`) e **publique** na que corresponde à tentativa.

> [!nao] Contar com x-death ao publicar na mão
>
> Se é o **seu código** que publica a cópia, o RabbitMQ 4 não soma mais o contador. No teste, ele ficou parado em 1. Use um cabeçalho próprio, como `x-tentativa`.

> [!atencao] Um prazo por fila
>
> Não misture mensagens com prazos diferentes na mesma fila de espera. Só a **primeira** é avaliada: uma de 1 hora na frente segura todas as de 10 segundos.
