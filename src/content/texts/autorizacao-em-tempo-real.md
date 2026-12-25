> [!definicao]
>
> **Autorizar** é decidir o que uma pessoa já identificada **pode fazer**: entrar nesta sala, enviar nesta conversa, ver estes dados.

> [!analogia] O crachá não abre todas as portas
>
> Você passou pela recepção, e isso prova quem você é. Mas a porta do laboratório confere **de novo**. E, se você mudou de área, o acesso antigo precisa parar **hoje**, e não quando você for embora.

## Nos dois momentos

```ts
socket.on("sala:entrar", async (salaId, responder) => {
  const { usuarioId, tenantId } = socket.data; // do token
  if (!(await ehMembro({ usuarioId, tenantId, salaId }))) return responder({ ok: false });

  await socket.join(`tenant:${tenantId}:sala:${salaId}`);
  responder({ ok: true });
});

socket.on("mensagem:enviar", async (dados, responder) => {
  if (!(await podeEscrever(socket.data.usuarioId, dados.salaId))) return responder({ ok: false });
  // ...
});
```

Quem pode **ler** nem sempre pode **escrever**. Por isso, a segunda conferência.

## Vários clientes no mesmo sistema

O prefixo `tenant:{id}:sala:{id}` evita que duas empresas com a sala "geral" se misturem.

> [!nao] tenantId vindo do evento
>
> `socket.on("entrar", ({ tenantId, sala }) => ...)` deixa a pessoa **escolher a empresa**. Use sempre o do token.

## Retirar o acesso

Remover do banco não tira ninguém da sala. Ela continua recebendo:

```ts
await removerMembro(salaId, usuarioId);
io.in(`user:${usuarioId}`).socketsLeave(`tenant:${tenantId}:sala:${salaId}`);

io.in(`user:${usuarioId}`).disconnectSockets(); // ou encerre tudo
```

Com o [adapter](/conceitos/adapter-redis-do-socket-io), isso vale em todos os servidores.
