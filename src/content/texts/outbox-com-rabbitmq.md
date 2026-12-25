> [!definicao]
>
> O **outbox** é uma tabela onde o evento é gravado **na mesma transação** do dado. Um processo separado, o **relay**, publica depois.

> [!analogia] O recado preso no pedido
>
> Em vez de salvar o pedido e **depois** lembrar de avisar o estoque, você grampeia o aviso no próprio pedido. Ou os dois existem, ou nenhum. O mensageiro passa recolhendo os avisos.

## O problema

```ts
await db.query("INSERT INTO pedidos ...");
canal.publish("pedidos.eventos", "pedido.criado", corpo); // e se cair aqui?
```

O pedido existe, e ninguém ficou sabendo. Na ordem inversa, nasce um **evento fantasma**: todos reagem a um pedido que não existe.

## A solução

```ts
await db.transaction(async (tx) => {
  await tx.query("INSERT INTO pedidos (id, total) VALUES ($1, $2)", [pedido.id, pedido.total]);
  await tx.query("INSERT INTO outbox (id, tipo, corpo) VALUES ($1, 'pedido.criado', $2)", [randomUUID(), pedido]);
});
```

## O relay

```ts
async function publicarPendentes() {
  await db.transaction(async (tx) => {
    const { rows } = await tx.query(
      `SELECT id, tipo, corpo FROM outbox
       WHERE enviado_em IS NULL ORDER BY criado_em LIMIT 100
       FOR UPDATE SKIP LOCKED`,
    );
    for (const e of rows) {
      canal.publish("pedidos.eventos", e.tipo, Buffer.from(JSON.stringify(e.corpo)), { persistent: true, messageId: e.id });
    }
    await canal.waitForConfirms(); // recusou? a transação volta atrás
    await tx.query("UPDATE outbox SET enviado_em = now() WHERE id = ANY($1)", [rows.map((e) => e.id)]);
  });
}
```

`SKIP LOCKED` deixa vários relays trabalharem juntos sem pegar as mesmas linhas.

## De ponta a ponta

```fluxo
Pedido + outbox no mesmo commit
O relay publica com confirms
A exchange distribui
O consumidor grava o id e o efeito
Ack
```

> [!atencao] O relay também repete
>
> Se ele cair entre publicar e marcar, a linha sai **de novo**, com o mesmo `messageId`. O [consumidor idempotente](/conceitos/consumidor-idempotente) fecha o círculo.
