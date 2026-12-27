> [!definicao]
>
> O **proxy** é uma função que roda **antes** de a página ser escolhida. Ela vê o pedido e decide: deixar passar, mandar para outro lugar ou responder ali mesmo.

> [!analogia] A portaria do prédio
>
> Todo mundo que entra passa pela **portaria**. O porteiro olha o crachá e aponta o elevador, ou diz que a reunião mudou de prédio. Leva dois segundos. Ele não abre a sua mala nem telefona para dez pessoas, porque a fila cresceria. E cada sala importante ainda tem a **própria fechadura**.

```animacao
portaria-do-predio-nextjs
```

## O primeiro proxy

O arquivo fica na **raiz**, ao lado da pasta `app` (ou dentro de `src`, se você a usa):

```ts proxy.ts
import { NextResponse, type NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const temSessao = request.cookies.has("sessao");

  if (!temSessao) {
    const entrar = new URL("/entrar", request.url);
    entrar.searchParams.set("voltar", request.nextUrl.pathname);
    return NextResponse.redirect(entrar);
  }

  return NextResponse.next(); // pode seguir
}

export const config = {
  matcher: "/conta/:caminho*",
};
```

```bash
curl -s -o /dev/null -w "%{http_code} %{redirect_url}\n" http://localhost:3000/conta/pedidos
curl -s -o /dev/null -w "%{http_code}\n" -b "sessao=abc" http://localhost:3000/conta/pedidos
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000/
```

```text
307 http://localhost:3000/entrar?voltar=%2Fconta%2Fpedidos
200
200
```

Sem o cookie, a pessoa vai para a entrada, e o endereço guarda para onde ela queria ir. A página inicial não está no `matcher`, então o proxy nem rodou.

## Escolher onde ele roda

Sem `matcher`, o proxy roda em **todo** pedido, inclusive CSS, JavaScript e imagens. É comum bloquear o próprio estilo do site sem querer.

| `matcher` | Pega |
| --- | --- |
| `"/conta"` | Só `/conta` |
| `"/conta/:caminho*"` | `/conta` e tudo dentro |
| `["/conta/:caminho*", "/admin/:caminho*"]` | As duas áreas |
| `"/((?!api\|_next/static\|_next/image\|favicon.ico).*)"` | Tudo, menos API e arquivos |

O valor precisa estar **escrito** ali. O Next.js o lê durante o build e ignora variáveis.

## Passar um recado para a página

O proxy pode acrescentar um cabeçalho ao **pedido**, e a página o lê com `headers()`:

```ts exemplos/recado.ts
import { NextResponse, type NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const cabecalhos = new Headers(request.headers);
  cabecalhos.set("x-caminho", request.nextUrl.pathname);
  return NextResponse.next({ request: { headers: cabecalhos } });
}
```

Atenção à forma: `{ request: { headers } }` manda para a **página**. `{ headers }`, sozinho, manda para o **navegador**, e pode vazar o que era interno.

## O que não fazer nele

> [!nao] Consultar o banco
>
> O proxy segura todos os pedidos daquele endereço. Uma consulta de 200 ms atrasa cada clique em 200 ms. Leia o cookie, confira a assinatura dele e siga.

> [!nao] Confiar só nele
>
> Ele viu que **existe** um cookie, e não que a pessoa pode ver aquele pedido. Se alguém mudar o `matcher`, a proteção some sem aviso. Confira de novo [perto dos dados](/conceitos/data-access-layer).

> [!nao] Usar cache dentro dele
>
> `"use cache"` e `"use server"` não têm efeito no proxy, e as opções de cache do `fetch` também não.

## Se o seu projeto tem middleware.ts

O nome mudou na versão 16, porque “middleware” confundia com o do Express. Renomeie o arquivo para `proxy.ts` e a função para `proxy`, ou deixe o comando fazer:

```bash
npx @next/codemod@16.5.3 middleware-to-proxy .
```

O proxy roda em **Node.js**. A opção `runtime` não existe mais nele.

> [!atencao] Um arquivo só
>
> Cada projeto tem um único `proxy.ts`. Quando ele crescer, separe em funções, uma por arquivo, e chame-as em ordem ali dentro.
>
> Uploads grandes também merecem cuidado: com o proxy ligado, o Next.js guarda o corpo na memória e corta o que passar de 10 MB. Deixe essas rotas fora do `matcher`.
