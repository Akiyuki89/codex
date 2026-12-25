> [!definicao]
>
> **Fan-out** é uma mensagem virar muitas: uma por pessoa conectada. Em salas grandes, é o que derruba o servidor.

> [!analogia] O convite de casamento
>
> Escrever o texto leva um minuto. Entregar em **mil casas** leva a semana. O trabalho não está na mensagem, e sim no número de portas.

## A conta

```text
100.000 pessoas × 10 mensagens/s = 1.000.000 envios por segundo
```

| Corte | Como | O novo total |
| --- | --- | --- |
| Junte | Um pacote por segundo, com as 10 | 100.000 |
| Divida | 10 servidores | 10.000 em cada |
| Filtre | Só quem está com a tela aberta | Menos ainda |

## Dividir a sala

Em vez de uma sala com 100 mil, use pedaços:

```ts
const PARTES = 20;

socket.on("live:entrar", (liveId) => {
  const parte = Math.floor(Math.random() * PARTES);
  socket.join(`live:${liveId}:parte:${parte}`);
});

async function publicar(liveId: string, dados: object) {
  for (let p = 0; p < PARTES; p++) {
    io.to(`live:${liveId}:parte:${p}`).emit("live:lote", dados);
    await new Promise((r) => setImmediate(r)); // deixa o servidor respirar
  }
}
```

Um laço de 100 mil envios sem pausa **trava** todo o resto.

## Avisar, e não enviar

Para dados grandes, mande só "o placar mudou". Cada cliente busca por HTTP, e a **CDN** responde à maioria. Espalhe as buscas em alguns segundos, ou todos pedem juntos.

> [!sim] No chat de uma live
>
> Ninguém lê 500 mensagens por segundo. Envie uma amostra e as mensagens de quem a pessoa segue.
