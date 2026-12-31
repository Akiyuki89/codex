> [!definicao]
>
> Há três jeitos de um pedido chegar ao seu Worker. O **`workers.dev`** é o endereço de testes. O **Custom Domain** (domínio próprio) usa um endereço seu, e o Worker **é** o site. A **Route** (rota) põe o Worker **na frente** de um servidor que já existe.

> [!analogia] A recepcionista e o dono da loja
>
> Na loja pequena, **o dono atende** quem entra: é o Custom Domain. No prédio grande, uma **recepcionista** olha cada visita, resolve algumas e manda as outras ao andar certo: é a Route. A recepcionista sem prédio atrás dela não faz sentido.

```animacao
dono-e-recepcionista-cloudflare
```

## Qual escolher

| | `workers.dev` | Custom Domain | Route |
| --- | --- | --- | --- |
| Endereço | `horta.nome.workers.dev` | `horta.exemplo.com.br` | `exemplo.com.br/api/*` |
| Existe um servidor atrás | Não | Não | **Sim**, em geral |
| DNS e certificado | Prontos | **Criados sozinhos** | O registro já precisa existir, com proxy ligado |
| Pega só um caminho | Não | Não | Sim |
| Regras do seu domínio valem | Não | Sim | Sim |
| Para produção | Não | Sim | Sim |

## Custom Domain

```json trecho do wrangler.jsonc
{
  "workers_dev": false,
  "routes": [{ "pattern": "horta.exemplo.com.br", "custom_domain": true }]
}
```

No próximo `deploy`, a Cloudflare cria o registro de DNS e o certificado. O domínio precisa estar **ativo na sua conta**, e aquele nome não pode ter um registro CNAME antigo. O passo a passo está em [domínio próprio em Workers](/conceitos/dominio-proprio-em-workers).

## Route

```json trecho do wrangler.jsonc
{
  "routes": [
    { "pattern": "exemplo.com.br/api/*", "zone_name": "exemplo.com.br" },
    { "pattern": "www.exemplo.com.br/api/*", "zone_name": "exemplo.com.br" }
  ]
}
```

Dentro do Worker, `fetch(request)` **segue para o servidor de trás**. É assim que se faz um porteiro:

```js trecho
export default {
  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/api/interno")) return new Response("não", { status: 403 });
    return fetch(request);          // continua até o servidor de sempre
  },
};
```

## Quem ganha quando duas rotas servem

As regras da documentação de dezembro de 2026, num programa que você pode mexer:

```js rotas.mjs
const rotas = [
  ["exemplo.com.br/*", "site"],
  ["exemplo.com.br/api/*", "api"],
  ["exemplo.com.br/api/publico*", null],             // sem Worker: vai direto ao servidor
  ["*.exemplo.com.br/*", "subdominios"],
];
const vira = (p) => new RegExp("^" + p.split("*").map((s) => s.replace(/[.?]/g, "\\$&")).join(".*") + "$");
const fixos = (p) => p.replaceAll("*", "").length;   // mais letras fixas = mais específica

function escolher(url) {
  const alvo = url.replace(/^https?:\/\//, "");
  const [melhor] = rotas.filter(([p]) => vira(p).test(alvo)).sort((a, b) => fixos(b[0]) - fixos(a[0]));
  return melhor ? melhor[1] ?? "(sem Worker)" : "(nenhuma rota)";
}
for (const u of ["https://exemplo.com.br/", "https://exemplo.com.br/api/pedidos?p=2", "https://exemplo.com.br/api",
  "https://exemplo.com.br/api/publico.json", "https://loja.exemplo.com.br/x", "https://exemplo.com.br/API/pedidos"])
  console.log(u.padEnd(42), "->", escolher(u));
```

```text seis endereços
https://exemplo.com.br/                    -> site
https://exemplo.com.br/api/pedidos?p=2     -> api
https://exemplo.com.br/api                 -> site
https://exemplo.com.br/api/publico.json    -> (sem Worker)
https://loja.exemplo.com.br/x              -> subdominios
https://exemplo.com.br/API/pedidos         -> site
```

O programa é uma simplificação da regra "a mais específica vence". Repare em dois casos:

- `/api`, sem barra no fim, **não** casa com `/api/*`. Crie também a rota `exemplo.com.br/api`, se precisar.
- `/API/` com maiúsculas é **outro caminho**.

## O que o asterisco pode

| Modelo | Vale? |
| --- | --- |
| `exemplo.com.br/*` | Sim |
| `*.exemplo.com.br/*` | Sim, os subdomínios |
| `*exemplo.com.br/*` | Sim, o domínio e os subdomínios |
| `exemplo.com.br/*.jpg` | **Não**, asterisco no meio |
| `exemplo.com.br/?busca=*` | **Não**, sem parâmetros |

```ramos
O Worker não é chamado
Siga o caminho do pedido
O registro de DNS existe? -> crie, com a nuvem laranja
A nuvem está cinza -> a rota só vale com o proxy ligado
Existe outra rota mais específica -> ela ganha
O endereço tem ? no fim e a rota não termina em * -> acrescente o asterisco
```

> [!nao] Rota sem Worker é útil
>
> Uma rota pode apontar para **nenhum** Worker. Ela serve de exceção: "tudo em `/api/*` passa pelo Worker, menos `/api/publico*`". Assim você poupa pedidos e processamento.

> [!atencao] Dois Workers no mesmo domínio não se chamam pelo endereço
>
> Um `fetch` para uma **Route** do mesmo domínio não aciona o outro Worker, e pode acabar no servidor de trás ou em erro. Para conversar entre Workers, use [service bindings](/conceitos/service-bindings). Com Custom Domain, a chamada pelo endereço funciona.
