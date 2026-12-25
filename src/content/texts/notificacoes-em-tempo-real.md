> [!definicao]
>
> Uma **notificação** é o servidor avisando uma pessoa de algo que aconteceu, em qualquer tela em que ela esteja.

> [!analogia] O porteiro e a caixa de correio
>
> Se você está em casa, ele **interfona**. Se não está, deixa o bilhete na **caixa**. O interfone é o socket; a caixa é o banco. Quem só interfona perde metade dos recados.

## Gravar e avisar

```ts
async function notificar(usuarioId: string, n: { tipo: string; titulo: string; link: string }) {
  const { rows: [salva] } = await db.query(
    "INSERT INTO notificacoes (usuario_id, tipo, titulo, link) VALUES ($1, $2, $3, $4) RETURNING *",
    [usuarioId, n.tipo, n.titulo, n.link],
  );
  io.to(`user:${usuarioId}`).emit("notificacao:nova", salva);
}
```

Ao abrir o site, o contador vem do banco:

```sql
SELECT count(*) FROM notificacoes WHERE usuario_id = $1 AND lida_em IS NULL;
```

## O que gravar

| Crítica: grave | Passageira: pode perder |
| --- | --- |
| Pagamento recusado | "Fulano entrou na sala" |
| Pedido enviado | "Há uma versão nova do site" |

## Sincronizar as abas

Leu em uma, as outras precisam saber:

```ts
socket.on("notificacao:lida", async (id) => {
  await marcarLida(id, socket.data.usuarioId);
  io.to(`user:${socket.data.usuarioId}`).emit("notificacao:lida", id);
});
```

> [!sim] Aqui, SSE costuma bastar
>
> O servidor fala, e o cliente ouve. "Marcar como lida" é um `POST` comum.

> [!atencao] Vinte curtidas não são vinte avisos
>
> Espere um pouco e mande "Ana e mais 19 pessoas curtiram". Um [job com deduplicação](/conceitos/jobs-sem-duplicidade) faz isso bem.
