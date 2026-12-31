> [!definicao]
>
> Num chat, a mensagem de uma pessoa precisa chegar às outras **na hora**. O **WebSocket** mantém a conexão aberta nos dois sentidos, e o Durable Object é o **ponto de encontro**: todas as conexões da sala terminam nele. Ele recebe uma mensagem e a repete para todos.

> [!analogia] A mesa redonda da rádio
>
> Todos os convidados têm fone e microfone ligados à **mesma mesa de som**. O que um fala, todos ouvem, na mesma ordem. Se cada convidado estivesse numa mesa diferente, ninguém conversaria. E quando fica silêncio, o técnico cochila **sem tirar o fone de ninguém**.

```animacao
mesa-redonda-da-radio-cloudflare
```

## A sala

```js index.js
import { DurableObject } from "cloudflare:workers";

export class Sala extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    ctx.storage.sql.exec("CREATE TABLE IF NOT EXISTS falas (id INTEGER PRIMARY KEY, quem TEXT, texto TEXT)");
  }

  fetch(request) {
    const quem = new URL(request.url).searchParams.get("quem");
    const { 0: cliente, 1: servidor } = new WebSocketPair();
    this.ctx.acceptWebSocket(servidor);                         // aceita, e pode dormir
    servidor.serializeAttachment({ quem });                     // etiqueta que sobrevive ao cochilo

    const ultimas = this.ctx.storage.sql.exec("SELECT quem, texto FROM falas ORDER BY id DESC LIMIT 20").toArray().reverse();
    servidor.send(JSON.stringify({ tipo: "historico", ultimas }));
    this.repetir({ tipo: "entrou", quem });
    return new Response(null, { status: 101, webSocket: cliente });
  }

  webSocketMessage(ws, texto) {
    if (typeof texto !== "string" || texto.length > 500) return ws.close(1009, "mensagem grande demais");
    const { quem } = ws.deserializeAttachment();
    this.ctx.storage.sql.exec("INSERT INTO falas (quem, texto) VALUES (?, ?)", quem, texto);
    this.repetir({ tipo: "fala", quem, texto });
  }

  webSocketClose(ws, codigo) {
    const { quem } = ws.deserializeAttachment();
    ws.close();
    this.repetir({ tipo: "saiu", quem }, ws);
  }

  repetir(aviso, menos) {
    for (const ws of this.ctx.getWebSockets()) if (ws !== menos) ws.send(JSON.stringify(aviso));
  }
}

export default {
  fetch(request, env) {
    if (request.headers.get("Upgrade") !== "websocket") return new Response("use WebSocket\n", { status: 426 });
    const sala = new URL(request.url).pathname;
    return env.SALAS.getByName(sala).fetch(request);
  },
};
```

## Três pessoas entram

Este programa faz o papel dos navegadores. O `WebSocket` é o mesmo dos dois lados:

```js conversa.mjs
const base = process.env.U.replace("http", "ws");
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
function entrar(sala, quem) {
  const ws = new WebSocket(`${base}/${sala}?quem=${quem}`);
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    const texto = m.tipo === "historico" ? `(já havia ${m.ultimas.length} falas)` : m.tipo === "fala" ? `${m.quem}: ${m.texto}` : `${m.quem} ${m.tipo}`;
    console.log(`[tela de ${quem}]`.padEnd(16), texto);
  };
  return new Promise((r) => (ws.onopen = () => r(ws)));
}
const ana = await entrar("familia", "ana"); await espera(150);
ana.send("alguém traz o bolo?"); await espera(150);
const bia = await entrar("familia", "bia"); await espera(150);
await entrar("trabalho", "caio"); await espera(150);
bia.send("eu levo"); await espera(150);
ana.close(); await espera(200);
process.exit();
```

```text o que aparece em cada tela
[tela de ana]    (já havia 0 falas)
[tela de ana]    ana entrou
[tela de ana]    ana: alguém traz o bolo?
[tela de ana]    bia entrou
[tela de bia]    (já havia 1 falas)
[tela de bia]    bia entrou
[tela de caio]   (já havia 0 falas)
[tela de caio]   caio entrou
[tela de bia]    bia: eu levo
[tela de ana]    bia: eu levo
[tela de bia]    ana saiu
```

O Caio está em outra sala, que é outro objeto. Não ouviu nada.

## Por que acceptWebSocket

Existem dois jeitos de aceitar a conexão, e a diferença aparece na conta:

| | `servidor.accept()` | `ctx.acceptWebSocket(servidor)` |
| --- | --- | --- |
| Objeto pode dormir com gente conectada | Não | **Sim** |
| Tempo cobrado numa sala silenciosa | O dia inteiro | Quase nada |
| Quem recebe as mensagens | `addEventListener` | O método `webSocketMessage` |

Ao acordar, a memória está vazia. Por isso o nome de cada um vai no `serializeAttachment`, e as falas vão no SQLite.

Em dezembro de 2026, 20 mensagens recebidas contam como **um** pedido. As que você envia não são cobradas.

## O que falta para ser de verdade

| Falta | Como |
| --- | --- |
| Saber quem é | Confira o login no Worker, **antes** de chamar a sala. O `quem` na URL é só para o exemplo |
| Conferir a origem | Compare o cabeçalho `Origin` com o seu site |
| Conter quem grita | [Limite de mensagens](/conceitos/contador-com-durable-objects) por pessoa |
| Mostrar texto alheio | Escreva com `textContent`, e nunca com `innerHTML` |

## A conexão vai cair

Celular entra no elevador, e a Cloudflare atualiza servidores. O navegador precisa **tentar de novo**, com espera crescente:

```js trecho do front
let espera = 1000;
function ligar() {
  const ws = new WebSocket(endereco);
  ws.onopen = () => (espera = 1000);
  ws.onclose = () => { setTimeout(ligar, espera + Math.random() * 1000); espera = Math.min(espera * 2, 30_000); };
}
```

O `Math.random` evita que mil pessoas voltem no mesmo segundo.

```ramos
Sala cheia
Conte quantos falam, e não só quantos ouvem
Até centenas conversando -> um objeto por sala
Milhares assistindo, poucos falando -> objetos repetidores, cada um com parte da plateia
Voz e vídeo -> não é aqui: use o Realtime
```

> [!nao] Dormir não é cair
>
> Para testar isso no computador, deixe a sala parada por uns 10 segundos e mande outra mensagem. O `constructor` roda de novo, e a conexão continua. Se o seu código guardou algo só em `this`, é agora que você descobre.

> [!atencao] Limite o que você guarda
>
> Histórico sem fim custa espaço e atrasa a entrada. Decida: últimas 500 falas, ou 30 dias. Uma [tarefa agendada](/conceitos/alarmes-em-durable-objects) apaga o resto, e a política de privacidade do site deve dizer o prazo.
