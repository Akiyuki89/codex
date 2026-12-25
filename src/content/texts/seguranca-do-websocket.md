> [!definicao]
>
> Uma conexão aberta é uma porta que **fica aberta**. A segurança dela é uma soma de freios pequenos.

> [!analogia] O balcão do bar
>
> Confere a idade na porta, serve uma dose por vez, não deixa ninguém ir para trás do balcão e **para de servir** quem exagerou.

## Os freios

| Risco | Freio |
| --- | --- |
| Alguém lê o tráfego | `wss://` |
| Outro site conecta como o usuário | Conferir o `Origin` |
| Desconhecido conectado | [Autenticação](/conceitos/autenticacao-no-websocket) no handshake |
| Mensagem gigante | `maxPayload` (ws) ou `maxHttpBufferSize` (Socket.IO, padrão 1 MB) |
| Milhares de eventos | [Rate limit](/conceitos/flood-em-tempo-real) por usuário |
| Mil abas do mesmo usuário | Um máximo de conexões por usuário e por IP |
| Evento inventado | Validar com esquema |
| Script em uma mensagem de chat | Mostrar como **texto** |

```ts
const io = new Server(http, {
  maxHttpBufferSize: 64 * 1024,
  cors: { origin: ["https://loja.exemplo"] },
  allowRequest: (req, decidir) => decidir(null, req.headers.origin === "https://loja.exemplo"),
});
```

> [!atencao] CORS cobre só parte
>
> No Socket.IO, a opção `cors` protege o long polling. Para a conexão WebSocket direta, quem confere a origem é o `allowRequest`.

> [!nao] innerHTML com texto do chat
>
> A mensagem `<img src=x onerror=...>` roda na tela de **todos** da sala. Use `textContent`, ou deixe o React escapar por você.

> [!sim] Erro sem detalhes
>
> Responda "não foi possível" ao cliente e guarde o motivo no log. Uma mensagem de erro do banco ajuda quem ataca.
