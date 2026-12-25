> [!definicao]
>
> Uma **confirmação** (ack) é a resposta a um evento. No Socket.IO, o último parâmetro do ouvinte é a função que responde.

> [!analogia] A mensagem com "ok?" no fim
>
> "Chego às 8, ok?" Você espera o "ok". Se ele não vem em alguns minutos, manda de novo. E a pessoa não vai achar que são **dois** jantares.

## Perguntar e esperar

```ts cliente.ts
try {
  const resposta = await socket
    .timeout(5_000)
    .emitWithAck("mensagem:enviar", { id: crypto.randomUUID(), salaId: "s1", texto: "oi" });
  console.log(resposta.ok);
} catch {
  mostrarBotaoTentarDeNovo(); // "operation has timed out"
}
```

```ts servidor.ts
socket.on("mensagem:enviar", async (dados, responder) => {
  await salvarSeNova(dados.id, dados); // ON CONFLICT (id) DO NOTHING
  responder({ ok: true });
});
```

O servidor também pode perguntar ao cliente, e até a uma sala inteira:

```ts
const respostas = await io.timeout(3_000).to("sala:s1").emitWithAck("versao");
```

> [!nao] Sem timeout
>
> Se o outro lado não chamar `responder`, a promise **nunca** termina.

## Repetir sozinho

```ts
const socket = io(url, { ackTimeout: 5_000, retries: 3 });
```

O cliente reenvia até receber o ack, e mantém a ordem.

> [!atencao] Prazo vencido não é "não chegou"
>
> A mensagem pode ter sido salva, e só a **resposta** se perdeu. O `id` criado no cliente é o que evita a duplicata.
