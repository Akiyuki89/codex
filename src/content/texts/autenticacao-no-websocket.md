> [!definicao]
>
> **Autenticar** é saber **quem** está do outro lado. Em uma conexão que dura horas, isso acontece na entrada e precisa ser **conferido de novo**.

> [!analogia] A pulseira do show
>
> Na entrada, você mostra o ingresso e recebe a pulseira. Lá dentro, ninguém pede o ingresso de novo. Mas, se ela vale só até meia-noite, **alguém precisa passar tirando** quem ficou.

## No Socket.IO

```ts cliente.ts
const socket = io(url, {
  auth: async (enviar) => enviar({ token: await pegarTokenValido() }), // roda a cada reconexão
});
```

```ts servidor.ts
io.use(async (socket, next) => {
  try {
    const usuario = await verificarToken(socket.handshake.auth.token);
    socket.data.usuarioId = usuario.id;
    socket.data.venceEm = usuario.exp * 1_000;
    next();
  } catch {
    next(new Error("não autorizado"));
  }
});

io.on("connection", (socket) => {
  const relogio = setTimeout(() => socket.disconnect(), socket.data.venceEm - Date.now());
  socket.on("disconnect", () => clearTimeout(relogio));
});
```

Quem é recusado recebe `connect_error`, e o cliente **não tenta sozinho**: renove o token e chame `socket.connect()`.

## No WebSocket puro

O navegador **não deixa** definir cabeçalhos em `new WebSocket()`. As opções:

| Opção | Como | Cuidado |
| --- | --- | --- |
| Cookie de sessão | Vai sozinho | Confira o `Origin`; use `HttpOnly`, `Secure` e `SameSite` |
| Bilhete | Peça por HTTP um código que vale 30 s e uma vez | Um passo a mais |
| Primeira mensagem | Envie o token ao abrir | Feche quem não enviar em 5 s |
| Token na URL | `?token=...` | **Evite** |

> [!nao] Token na query string
>
> A URL aparece no log do proxy, do servidor e das ferramentas de monitoramento. Quem lê o log entra como o usuário.
