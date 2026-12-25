> [!definicao]
>
> Um **namespace** é uma área independente do servidor, com um caminho próprio: `/chat`, `/admin`, `/suporte`.

> [!analogia] As entradas do prédio
>
> O prédio é um só, mas há a entrada **social** e a de **serviço**. Cada uma tem o próprio porteiro e as próprias regras. Lá dentro, as salas de uma não se misturam com as da outra.

## Criar

```ts
const admin = io.of("/admin");

admin.use((socket, next) => {
  if (socket.handshake.auth.token && ehAdmin(socket.handshake.auth.token)) return next();
  next(new Error("acesso negado"));
});

admin.on("connection", (socket) => {
  socket.join("alertas");
});

admin.to("alertas").emit("estoque:baixo", { sku: "CAMISETA" });
```

```ts
const chat = io("https://api.loja.exemplo/chat", { auth: { token } });
const admin = io("https://api.loja.exemplo/admin", { auth: { token } });
```

As duas usam **uma** conexão de rede.

## Namespace ou sala?

| | Namespace | Sala |
| --- | --- | --- |
| Quem escolhe | O cliente, ao conectar | O servidor |
| Quantos | Poucos, e fixos | Muitos, e criados na hora |
| Serve para | Áreas da aplicação | Grupos de pessoas |
| Exemplo | `/admin` | `pedido:42` |

> [!nao] Middleware só no principal
>
> `io.use(...)` vale para o namespace `/`. O `/admin` precisa do **próprio**, ou fica aberto.

> [!nao] Um namespace por cliente
>
> Para isso existem salas. Namespaces demais complicam a conexão e o monitoramento.
