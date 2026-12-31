> [!definicao]
>
> Um **encurtador** troca um endereço comprido por um curto, como `ir.exemplo.com.br/bolo`. A pessoa clica, o Worker procura o destino e manda o navegador para lá. Com o próprio domínio, o link leva a sua marca e não some se um serviço gratuito fechar.

> [!analogia] A placa "Saída 12"
>
> Na estrada, ninguém escreve o endereço completo da cidade na placa. "Saída 12" é curto, dá para ler correndo, e a placa **leva ao lugar**. Se a rua mudar, trocam o caminho depois da saída, e a placa continua igual.

```animacao
placa-saida-12-cloudflare
```

## As peças

**Um clique**

```fluxo
A pessoa abre /bolo
O Worker procura "bolo" no KV
Responde 302 com o destino
Depois da resposta, anota o clique no D1
```

O [KV](/conceitos/workers-kv) é bom aqui: lê muito rápido e grava pouco. Com o `cacheTtl` de 300 do código abaixo, a troca de um destino pode demorar até cinco minutos para valer em toda a rede. Para contar cliques, o KV não serve; por isso o D1.

## O código inteiro

```js index.js
const APELIDO = /^[a-z0-9-]{3,40}$/;
const RESERVADOS = new Set(["api", "admin", "robots.txt"]);

const igual = (a, b) => {
  const [x, y] = [a, b].map((t) => new TextEncoder().encode(t));
  return x.length === y.length && crypto.subtle.timingSafeEqual(x, y);
};

function sorteia() {
  const letras = "abcdefghjkmnpqrstuvwxyz23456789"; // sem i, l, o, 0 e 1
  return Array.from(crypto.getRandomValues(new Uint8Array(7)), (n) => letras[n % letras.length]).join("");
}

function valida(destino, proprio) {
  let url;
  try { url = new URL(destino); } catch { return "endereço inválido"; }
  if (url.protocol !== "https:") return "só aceito https";
  if (url.hostname === proprio) return "não aponte para o próprio encurtador";
  if (url.username || url.password) return "endereço com senha não pode";
  return null;
}

async function criar(pedido, env, url) {
  const chave = pedido.headers.get("authorization") ?? "";
  if (!igual(chave, `Bearer ${env.CHAVE}`)) return Response.json({ erro: "sem permissão" }, { status: 401 });

  const { destino, apelido = sorteia() } = await pedido.json();
  const erro = valida(destino, url.hostname);
  if (erro) return Response.json({ erro }, { status: 400 });
  if (!APELIDO.test(apelido) || RESERVADOS.has(apelido)) {
    return Response.json({ erro: "apelido não permitido" }, { status: 400 });
  }
  if (await env.LINKS.get(apelido)) return Response.json({ erro: "apelido em uso" }, { status: 409 });

  await env.LINKS.put(apelido, destino);
  return Response.json({ curto: `${url.origin}/${apelido}`, destino }, { status: 201 });
}

export default {
  async fetch(pedido, env, ctx) {
    const url = new URL(pedido.url);
    if (pedido.method === "POST" && url.pathname === "/api/links") return criar(pedido, env, url);

    const apelido = url.pathname.slice(1).toLowerCase();
    const destino = APELIDO.test(apelido) ? await env.LINKS.get(apelido, { cacheTtl: 300 }) : null;
    if (!destino) return new Response("Este link não existe.", { status: 404 });

    const dia = new Date().toISOString().slice(0, 10);
    ctx.waitUntil(
      env.DB.prepare(
        "INSERT INTO clique (apelido, dia, n) VALUES (?, ?, 1) ON CONFLICT DO UPDATE SET n = n + 1",
      ).bind(apelido, dia).run(),
    );
    return new Response(null, {
      status: 302,
      headers: { location: destino, "cache-control": "no-store" },
    });
  },
};
```

```sql migrations/0001_clique.sql
CREATE TABLE clique (
  apelido TEXT NOT NULL,
  dia     TEXT NOT NULL,
  n       INTEGER NOT NULL,
  PRIMARY KEY (apelido, dia)
) STRICT;
```

```json wrangler.jsonc
{
  "name": "encurtador",
  "main": "index.js",
  "compatibility_date": "2026-12-15",
  "kv_namespaces": [{ "binding": "LINKS", "id": "links" }],
  "d1_databases": [
    { "binding": "DB", "database_name": "cliques", "database_id": "cliques", "migrations_dir": "migrations" }
  ]
}
```

## Usando

```text simulação local: criar e clicar
{"erro":"sem permissão"}  401
{"curto":"https://ir.exemplo.com.br/bolo","destino":"https://loja.exemplo.com.br/bolos/bolo-de-cenoura?tamanho=2kg"}  201
{"erro":"apelido em uso"}  409
{"erro":"só aceito https"}  400
-- cliques
/bolo  302  https://loja.exemplo.com.br/bolos/bolo-de-cenoura?tamanho=2kg
/BOLO  302  https://loja.exemplo.com.br/bolos/bolo-de-cenoura?tamanho=2kg
/bolo  302  https://loja.exemplo.com.br/bolos/bolo-de-cenoura?tamanho=2kg
/nada-aqui  404  
```

```text simulação local: a contagem
{"apelido":"bolo","n":3}
```

## Decisões que parecem detalhe

- **302, e não 301.** O 301 é permanente: o navegador guarda e **nunca mais pergunta**. Você perderia a contagem e a chance de trocar o destino.
- **`waitUntil`.** O clique é anotado depois da resposta. A pessoa não espera o banco.
- **Sem letras parecidas** no sorteio. Alguém vai ditar o link por telefone.
- **Sem IP na tabela.** Contar por dia responde o que importa e não guarda dado de ninguém.

> [!nao] Encurtador aberto vira arma
>
> Se qualquer um puder criar links, golpistas usam o **seu** domínio para esconder página falsa, e o seu domínio cai em listas de bloqueio. Por isso a chave, o `https` obrigatório e, em uso público, um [Turnstile](/conceitos/turnstile) mais uma revisão dos destinos.

## Quanto aguenta de graça

Em dezembro de 2026, o plano grátis dava 100 mil pedidos por dia ao Worker e 100 mil leituras ao KV, com 1.000 gravações. Para o D1, eram 100 mil linhas gravadas por dia, e cada clique grava uma ou duas. Passou disso, troque a contagem pelo [Analytics Engine](/conceitos/analytics-engine).

Tem uma lista **fixa** de redirecionamentos e não precisa contar? [Bulk Redirects](/conceitos/redirecionar-em-massa) faz sem código.

> [!atencao] Curto e com dono
>
> KV para achar, 302 para mandar, D1 para contar e chave para criar.
