> [!definicao]
>
> Uma **sala** (room) é um grupo de conexões com um nome. Ela existe só no servidor, e o cliente não sabe em quais está.

> [!analogia] Os grupos da festa
>
> Você não grita para a festa inteira. Fala com a **roda** da cozinha. Uma pessoa pode estar em várias rodas, e quem está nelas ouve.

## O dia a dia

```animacao
quem-recebe-na-sala
```

```ts
io.on("connection", (socket) => {
  socket.join(`user:${socket.data.usuarioId}`); // todas as abas dele

  socket.on("sala:entrar", async (salaId, responder) => {
    if (!(await podeEntrar(socket.data.usuarioId, salaId))) return responder({ ok: false });
    await socket.join(`sala:${salaId}`);
    responder({ ok: true });
  });
});
```

| Chamada | Quem recebe |
| --- | --- |
| `socket.emit(...)` | Só esta conexão |
| `io.to("sala:1").emit(...)` | Todos da sala |
| `socket.to("sala:1").emit(...)` | Todos da sala, **menos** esta conexão |
| `io.except("sala:1").emit(...)` | Todos, menos a sala |
| `io.emit(...)` | **Todo mundo** |

## A sala do usuário

Uma pessoa pode ter três abas e um celular. Com `user:42`, uma chamada alcança todos:

```ts
io.to("user:42").emit("pedido:enviado", { pedidoId: "p_7" });
```

Funciona de qualquer lugar do servidor, como uma rota HTTP.

> [!atencao] socket.to exclui a conexão, e não a pessoa
>
> A **outra aba** de quem enviou também recebe. No cliente, confira pelo id da mensagem se ela já está na tela.

> [!nao] Deixar o cliente escolher a sala
>
> `socket.on("entrar", (sala) => socket.join(sala))` permite entrar em `user:1` e ler as notificações de outra pessoa.
