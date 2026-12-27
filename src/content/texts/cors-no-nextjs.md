> [!definicao]
>
> **CORS** é uma regra do **navegador**. Uma página de `cliente.com` só pode ler a resposta de `api.com` se `api.com` **autorizar**. A autorização é um cabeçalho na resposta.

> [!analogia] Lista de convidados
>
> A festa é num condomínio. Na portaria há uma **lista de convidados**. O motorista do aplicativo, que é cuidadoso, para e pergunta: “meu passageiro está na lista?”. Se não está, ele dá meia-volta. Mas quem vem **a pé** entra sem perguntar nada. O motorista é o navegador. Quem vem a pé é o `curl`.

```animacao
lista-de-convidados-nextjs
```

## Você precisa disto?

Se a página e a rota moram no **mesmo endereço**, não. `https://loja.com/pratos` chama `https://loja.com/api/pratos` sem CORS nenhum. Mudou o domínio, o subdomínio ou a porta, é outra **origem**.

E se for o contrário, a sua página lendo a API de outra empresa? Peça para eles autorizarem, ou busque pelo servidor, como um [BFF](/conceitos/nextjs-como-bff). Servidor não segue CORS.

## Autorizar alguns sites

```ts app/api/cardapio/route.ts
const PERMITIDOS = ["https://parceiro.com", "https://app.parceiro.com"];

function cabecalhos(request: Request) {
  const origem = request.headers.get("origin") ?? "";
  const headers = new Headers({ Vary: "Origin" });
  if (PERMITIDOS.includes(origem)) {
    headers.set("Access-Control-Allow-Origin", origem);
    headers.set("Access-Control-Allow-Methods", "GET, POST");
    headers.set("Access-Control-Allow-Headers", "Content-Type");
  }
  return headers;
}

export async function OPTIONS(request: Request) {
  return new Response(null, { status: 204, headers: cabecalhos(request) });
}

export async function GET(request: Request) {
  return Response.json(["Moqueca", "Tapioca"], { headers: cabecalhos(request) });
}
```

```bash
for origem in https://parceiro.com https://outro.com; do
  echo "== $origem"
  curl -s -i -H "Origin: $origem" http://localhost:3000/api/cardapio | grep -iE "^(HTTP|access-control|\[)"
done
```

```text
== https://parceiro.com
HTTP/1.1 200 OK
access-control-allow-headers: Content-Type
access-control-allow-methods: GET, POST
access-control-allow-origin: https://parceiro.com
["Moqueca","Tapioca"]
== https://outro.com
HTTP/1.1 200 OK
["Moqueca","Tapioca"]
```

Repare no segundo caso: a resposta **veio inteira**. Quem se recusa a mostrá-la à página é o navegador, porque faltou a autorização.

## O pedido que vem antes

Quando a página manda JSON, ou um cabeçalho como `Authorization`, o navegador pergunta antes: “posso?”. É um pedido **OPTIONS**, chamado de *preflight*. Só depois vai o pedido de verdade.

**Um POST com JSON**

```fluxo
Navegador envia OPTIONS
Servidor responde quais origens, métodos e cabeçalhos aceita
Navegador confere
Navegador envia o POST
```

Se você não exportar `OPTIONS`, o Next.js responde sozinho com a lista de métodos, mas **sem** a autorização. O navegador bloqueia do mesmo jeito.

## Várias rotas de uma vez

Repetir isso em cada arquivo cansa. Com **uma** origem fixa, o `next.config.ts` resolve:

```ts next.config.ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  async headers() {
    return [
      {
        source: "/api/publica/:caminho*",
        headers: [{ key: "Access-Control-Allow-Origin", value: "https://parceiro.com" }],
      },
    ];
  },
};

export default nextConfig;
```

Com várias origens, a conferência precisa de código. Faça-a numa função compartilhada ou no [proxy](/conceitos/proxy-no-nextjs).

## Erros comuns

> [!nao] Liberar tudo com asterisco
>
> `Access-Control-Allow-Origin: *` serve para dado público, como uma lista de feriados. Com cookie de login, o navegador nem aceita o asterisco.

> [!nao] Devolver a origem que chegou, sem conferir
>
> Copiar o `Origin` para a resposta é o mesmo que liberar todos, inclusive com cookies.

> [!atencao] CORS não é cadeado
>
> Ele protege a **pessoa** que está no navegador. Um script lê a sua API sem ligar para isso. Quem protege a API é a autenticação.
