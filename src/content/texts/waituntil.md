> [!definicao]
>
> **`ctx.waitUntil()`** diz ao Worker: "devolva a resposta agora, e **não desligue** antes de esta tarefa acabar". A pessoa não espera por coisas que não são dela, como gravar uma estatística ou mandar um aviso interno.

> [!analogia] A conta no restaurante
>
> Você paga e vai embora. O garçom **não segura você na mesa** enquanto lava a louça. Ele também não vai para casa com a pia cheia: há alguém que fica até a cozinha estar em ordem.

```animacao
louca-depois-da-conta-cloudflare
```

## Três jeitos, três finais

```js index.js
const tarefa = (nome) => new Promise((ok) => setTimeout(() => { console.log(nome, "terminou"); ok(); }, 400));

export default {
  async fetch(request, env, ctx) {
    const { pathname } = new URL(request.url);
    if (pathname === "/esperar") { await tarefa("esperar"); return new Response("pronto\n"); }
    if (pathname === "/solta") { tarefa("solta"); return new Response("pronto\n"); }          // ERRADO
    if (pathname === "/depois") { ctx.waitUntil(tarefa("depois")); return new Response("pronto\n"); }
    return new Response("?\n", { status: 404 });
  },
};
```

```text quem demorou, e quem terminou
esperar -> a pessoa esperou
solta -> respondeu na hora
depois -> respondeu na hora
-- registro --
esperar terminou
depois terminou
```

Leia o registro: **"solta" nunca terminou**. A resposta saiu, o Worker não tinha mais motivo para existir, e a tarefa foi cortada no meio. Não houve erro nem aviso.

| | A pessoa espera | A tarefa termina |
| --- | --- | --- |
| `await` | Sim | Sim |
| Nada | Não | **Talvez não** |
| `ctx.waitUntil` | Não | Sim, até 30 segundos |

## Usos certos

- Guardar no [cache](/conceitos/cache-dentro-do-worker) a cópia da resposta.
- Registrar quem acessou.
- Avisar um sistema interno.
- Limpar um arquivo temporário.

```js trecho
export default {
  async fetch(request, env, ctx) {
    const pedido = await criarPedido(request, env);       // isto a pessoa espera
    ctx.waitUntil(
      registrar(env, pedido).catch((e) => console.error("registro falhou", e.message)),
    );
    return Response.json({ numero: pedido.numero }, { status: 201 });
  },
};
```

O `.catch` importa. Ninguém está olhando essa tarefa, e um erro sem registro é um erro invisível.

## Os 30 segundos

Pela documentação de dezembro de 2026, o Worker tem até **30 segundos** depois que a resposta terminou ou que a pessoa desistiu. O tempo é **um só** para todas as tarefas daquele pedido. O que passar disso é cancelado.

```ramos
waitUntil ou fila?
E se a tarefa falhar?
Perdeu uma estatística, tudo bem -> waitUntil
É o e-mail de confirmação da compra -> fila
Leva mais de alguns segundos -> fila
Tem várias etapas que dependem umas das outras -> Workflows
```

A diferença é a **segunda chance**. O `waitUntil` tenta uma vez. A [fila](/conceitos/cloudflare-queues) guarda a mensagem e tenta de novo sozinha.

## Um parente: passThroughOnException

Quando o Worker fica **na frente** de outro servidor, um erro no seu código derruba um site que estava ótimo. Com `ctx.passThroughOnException()` no começo da função, um erro inesperado faz o pedido **seguir para o servidor** como se o Worker não existisse.

Ele não cobre o estouro de tempo ou de memória, e não serve para um Worker de **segurança**: se o porteiro desmaia, a porta não deve abrir.

> [!nao] Resposta em pedaços já segura o Worker
>
> Enquanto a resposta ainda está sendo enviada, o Worker continua vivo. O `waitUntil` só é necessário para o que passa **do fim** da resposta. Veja [streaming](/conceitos/streaming-em-workers).

> [!atencao] Já respondeu, não tem volta
>
> Se a gravação do pedido está no `waitUntil` e falha, a pessoa viu "compra confirmada" e não existe compra. Tudo o que a resposta **promete** precisa ser feito com `await`, antes de responder.
