> [!definicao]
>
> O **Vitest** é um programa que roda testes automáticos. Com o plugin da Cloudflare, os testes rodam **dentro do mesmo motor dos Workers**, com KV, D1 e R2 de mentira. Você confere o comportamento antes de publicar, em poucos segundos e sem conta.

> [!analogia] A prova do cozinheiro
>
> Antes de abrir a casa, o cozinheiro faz o prato **na própria cozinha do restaurante**, com o fogão de lá. Provar em casa engana: o forno é outro. E cada prova começa com a panela limpa.

```animacao
panela-limpa-cloudflare
```

## Preparar

```text no terminal
npm install --save-dev vitest @cloudflare/vitest-plugin
```

Em dezembro de 2026, o plugin aceita o Vitest 4.1 em diante e o 5. Ele tinha outro nome até há pouco, `vitest-pool-workers`. Os projetos antigos ainda o usam, e a documentação tem um guia de mudança.

```js vitest.config.js
import { cloudflareTest } from "@cloudflare/vitest-plugin";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [cloudflareTest({ wrangler: { configPath: "./wrangler.jsonc" } })],
});
```

## O Worker que vamos testar

```js index.js
export default {
  async fetch(request, env, ctx) {
    const cupom = new URL(request.url).searchParams.get("cupom")?.toUpperCase();
    if (!cupom) return Response.json({ erro: "falta o cupom" }, { status: 400 });

    const dados = await env.CUPONS.get(cupom, "json");
    if (!dados) return Response.json({ erro: "cupom não existe" }, { status: 404 });
    if (dados.usos >= dados.maximo) return Response.json({ erro: "cupom esgotado" }, { status: 410 });

    await env.CUPONS.put(cupom, JSON.stringify({ ...dados, usos: dados.usos + 1 }));
    ctx.waitUntil(env.CUPONS.put("ultimo", cupom));
    return Response.json({ desconto: dados.desconto });
  },
};
```

```json wrangler.jsonc
{
  "name": "cupons",
  "main": "index.js",
  "compatibility_date": "2026-12-01",
  "kv_namespaces": [{ "binding": "CUPONS" }]
}
```

## Os testes

```js cupons.spec.js
import { env, exports } from "cloudflare:workers";
import { createExecutionContext, waitOnExecutionContext } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import worker from "./index.js";

const pedir = (busca) => exports.default.fetch("https://loja.exemplo/" + busca);

beforeEach(() => env.CUPONS.put("NATAL", JSON.stringify({ desconto: 10, usos: 0, maximo: 2 })));

describe("cupons", () => {
  it("dá o desconto, mesmo com letra minúscula", async () => {
    const r = await pedir("?cupom=natal");
    expect(r.status).toBe(200);
    expect(await r.json()).toEqual({ desconto: 10 });
  });
  it("recusa quem esqueceu o cupom", async () => {
    expect((await pedir("")).status).toBe(400);
  });
  it("esgota depois do máximo", async () => {
    await pedir("?cupom=NATAL");
    await pedir("?cupom=NATAL");
    expect((await pedir("?cupom=NATAL")).status).toBe(410);
  });
  it("anota o último cupom depois de responder", async () => {
    const ctx = createExecutionContext();
    await worker.fetch(new Request("https://loja.exemplo/?cupom=NATAL"), env, ctx);
    await waitOnExecutionContext(ctx);               // espera o que está no waitUntil
    expect(await env.CUPONS.get("ultimo")).toBe("NATAL");
  });
});
```

```text npx vitest run

 ✓ cupons.spec.js > cupons > dá o desconto, mesmo com letra minúscula
 ✓ cupons.spec.js > cupons > recusa quem esqueceu o cupom
 ✓ cupons.spec.js > cupons > esgota depois do máximo
 ✓ cupons.spec.js > cupons > anota o último cupom depois de responder

 Test Files  1 passed (1)
      Tests  4 passed (4)
```

O último teste precisa do `waitOnExecutionContext`. Sem ele, a conferência correria antes de a [tarefa do `waitUntil`](/conceitos/waituntil) terminar.

## Quando um teste pega um erro

Vamos estragar o código de propósito, trocando `>=` por `>`:

```text o mesmo comando, com o código errado
 ✓ cupons.spec.js > cupons > dá o desconto, mesmo com letra minúscula
 ✓ cupons.spec.js > cupons > recusa quem esqueceu o cupom
 × cupons.spec.js > cupons > esgota depois do máximo
 ✓ cupons.spec.js > cupons > anota o último cupom depois de responder
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
AssertionError: expected 200 to be 410 // Object.is equality
      Tests  1 failed | 3 passed (4)
```

Um cupom usado três vezes, em vez de duas. No olho, `>` e `>=` são quase iguais. O teste **viu a diferença**.

## O que testar

```ramos
Por onde começar?
Pense no que dói se quebrar
O dinheiro: desconto, frete, total -> primeiro
Quem pode ver o quê -> logo depois
As respostas de erro: 400, 404, 410 -> junto
O texto exato de uma mensagem -> não vale a pena
```

## Os três níveis

| Nível | Ferramenta | Confere |
| --- | --- | --- |
| Uma função sua | Vitest puro | A conta |
| O Worker inteiro | Vitest com o plugin | Pedido, bindings, resposta |
| O sistema no ar | Um pedido a uma versão de testes | Domínio, segredos, cache |

O [Workers Cache](/conceitos/cache-dentro-do-worker) e as regras do domínio não existem nos testes locais. Eles só aparecem no terceiro nível.

> [!nao] Falsifique o mundo de fora
>
> Um teste não deve chamar a API de pagamento de verdade: ela muda, cai e cobra. Troque o `fetch` por uma resposta combinada, e teste também a resposta **ruim**, com erro 500 e com demora.

> [!atencao] Teste verde não é prova de tudo
>
> Este cupom ainda tem um defeito que os testes não mostram. Duas pessoas usando no mesmo segundo leem o mesmo número, e as duas ganham. O KV não resolve isso; um [Durable Object](/conceitos/durable-objects) resolve. Pense também em **pedidos ao mesmo tempo**.
