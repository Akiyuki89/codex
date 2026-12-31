> [!definicao]
>
> Um **trace** é o desenho de **um pedido, do começo ao fim**, com cada etapa numa barra. Cada etapa se chama **span**. A barra comprida é onde o tempo foi embora. O log diz *o que* aconteceu; o trace diz *quanto demorou e em que ordem*.

> [!analogia] A corrida de revezamento
>
> O tempo final do time foi ruim. Quem perdeu? O treinador olha a **parcial** de cada corredor e a hora de cada passagem do bastão. Sem as parciais, os quatro levam bronca. Com elas, treina-se quem precisa.

```animacao
corrida-de-revezamento-cloudflare
```

## Ligar

```json wrangler.jsonc
{
  "name": "produto",
  "main": "index.js",
  "compatibility_date": "2026-12-15",
  "vars": { "LOJA": "http://127.0.0.1:5311" },
  "kv_namespaces": [{ "binding": "CACHE", "id": "cache" }],
  "observability": {
    "enabled": true,
    "traces": { "enabled": true, "head_sampling_rate": 1 }
  }
}
```

Atenção: em dezembro de 2026, `observability.enabled` ligava só os logs. Os traces têm a própria chave e estavam em **beta aberto**.

## O pedido lento

A página do produto precisa de três coisas: preço, estoque e avaliações. O código pede **uma por vez**:

```js index.js
import { tracing } from "cloudflare:workers";

const busca = (env, o) => fetch(`${env.LOJA}/${o}`).then((r) => r.json());

async function umPorVez(env) {
  const preco = await busca(env, "preco");
  const estoque = await busca(env, "estoque");
  const notas = await busca(env, "notas");
  return { preco, estoque, notas };
}

async function juntos(env) {
  const [preco, estoque, notas] = await Promise.all([
    busca(env, "preco"), busca(env, "estoque"), busca(env, "notas"),
  ]);
  return { preco, estoque, notas };
}

export default {
  async fetch(pedido, env) {
    const rapido = new URL(pedido.url).pathname === "/juntos";
    await env.CACHE.get("produto-7");
    const dados = await tracing.enterSpan("montar-produto", (span) => {
      span.setAttribute("produto.id", 7);
      return rapido ? juntos(env) : umPorVez(env);
    });
    return Response.json(dados);
  },
};
```

O `wrangler dev` grava os traces no computador. No **Local Explorer**, eles aparecem como barras; aqui, desenhei o mesmo registro em texto. Os três serviços são de mentira e demoram 60, 90 e 120 ms:

```text simulação local: um por vez
GET /fila                     |====================| 276 ms
  kv_get                      |=                   | 1 ms
  montar-produto              |====================| 275 ms
    fetch /preco              |====                | 61 ms
    fetch /estoque            |    =======         | 91 ms
    fetch /notas              |           =========| 122 ms
```

As três barras formam uma **escada**. Cada uma espera a anterior acabar, sem precisar: o estoque não depende do preço.

## O conserto

Com `Promise.all`, as três saem juntas:

```text simulação local: juntos
GET /juntos                   |====================| 123 ms
  kv_get                      |=                   | 1 ms
  montar-produto              |====================| 122 ms
    fetch /preco              |==========          | 62 ms
    fetch /estoque            |===============     | 91 ms
    fetch /notas              |====================| 122 ms
```

O tempo total virou o tempo da **mais lenta**, em vez da soma. Uma linha de código, e o trace mostrou qual.

## O que aparece sozinho

Você não escreveu nada para ver o KV e as buscas: a Cloudflare registra sozinha `fetch`, KV, D1, R2, Durable Objects e chamadas entre Workers. O span `montar-produto` é seu, feito com `tracing.enterSpan`. Dê nome às etapas do **negócio**: "calcular-frete", "validar-cupom".

## Como ler um trace

```ramos
Que desenho você vê?
Escada de barras parecidas -> faça juntas o que não depende
Uma barra enorme -> cache, índice ou outro serviço
Dezenas de barrinhas iguais -> um pedido por item; busque em lote
Espaço vazio entre barras -> conta pesada no seu código
```

> [!nao] Zero milissegundos
>
> O relógio do Worker só anda quando ele faz uma chamada para fora. Um cálculo longo pode aparecer como **0 ms**. É uma proteção contra um tipo de espionagem entre programas, e a documentação avisa.

## O pedido antes do Worker

Existe também o **Cloudflare Traces**, ligado por domínio. Ele mostra as etapas da rede: qual regra agiu, se veio do cache, quanto a origem demorou. Dá para achar um pedido pelo [Ray ID](/conceitos/ray-id). Ele responde "por que esta pessoa foi bloqueada?" num desenho só.

Nos dois, a escolha do que gravar é feita **na chegada**: não dá para guardar só os lentos. Em site movimentado, comece com 5% (`0.05`). Os traces dividem a mesma franquia dos [logs](/conceitos/logs-de-workers).

> [!atencao] Procure a barra comprida
>
> Antes de otimizar, olhe o trace. Quase sempre o problema está numa etapa só, e raramente é a que você imaginava.
