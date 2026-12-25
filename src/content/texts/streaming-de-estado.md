> [!definicao]
>
> **Streaming de estado** mantém muitas telas iguais a algo que muda sem parar: um placar, um mapa, um jogo.

> [!analogia] Entrar no filme pela metade
>
> O amigo ao lado faz um **resumo** do que já passou (a foto, ou *snapshot*). Depois disso, você só acompanha as **cenas novas** (as diferenças, ou *deltas*). Ele não reconta o filme a cada cena.

## Foto e diferenças

```animacao
foto-e-diferencas
```

```json
{ "type": "foto", "versao": 120, "estado": { "casa": 2, "fora": 1, "minuto": 63 } }
{ "type": "mudou", "versao": 121, "dados": { "minuto": 64 } }
{ "type": "mudou", "versao": 122, "dados": { "casa": 3 } }
```

```ts
let versao = 0;
let estado: Record<string, unknown> = {};

socket.on("foto", (f) => { versao = f.versao; estado = f.estado; desenhar(estado); });

socket.on("mudou", (m) => {
  if (m.versao <= versao) return;                          // repetida
  if (m.versao !== versao + 1) return socket.emit("foto:pedir"); // perdi uma
  versao = m.versao;
  estado = { ...estado, ...m.dados };
  desenhar(estado);
});
```

## Ritmo fixo (tick)

Em vez de enviar a cada mudança, junte tudo e envie em intervalos:

```ts
let pendente: Record<string, unknown> = {};

function mudar(dados: object) { Object.assign(pendente, dados); }

setInterval(() => {
  if (Object.keys(pendente).length === 0) return;
  io.to("jogo:1").emit("mudou", { versao: ++versaoAtual, dados: pendente });
  pendente = {};
}, 100); // 10 vezes por segundo
```

| Caso | Ritmo comum |
| --- | --- |
| Painel de vendas | 1 por segundo |
| Cotação na tela | 2 a 5 por segundo |
| Jogo de ação | 20 a 60 por segundo |

> [!atencao] volatile e deltas não combinam
>
> Perder um delta deixa o estado errado. Descarte só quando a mensagem traz o **valor completo**, ou conte com a versão para pedir outra foto.
