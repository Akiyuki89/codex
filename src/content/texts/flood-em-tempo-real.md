> [!definicao]
>
> **Flood** é mensagem demais em pouco tempo, por ataque, bug ou só um mouse se mexendo.

> [!analogia] O botão do elevador
>
> Apertar vinte vezes não faz o elevador vir mais rápido. O painel **registra uma** e ignora o resto. E o prédio não depende da educação de quem aperta.

## No cliente: mandar menos

| Técnica | O que faz | Use em |
| --- | --- | --- |
| **Throttle** | Uma a cada X ms, durante a ação | Mouse, rolagem |
| **Debounce** | Só quando a ação **para** | Busca, salvar rascunho |

```js
let agendado = false, ultima;

canvas.addEventListener("pointermove", (e) => {
  ultima = { x: e.offsetX, y: e.offsetY };
  if (agendado) return;
  agendado = true;
  setTimeout(() => { agendado = false; socket.volatile.emit("cursor", ultima); }, 50);
});
```

O mouse gera centenas de eventos por segundo. Assim, saem no máximo 20.

## No servidor: impor

O **balde de fichas** permite um pouco de pressa, e corta o exagero:

```ts
function criarBalde(porSegundo: number, maximo: number) {
  let fichas = maximo, ultimo = Date.now();
  return () => {
    const agora = Date.now();
    fichas = Math.min(maximo, fichas + ((agora - ultimo) / 1_000) * porSegundo);
    ultimo = agora;
    if (fichas < 1) return false;
    fichas -= 1;
    return true;
  };
}

io.on("connection", (socket) => {
  const podeEnviar = criarBalde(1, 5); // 1 por segundo, com folga de 5
  let abusos = 0;

  socket.on("mensagem:enviar", (dados, responder) => {
    if (!podeEnviar()) {
      if (++abusos > 20) socket.disconnect();
      return responder({ ok: false, erro: "devagar" });
    }
    // ...
  });
});
```

> [!atencao] Limite por conexão tem um furo
>
> Quem abre dez abas ganha dez baldes. Para eventos caros, conte por **usuário**, no Redis.
