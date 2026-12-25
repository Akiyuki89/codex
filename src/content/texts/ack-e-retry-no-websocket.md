> [!definicao]
>
> Um **ack** é a resposta "recebi", com o id da mensagem original. Sem ele, quem enviou não sabe se chegou.

> [!analogia] Rádio de caminhoneiro
>
> "Na escuta?" "Na escuta, câmbio." Se ninguém responde, ele repete a **mesma** frase. Quem já tinha ouvido só confirma, e não faz tudo de novo.

## No cliente

```ts
const pendentes = new Map<string, { resolver: (r: unknown) => void; relogio: ReturnType<typeof setTimeout> }>();

function esperarAck(requestId: string, prazoMs: number) {
  return new Promise((resolver, rejeitar) => {
    const relogio = setTimeout(() => { pendentes.delete(requestId); rejeitar(new Error("sem ack")); }, prazoMs);
    pendentes.set(requestId, { resolver, relogio });
  });
}

async function enviar(type: string, payload: object, tentativas = 3) {
  const requestId = crypto.randomUUID(); // o mesmo em todas as tentativas
  for (let i = 0; i < tentativas; i++) {
    const ack = esperarAck(requestId, 3_000);
    socket.send(JSON.stringify({ type, requestId, payload }));
    try { return await ack; } catch { await new Promise((r) => setTimeout(r, 500 * 2 ** i)); }
  }
  throw new Error("não foi possível enviar");
}

socket.addEventListener("message", (e) => {
  const msg = JSON.parse(e.data);
  if (msg.type !== "ack") return;
  const p = pendentes.get(msg.requestId);
  if (p) { clearTimeout(p.relogio); pendentes.delete(msg.requestId); p.resolver(msg); }
});
```

## No servidor

```ts
await db.query(
  "INSERT INTO mensagens (request_id, sala_id, autor_id, texto) VALUES ($1, $2, $3, $4) ON CONFLICT (request_id) DO NOTHING",
  [msg.requestId, msg.payload.salaId, usuarioId, msg.payload.texto],
);
socket.send(JSON.stringify({ type: "ack", requestId: msg.requestId, ok: true }));
```

A chave única faz a repetição ser inofensiva: grava uma vez, e confirma **sempre**.

> [!nao] Ack antes de gravar
>
> Se o servidor confirma e cai em seguida, o cliente acha que está salvo. Grave, **depois** confirme.

> [!atencao] Nem tudo precisa disso
>
> "Está digitando..." pode se perder. Reserve o ack para o que o usuário sentiria falta.
