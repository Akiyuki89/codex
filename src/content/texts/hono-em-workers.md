> [!definicao]
>
> O **Hono** é um framework para escrever APIs e sites em Workers. Ele cuida das partes repetidas, como **separar rotas**, ler parâmetros e tratar erros. É pequeno e usa os mesmos `Request` e `Response` que você já conhece.

> [!analogia] A marcenaria com gabaritos
>
> Dá para cortar cada prateleira medindo com a trena. O marceneiro experiente faz **gabaritos**: encosta a madeira, risca e corta. A madeira é a mesma. Sobra tempo para o que é diferente em cada móvel.

```animacao
gabarito-do-marceneiro-cloudflare
```

## Uma API de tarefas

```js index.js
import { Hono } from "hono";
import { HTTPException } from "hono/http-exception";

const app = new Hono();

app.use("*", async (c, next) => {                       // roda em volta de toda rota
  const inicio = c.req.method + " " + c.req.path;
  await next();
  console.log(inicio, "->", c.res.status);
});

app.use("/tarefas/*", async (c, next) => {              // porteiro só destas rotas
  if (c.req.header("x-chave") !== c.env.CHAVE) throw new HTTPException(401, { message: "falta a chave" });
  await next();
});

app.get("/", (c) => c.text("API de tarefas"));

app.get("/tarefas/:id", async (c) => {
  const tarefa = await c.env.DADOS.get("t:" + c.req.param("id"), "json");
  return tarefa ? c.json(tarefa) : c.json({ erro: "não existe" }, 404);
});

app.put("/tarefas/:id", async (c) => {
  const { titulo } = await c.req.json();
  if (typeof titulo !== "string" || !titulo.trim()) throw new HTTPException(400, { message: "título vazio" });
  const tarefa = { id: c.req.param("id"), titulo: titulo.trim(), feita: false };
  await c.env.DADOS.put("t:" + tarefa.id, JSON.stringify(tarefa));
  return c.json(tarefa, 201);
});

app.notFound((c) => c.json({ erro: "endereço não existe" }, 404));
app.onError((e, c) => c.json({ erro: e instanceof HTTPException ? e.message : "erro interno" }, e.status ?? 500));

export default app;
```

```json wrangler.jsonc
{
  "name": "tarefas",
  "main": "index.js",
  "compatibility_date": "2026-12-01",
  "kv_namespaces": [{ "binding": "DADOS" }]
}
```

```text seis chamadas e o registro
API de tarefas (200)
{"erro":"falta a chave"} (401)
{"id":"1","titulo":"comprar tinta","feita":false} (201)
{"id":"1","titulo":"comprar tinta","feita":false} (200)
{"erro":"título vazio"} (400)
{"erro":"endereço não existe"} (404)
-- registro --
GET / -> 200
GET /tarefas/1 -> 401
PUT /tarefas/1 -> 201
GET /tarefas/1 -> 200
PUT /tarefas/2 -> 400
GET /nada -> 404
```

O código das rotas ficou só com o que é **delas**. A chave, o registro e o formato dos erros estão escritos uma vez.

## O `c` da função

`c` é o **contexto**: tudo sobre aquele pedido.

| Escreva | Para |
| --- | --- |
| `c.req.param("id")` | Um pedaço do endereço |
| `c.req.query("p")` | O que vem depois do `?` |
| `c.req.json()` | O corpo em JSON |
| `c.env.DADOS` | Um [binding](/conceitos/bindings-dos-workers) |
| `c.executionCtx.waitUntil(...)` | [Trabalho depois da resposta](/conceitos/waituntil) |
| `c.set("usuario", u)` e `c.get("usuario")` | Passar um dado do middleware para a rota |

O `c.set` resolve o problema da variável global: o valor vive **só naquele pedido**.

## Middleware, a cebola

**Uma chamada a /tarefas/1**

```fluxo
Entra no middleware de registro
Entra no middleware da chave
Roda a função da rota
Sai pelo middleware da chave
Sai pelo middleware de registro, que anota o código
```

O que vem antes do `await next()` roda na ida, e o que vem depois roda na volta. Se um middleware lança um erro, a rota nem chega a rodar.

O Hono traz vários prontos: `cors`, `secureHeaders`, `basicAuth`, `jwt`, `bodyLimit`, `etag`. Importe só o que usar.

## Dividir em arquivos

```js trecho de index.js
import tarefas from "./tarefas.js";
import clientes from "./clientes.js";

app.route("/tarefas", tarefas);
app.route("/clientes", clientes);
```

Cada arquivo cria o próprio `new Hono()` e exporta. A partir de umas dez rotas, isso evita um arquivo de mil linhas.

```ramos
Hono é para o meu caso?
Olhe o que você vai construir
Uma API -> sim
Uma API e umas páginas prontas no servidor -> sim, ele também devolve HTML
Um site com muitas telas e interação -> um framework de site, como Astro ou React Router
Um porteiro de dez linhas na frente de outro servidor -> um Worker puro
```

> [!nao] O mesmo código em outros lugares
>
> Um aplicativo Hono roda também no Node, no Deno e no Bun, trocando poucas linhas na partida. O que prende o projeto à Cloudflare são os **bindings**, e não o framework.

> [!atencao] Não devolva o erro cru
>
> O `onError` do exemplo mostra a mensagem só quando **você** criou o erro. Nos outros casos responde "erro interno" e guarda o detalhe no registro. Um erro de banco na tela conta para o mundo o nome das suas tabelas.
