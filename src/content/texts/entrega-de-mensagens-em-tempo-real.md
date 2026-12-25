> [!definicao]
>
> WebSocket e Socket.IO entregam **no máximo uma vez**: se a pessoa não está conectada naquele instante, a mensagem se perde.

> [!analogia] O recado gritado no corredor
>
> Quem estava na sala ouviu. Quem foi ao banheiro, não. Para algo importante, escreva no **mural** e grite "tem aviso novo no mural!".

## Gravar, depois avisar

```animacao
primeiro-o-banco
```

```ts
socket.on("mensagem:enviar", async (dados, responder) => {
  const { rows: [m] } = await db.query(
    `INSERT INTO mensagens (cliente_id, sala_id, autor_id, texto) VALUES ($1, $2, $3, $4)
     ON CONFLICT (cliente_id) DO UPDATE SET cliente_id = excluded.cliente_id
     RETURNING id, texto`,
    [dados.clienteId, dados.salaId, socket.data.usuarioId, dados.texto],
  );
  io.to(`sala:${dados.salaId}`).emit("mensagem:nova", m); // só um aviso
  responder({ ok: true, id: m.id });
});
```

O `id` que o banco gera, sempre crescente, é a **ordem oficial** da conversa.

## Quem estava fora

```ts
socket.on("connect", async () => {
  const faltantes = await buscar(`/salas/s1/mensagens?depois=${ultimoId}`);
  faltantes.forEach(mostrarSeNova);
});
```

`mostrarSeNova` ignora o id que já está na tela. Aviso e busca podem trazer a **mesma** mensagem.

## O que merece esse cuidado

| Importa: grave | Pode perder |
| --- | --- |
| Mensagem de chat | "Está digitando" |
| Pedido enviado | Posição do cursor |
| Pagamento aprovado | Contador de espectadores |

> [!atencao] Números com buracos
>
> Um cliente que recebe o id 57 depois do 54 não sabe se perdeu algo, porque os ids do banco pulam. Se precisar detectar, use uma **sequência por sala**.
