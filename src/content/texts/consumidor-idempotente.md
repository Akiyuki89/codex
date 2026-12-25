> [!definicao]
>
> Um consumidor **idempotente** processa a mesma mensagem duas vezes e o resultado é o de uma. O jeito mais comum é uma tabela com os ids já vistos.

> [!analogia] A lista da portaria
>
> O porteiro risca o nome de quem entrou. Se a mesma pessoa aparece de novo, ele vê o risco e não conta outra vez.

## Os dois na mesma transação

```animacao
id-e-efeito-juntos
```

```sql
CREATE TABLE mensagens_processadas (
  consumidor   text        NOT NULL,
  mensagem_id  uuid        NOT NULL,
  recebida_em  timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (consumidor, mensagem_id)
);
```

```ts
async function aoReceber(msg: ConsumeMessage) {
  const evento = JSON.parse(msg.content.toString());

  await db.transaction(async (tx) => {
    const nova = await tx.query(
      `INSERT INTO mensagens_processadas (consumidor, mensagem_id)
       VALUES ('estoque', $1) ON CONFLICT DO NOTHING RETURNING mensagem_id`,
      [msg.properties.messageId],
    );
    if (nova.rowCount === 0) return; // repetida

    await tx.query("UPDATE produtos SET reservado = reservado + $1 WHERE id = $2", [evento.quantidade, evento.produtoId]);
  });

  canal.ack(msg); // depois do commit
}
```

| Se cair... | O que acontece |
| --- | --- |
| Antes do commit | Nada foi gravado; a mensagem volta e é processada |
| Entre o commit e o ack | A mensagem volta, o id já existe, e ela é ignorada |

Na transação está o segredo: ou entram **o id e o efeito**, ou nenhum.

## Inbox: guardar tudo

O **inbox** vai além: salva a mensagem inteira, confirma logo, e outro processo trabalha a partir da tabela. Vale quando o efeito é crítico e você precisa **rastrear** ou refazer.

> [!nao] Consultar antes e gravar depois
>
> "Já existe? Não? Então processa" falha quando duas cópias chegam juntas. Deixe a **chave única** decidir.

> [!atencao] Limpe os ids antigos
>
> Apague os que passaram do prazo em que uma repetição é possível, como 30 dias.
