> [!definicao]
>
> Há **duas** duplicidades: o mesmo job **entrar** duas vezes, e o mesmo job **executar** duas vezes. Cada uma tem o seu remédio.

> [!analogia] Ingresso e catraca
>
> Vender um ingresso por CPF evita a compra repetida. Mas quem impede alguém de **entrar duas vezes** é a catraca, que confere o número na hora.

## 1. Não entrar duas vezes

```ts
// enquanto este job existir no Redis, o mesmo id é ignorado
await emails.add("boas-vindas", dados, { jobId: `boas-vindas-${usuarioId}` });

// ou: por 1 minuto, pedidos iguais viram um só
await fila.add("sincronizar", dados, { deduplication: { id: `loja-${lojaId}`, ttl: 60_000 } });
```

> [!atencao] Use hífen, não dois-pontos
>
> Uma chave como `email:send:42` é recusada: "Custom Id cannot contain :".

> [!atencao] O jobId dura enquanto o job durar
>
> Se `removeOnComplete` apagou o job, o mesmo id **entra de novo**.

## 2. Não fazer duas vezes

Registre a execução na **mesma transação** do efeito:

```ts
new Worker("creditos", async (job) => {
  await db.transaction(async (tx) => {
    const novo = await tx.query(
      "INSERT INTO jobs_feitos (chave) VALUES ($1) ON CONFLICT DO NOTHING RETURNING chave",
      [`credito-${job.data.pedidoId}`],
    );
    if (novo.rowCount === 0) return; // já foi feito

    await tx.query("UPDATE contas SET saldo = saldo + $1 WHERE id = $2", [job.data.valor, job.data.contaId]);
  });
}, { connection });
```

Se o efeito é **fora** do banco, como uma cobrança, passe a chave ao provedor: ele descarta a repetição.

> [!nao] Fazer o efeito antes de registrar
>
> Se cair entre os dois, a próxima execução não sabe que já aconteceu.

## 3. Não perder na entrada

Salvar no banco e depois chamar `add` são dois sistemas. Para não perder o job no meio, use o [outbox](/conceitos/outbox-e-inbox).
