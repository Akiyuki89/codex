> [!definicao]
>
> O **tipo** define como a fila guarda e protege as mensagens. Escolhe-se na criação, e não muda depois.

> [!analogia] Três jeitos de guardar um recado
>
> **Quorum**: três pessoas anotam, e só vale quando a maioria confirma. **Classic**: uma pessoa anota no bloquinho dela. **Stream**: escreve-se no **livro de atas**, e qualquer um pode reler desde a primeira página.

## Lado a lado

| | Quorum | Classic | Stream |
| --- | --- | --- | --- |
| Cópias em outros servidores | **Sim** | Não | Sim |
| Apaga depois do ack | Sim | Sim | **Não**: por idade ou tamanho |
| Ler de novo | Não | Não | **Sim** |
| Temporária ou exclusiva | Não | **Sim** | Não |
| Limite de entregas e retry com atraso | **Sim** | Não | Não |
| Use para | Pedidos, pagamentos | Respostas de RPC, dados descartáveis | Auditoria, muitos leitores |

```ts
await canal.assertQueue("pedidos", { durable: true, arguments: { "x-queue-type": "quorum" } });

await canal.assertQueue("historico", {
  durable: true,
  arguments: { "x-queue-type": "stream", "x-max-age": "7D" },
});
```

## Ler uma stream

```ts
await canal.prefetch(100); // obrigatório em streams
await canal.consume("historico", (msg) => { if (msg) canal.ack(msg); }, {
  arguments: { "x-stream-offset": "first" }, // ou "last", "next", uma data
});
```

Dois leitores ligados à mesma stream leram **as cinco** mensagens cada um. Em uma fila comum, teriam dividido.

> [!atencao] Tutorial antigo falando em ha-mode
>
> As filas espelhadas (*mirrored queues*) **não existem mais** desde o RabbitMQ 4.0. Para cópias, use quorum.
