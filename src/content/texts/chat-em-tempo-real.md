> [!definicao]
>
> Um **chat** junta quase tudo deste curso: salas, gravação, confirmação, presença e recuperação.

> [!analogia] Os tracinhos do aplicativo
>
> Um traço: **saiu** do seu celular. Dois: **chegou** no dela. Azuis: ela **leu**. Cada um é uma confirmação diferente, de um lugar diferente.

## O caminho de uma mensagem

```animacao
enviada-entregue-lida
```

| Status | Quem confirma | Quando |
| --- | --- | --- |
| Enviando | — | O cliente mostra na hora, com um relógio |
| Enviada | O servidor | Gravou no banco |
| Entregue | O aparelho do outro | Recebeu o evento |
| Lida | A tela do outro | A conversa está aberta e visível |

## As tabelas

```sql
CREATE TABLE mensagens (
  id         bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  cliente_id uuid   NOT NULL UNIQUE, -- criado no aparelho
  conversa_id bigint NOT NULL,
  autor_id   bigint NOT NULL,
  texto      text   NOT NULL,
  criada_em  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ON mensagens (conversa_id, id);

CREATE TABLE participantes (
  conversa_id bigint,
  usuario_id  bigint,
  entregue_ate bigint NOT NULL DEFAULT 0,
  lida_ate     bigint NOT NULL DEFAULT 0,
  PRIMARY KEY (conversa_id, usuario_id)
);
```

"Leu até a 57" é **uma** linha por pessoa. Uma linha por mensagem e por pessoa cresceria sem parar.

## Marcar como lida

```ts
socket.on("conversa:lida", async ({ conversaId, ate }) => {
  await db.query(
    "UPDATE participantes SET lida_ate = GREATEST(lida_ate, $1) WHERE conversa_id = $2 AND usuario_id = $3",
    [ate, conversaId, socket.data.usuarioId],
  );
  socket.to(`conversa:${conversaId}`).emit("conversa:lida", { usuarioId: socket.data.usuarioId, ate });
});
```

`GREATEST` impede que um aviso atrasado **volte** a leitura.

## Detalhes que fazem diferença

- **Digitando:** `volatile`, no máximo a cada 3 segundos, e some sozinho no cliente.
- **Histórico:** por HTTP, em páginas. Socket é para o que é novo.
- **App fechado:** sem conexão, use notificação push.
