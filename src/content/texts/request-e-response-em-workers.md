> [!definicao]
>
> Todo Worker recebe um **`Request`** (o pedido) e devolve um **`Response`** (a resposta). São os mesmos objetos do `fetch` do navegador. Quem já usou um, usa o outro.

> [!analogia] O bilhete por baixo da porta
>
> O pedido é um papel com endereço, assunto e, às vezes, uma folha anexa. Você pode ler o envelope quantas vezes quiser. **O anexo está escrito a giz**: na primeira leitura, ele some. Vai precisar duas vezes? Copie antes.

```animacao
anexo-a-giz-cloudflare
```

## O que dá para ler do pedido

```js index.js
export default {
  async fetch(request) {
    const url = new URL(request.url);

    if (url.pathname === "/ver") {
      return Response.json({
        metodo: request.method,
        caminho: url.pathname,
        busca: Object.fromEntries(url.searchParams),
        idioma: request.headers.get("accept-language"),
      });
    }

    if (url.pathname === "/duas-vezes") {
      const copia = request.clone();                 // copia ANTES de ler
      const texto = await request.text();
      const tamanho = (await copia.arrayBuffer()).byteLength;
      return new Response(`${texto} (${tamanho} bytes)\n`);
    }

    if (url.pathname === "/erro") {
      await request.text();
      try { await request.text(); } catch (e) { return new Response(e.message.split(".")[0] + "\n", { status: 500 }); }
    }

    if (url.pathname === "/antigo") return Response.redirect(url.origin + "/novo", 301);
    return new Response("nada aqui\n", { status: 404 });
  },
};
```

```text um pedido de cada tipo
{"metodo":"GET","caminho":"/ver","busca":{"cor":"azul","p":"2"},"idioma":"pt-BR"}
bom dia (7 bytes)
Body has already been used
301
```

"Bom dia" tem 7 letras e 7 bytes. Com acento os números diferem: "olá" tem 3 letras e 4 bytes.

## Maneiras de responder

| Quero devolver | Escreva |
| --- | --- |
| Texto | `new Response("oi")` |
| JSON | `Response.json({ ok: true })` |
| Uma página | `new Response(html, { headers: { "content-type": "text/html; charset=utf-8" } })` |
| Um erro | `new Response("proibido", { status: 403 })` |
| Outro endereço | `Response.redirect(novo, 302)` |
| Nada | `new Response(null, { status: 204 })` |

Sem o `content-type`, o navegador mostra o seu HTML **como texto puro**. É o engano mais comum do primeiro dia.

## Mudar a resposta de outro servidor

Quando o Worker busca algo, os cabeçalhos do que chegou estão **travados**. Crie uma resposta nova a partir da antiga:

```js cabecalhos.mjs
const chegou = Response.json({ preco: 10 }, { headers: { "x-powered-by": "PHP/7.4" } });

const nova = new Response(chegou.body, chegou);   // mesmo corpo, cabeçalhos editáveis
nova.headers.set("x-frame-options", "DENY");
nova.headers.delete("x-powered-by");

console.log("antes: ", [...chegou.headers.keys()].join(", "));
console.log("depois:", [...nova.headers.keys()].join(", "));
```

```text rodando no Node, que tem os mesmos objetos
antes:  content-type, x-powered-by
depois: content-type, x-frame-options
```

O corpo é **passado adiante**, sem ser lido. Uma resposta de 2 GB atravessa sem ocupar a memória do Worker.

## O que a Cloudflare acrescenta

O campo `request.cf` só existe nos Workers:

| Campo | Exemplo | Uso |
| --- | --- | --- |
| `request.cf.country` | `"BR"` | Escolher idioma ou moeda |
| `request.cf.timezone` | `"America/Recife"` | Mostrar a hora certa |
| `request.cf.colo` | `"SJC"` | Saber qual centro de dados atendeu |
| `request.cf.tlsVersion` | `"TLSv1.3"` | Conferir a conexão |

O IP da pessoa vem no cabeçalho `CF-Connecting-IP`. No `wrangler dev`, esses valores são **inventados**.

```ramos
Preciso do corpo do pedido
Pense no que vem nele
JSON -> await request.json(), dentro de um try
Formulário ou arquivo -> await request.formData()
Um arquivo grande, só para guardar -> passe request.body direto
Vou reenviar o pedido a outro servidor -> não leia; use fetch(request)
```

> [!nao] Cookies são cabeçalhos
>
> Não existe `request.cookies`. Leia com `request.headers.get("cookie")` e separe, ou use o [Hono](/conceitos/hono-em-workers), que já faz isso. Para mandar dois cookies, use `headers.append("set-cookie", ...)` duas vezes: com `set`, o segundo apaga o primeiro.

> [!atencao] Todo pedido é suspeito
>
> O endereço, os cabeçalhos e o corpo são escritos por quem chama, e podem dizer qualquer coisa. Confira tipo, tamanho e valores antes de usar. Vale também para o que parece vir da sua própria página.
