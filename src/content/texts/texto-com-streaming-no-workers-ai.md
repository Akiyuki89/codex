> [!definicao]
>
> Um modelo escreve **uma palavra por vez**. Sem streaming, você espera a última para mostrar a primeira. Com **streaming**, cada pedaço sai assim que fica pronto. O tempo total é o mesmo. O tempo **até começar a ler** cai muito.

> [!analogia] O garçom que traz o rodízio
>
> Num restaurante, a mesa só come quando os doze pratos estão prontos. No rodízio, **o primeiro pedaço chega em um minuto**, e o resto vem vindo. Você sai na mesma hora dos dois. Mas só num deles ficou olhando para o prato vazio.

```animacao
rodizio-de-palavras-cloudflare
```

## O Worker

```js index.js
export default {
  async fetch(request, env) {
    const { pergunta } = await request.json();
    const pedacos = await env.AI.run("@cf/google/gemma-4-26b-a4b-it", {
      messages: [
        { role: "system", content: "Responda em português, em até três frases." },
        { role: "user", content: String(pergunta).slice(0, 2000) },
      ],
      max_tokens: 300,
      stream: true,
    });
    return new Response(pedacos, {
      headers: { "content-type": "text/event-stream", "cache-control": "no-store" },
    });
  },
};
```

O `env.AI.run` devolve um **fluxo**, e o Worker o entrega como veio. Nada de `await` até o fim.

## O formato que chega

O padrão se chama *Server-Sent Events*. Cada pedaço é uma linha começada por `data:`:

```text os quatro primeiros pedaços e o último, vindos de uma IA de mentira
data: {"choices":[{"delta":{"content":"O "}}]}
data: {"choices":[{"delta":{"content":"café "}}]}
data: {"choices":[{"delta":{"content":"esfria "}}]}
data: {"choices":[{"delta":{"content":"porque "}}]}
data: [DONE]
```

O `[DONE]` avisa que acabou.

## Ler no navegador

Um pedaço da rede **não respeita linhas**: pode trazer uma e meia. O código junta o que sobrou com o próximo:

```js ler.mjs
export async function lerPedacos(resposta, aoReceber) {
  const leitor = resposta.body.pipeThrough(new TextDecoderStream()).getReader();
  let resto = "";
  for (;;) {
    const { value, done } = await leitor.read();
    if (done) return;
    const linhas = (resto + value).split("\n");
    resto = linhas.pop();                                     // talvez esteja pela metade
    for (const l of linhas) {
      if (!l.startsWith("data: ") || l === "data: [DONE]") continue;
      aoReceber(JSON.parse(l.slice(6)).choices[0]?.delta?.content ?? "");
    }
  }
}
```

```js medir.mjs
import { lerPedacos } from "./ler.mjs";
const inicio = performance.now(), passou = () => Math.round((performance.now() - inicio) / 100) / 10;
let texto = "", primeira;
const r = await fetch(process.env.U, { method: "POST", body: JSON.stringify({ pergunta: "por que o café esfria?" }) });
await lerPedacos(r, (p) => { primeira ??= passou(); texto += p; });
console.log(texto);
console.log("começou a aparecer em", primeira < 0.5 ? "menos de 0,5 s" : primeira + " s", "| terminou em", passou() > 1.2 ? "mais de 1,2 s" : passou() + " s");
```

```text a IA de mentira solta uma palavra a cada 0,2 segundo
O café esfria porque perde calor para o ar.
começou a aparecer em menos de 0,5 s | terminou em mais de 1,2 s
```

Na tela, some o texto com `elemento.textContent += pedaco`. Não use `innerHTML`: o modelo pode escrever uma etiqueta HTML, por acaso ou porque alguém pediu.

## Desistir no meio

```js trecho do front
const parar = new AbortController();
botaoParar.onclick = () => parar.abort();
const r = await fetch("/api/conversa", { method: "POST", body, signal: parar.signal });
```

Quando a conexão fecha, o fluxo é cancelado. Não confie que o modelo pare no mesmo instante: o `max_tokens` é o teto garantido.

## Quando não usar

```ramos
Vale a pena o streaming?
Olhe para quem lê a resposta
Uma pessoa, na tela -> sim
Um programa que espera um JSON -> não: peça a resposta inteira
Uma tarefa na fila, sem ninguém olhando -> não
Um texto que precisa ser conferido antes -> não: confira e depois mostre
```

O último caso é sério. Com streaming, a frase ruim já apareceu quando você percebe.

> [!nao] E para guardar a conversa?
>
> Use `pedacos.tee()`, que divide o fluxo em dois. Um vai para a pessoa. O outro você lê inteiro dentro de um [`ctx.waitUntil`](/conceitos/waituntil) e grava no banco.

> [!atencao] Mande só o histórico que importa
>
> O modelo **não lembra** da pergunta anterior: você reenvia a conversa a cada vez, e paga por ela a cada vez. Guarde as últimas trocas e um resumo do resto.
