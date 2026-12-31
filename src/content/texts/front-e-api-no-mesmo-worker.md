> [!definicao]
>
> Um Worker pode ter **arquivos** e **código** ao mesmo tempo. Quando chega um pedido, a Cloudflare procura **primeiro um arquivo** com aquele nome. Se não achar, chama o seu código. Assim, a página e a API ficam no **mesmo endereço** e sobem no mesmo deploy.

> [!analogia] A loja com oficina no fundo
>
> O cliente entra por **uma porta só**. O que está na prateleira ele pega e leva. O conserto vai para a oficina, lá atrás. Quem está na prateleira não incomoda o mecânico, e o cliente não precisa saber de um segundo endereço.

```animacao
loja-com-oficina-cloudflare
```

## Quem atende o quê

**Um pedido chega**

```fluxo
Existe um arquivo com esse nome? Entrega, sem rodar código
Não existe? O fetch do seu Worker é chamado
O código responde a API
O que o código não conhece recebe um 404
```

## Um mural de recados completo

```html publico/index.html
<!doctype html>
<title>Mural</title>
<h1>Mural de recados</h1>
<form id="f"><input name="texto" required /><button>Enviar</button></form>
<ul id="lista"></ul>
<script type="module" src="/mural.js"></script>
```

```js publico/mural.js
const lista = document.querySelector("#lista");

async function mostrar() {
  const recados = await (await fetch("/api/recados")).json();
  lista.replaceChildren(...recados.map((r) => {
    const li = document.createElement("li");
    li.textContent = r;            // textContent não deixa o recado virar HTML
    return li;
  }));
}

document.querySelector("#f").addEventListener("submit", async (e) => {
  e.preventDefault();
  const texto = new FormData(e.target).get("texto");
  await fetch("/api/recados", { method: "POST", body: JSON.stringify({ texto }) });
  e.target.reset();
  mostrar();
});
mostrar();
```

Repare no `fetch("/api/recados")`: **não há endereço do servidor**. É o mesmo da página. Por isso não existe [CORS](/conceitos/same-origin-policy-e-cors), nem variável com a URL da API.

```js index.js
export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname !== "/api/recados") return Response.json({ erro: "não existe" }, { status: 404 });

    const recados = (await env.MURAL.get("recados", "json")) ?? [];
    if (request.method === "GET") return Response.json(recados);
    if (request.method !== "POST") return Response.json({ erro: "use GET ou POST" }, { status: 405 });

    const { texto } = await request.json().catch(() => ({}));
    if (typeof texto !== "string" || !texto.trim() || texto.length > 200)
      return Response.json({ erro: "escreva até 200 letras" }, { status: 400 });
    await env.MURAL.put("recados", JSON.stringify([...recados, texto.trim()].slice(-20)));
    return Response.json({ ok: true }, { status: 201 });
  },
};
```

```json wrangler.jsonc
{
  "name": "mural",
  "main": "index.js",
  "compatibility_date": "2026-12-01",
  "kv_namespaces": [{ "binding": "MURAL" }],
  "assets": {
    "directory": "./publico",
    "not_found_handling": "single-page-application",
    "run_worker_first": ["/api/*"]
  }
}
```

```text no computador, com o KV imitado
página:
<h1>Mural de recados</h1>
enviar um recado:
{"ok":true}
enviar vazio:
{"erro":"escreva até 200 letras"}
listar:
["Achei um guarda-chuva"]
```

O KV serve bem para aprender. Para muita gente gravando ao mesmo tempo, dois recados podem se atropelar, e o certo é um [banco D1](/conceitos/d1-sql-na-borda).

## Para que serve o run_worker_first

Com o modo de página única, quem **abre no navegador** um endereço que não é arquivo recebe o `index.html`. Isso vale até para a API. Veja o mesmo pedido, sem e com a linha:

```text abrindo /api/recados na barra de endereço
sem run_worker_first: text/html; charset=utf-8
com run_worker_first: application/json
```

O `fetch` da página funciona nos dois casos. Quem sofre sem a linha é o link de download, o retorno de um login externo e você, tentando abrir a API para olhar.

| Valor | Efeito |
| --- | --- |
| não escrever nada | Arquivo primeiro, código depois |
| `["/api/*"]` | O código atende primeiro **só** nesse caminho |
| `["/api/*", "!/api/docs/*"]` | O mesmo, menos a pasta de documentação |
| `true` | O código atende **tudo** primeiro, até imagem |

## Proteger uma parte dos arquivos

Arquivo entregue direto **não passa pelo seu código**. Se a pasta `/painel` só pode ser vista por quem entrou, o código precisa vir antes, e ele mesmo busca o arquivo com `env.ASSETS`:

```json trecho do wrangler.jsonc
{
  "assets": {
    "directory": "./publico",
    "binding": "ASSETS",
    "run_worker_first": ["/api/*", "/painel", "/painel/*"]
  }
}
```

```js trecho do index.js
if (pathname === "/painel" || pathname.startsWith("/painel/")) {
  const usuario = await quemEntrou(request, env);         // confere a sessão
  if (!usuario) return Response.redirect(new URL("/entrar", request.url), 302);
  return env.ASSETS.fetch(request);                       // só agora entrega o arquivo
}
```

Escreva os **dois** padrões, `/painel` e `/painel/*`. Para um painel só da equipe, o [Cloudflare Access](/conceitos/cloudflare-access) faz a porta sem código.

## Um Worker ou dois

```ramos
Separar a API?
Comece junto e separe com motivo
A API só atende este site -> um Worker só
A API atende também um aplicativo -> ainda pode ser um só
Outro time publica a API no ritmo dele -> dois, com service binding
```

Quando separar, o [service binding](/conceitos/service-bindings) liga os dois sem passar pela internet.

> [!nao] O pedido só conta quando acorda o código
>
> Uma visita ao mural carrega a página, o CSS e o JavaScript de graça. A chamada a `/api/recados` é **um** pedido do Worker. Com `run_worker_first: true`, todos os arquivos passam a contar, e no plano grátis eles param com erro **429** quando a cota do dia acaba (100 mil pedidos, em dezembro de 2026).

> [!atencao] Esconder o botão não protege a API
>
> Tirar o "Apagar" da tela não impede ninguém de chamar `/api/recados` direto. Toda permissão é conferida **no Worker**, a cada pedido. O front só deixa a tela mais agradável.
