> [!definicao]
>
> **Reconexão** é abrir outra conexão quando a atual cai. **Recuperar a sessão** é voltar ao ponto em que você estava.

> [!analogia] Voltar para a sala de aula
>
> Você saiu por cinco minutos. Ao voltar, precisa de duas coisas: **entrar** de novo e **pegar com o colega** o que o professor disse nesse meio tempo.

## Reconectar com calma

Depois de um deploy, **todos** caem no mesmo segundo. Se todos voltarem no mesmo segundo, derrubam o servidor de novo.

```animacao
todos-voltam-juntos
```

```ts
let tentativa = 0;
let ultimoId = 0;

function conectar() {
  const socket = new WebSocket("wss://loja.exemplo/chat");

  socket.addEventListener("open", () => {
    tentativa = 0;
    socket.send(JSON.stringify({ type: "retomar", payload: { ultimoId, salas: ["s1"] } }));
  });

  socket.addEventListener("message", (e) => {
    const msg = JSON.parse(e.data);
    if (msg.id) ultimoId = msg.id;
  });

  socket.addEventListener("close", () => {
    const teto = Math.min(30_000, 1_000 * 2 ** tentativa++);
    setTimeout(conectar, Math.random() * teto); // sorteia de 0 até o teto
  });
}
```

## Recuperar o que passou

| Estratégia | Como | Quando |
| --- | --- | --- |
| Recarregar tudo | Busca o estado atual por HTTP | Painel, lista pequena |
| Retomar do cursor | Manda o último id; o servidor envia o resto | Chat, histórico |

```sql
SELECT id, texto FROM mensagens WHERE sala_id = $1 AND id > $2 ORDER BY id LIMIT 500;
```

> [!atencao] Ponha um limite
>
> Quem ficou dois dias fora não deve receber 40 mil mensagens. Passou de um teto, recarregue do zero.
