> [!definicao]
>
> Todo pedido HTTP chega como um objeto **Request**, e toda resposta sai como **Response**. São padrões da web, iguais em qualquer navegador. **NextRequest** e **NextResponse** são esses mesmos objetos com alguns atalhos.

> [!analogia] Pacote com etiqueta
>
> Um pacote chega ao balcão. Por fora há a **etiqueta**: remetente, endereço, observações. Por dentro, a encomenda. O atendente lê a etiqueta quantas vezes quiser. A caixa, ele abre **uma vez**. Depois ele monta o pacote de volta, com outra etiqueta. O `NextRequest` é um leitor de etiquetas melhor.

```animacao
pacote-com-etiqueta-nextjs
```

## As partes de um pedido

| Você quer | Escreva |
| --- | --- |
| O que vem depois do `?` | `request.nextUrl.searchParams.get("q")` |
| Só o caminho | `request.nextUrl.pathname` |
| Um cookie | `request.cookies.get("mesa")?.value` |
| Um cabeçalho | `request.headers.get("accept-language")` |
| O corpo, em JSON | `await request.json()` |
| O corpo, de um formulário | `await request.formData()` |

Uma busca que usa três deles:

```ts app/api/busca/route.ts
import { NextResponse, type NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  const termo = request.nextUrl.searchParams.get("q") ?? "";
  const pagina = Number(request.nextUrl.searchParams.get("pagina") ?? 1);
  const ultima = request.cookies.get("ultima-busca")?.value ?? "nenhuma";

  const resposta = NextResponse.json({ termo, pagina, ultima });
  resposta.cookies.set("ultima-busca", termo, { httpOnly: true, sameSite: "lax", maxAge: 3600 });
  resposta.headers.set("Cache-Control", "private, no-store");
  return resposta;
}
```

```bash
curl -s -i -b "ultima-busca=feijoada" "http://localhost:3000/api/busca?q=caju&pagina=2" \
  | grep -iE "^(set-cookie|cache-control|\{)"
```

```text
cache-control: private, no-store
set-cookie: ultima-busca=caju; Path=/; Expires=Sun, 27 Dec 2026 19:02:43 GMT; Max-Age=3600; HttpOnly; SameSite=lax
{"termo":"caju","pagina":2,"ultima":"feijoada"}
```

`private, no-store` avisa que a resposta é daquela pessoa e que ninguém no caminho deve guardá-la.

## O que o NextResponse faz a mais

| Método | Faz |
| --- | --- |
| `NextResponse.json(dados)` | Responde JSON. Igual a `Response.json` |
| `NextResponse.redirect(url)` | Manda o navegador para outro endereço |
| `NextResponse.rewrite(url)` | Mostra outra página sem mudar o endereço |
| `NextResponse.next()` | “Pode seguir”. Só no [proxy](/conceitos/proxy-no-nextjs) |

O redirecionamento pede um endereço completo. Monte-o a partir do atual:

```ts app/api/sair/route.ts
import { NextResponse, type NextRequest } from "next/server";

export async function POST(request: NextRequest) {
  const resposta = NextResponse.redirect(new URL("/entrar", request.url), 303);
  resposta.cookies.delete("sessao");
  return resposta;
}
```

Usamos o status **303**, que diz “agora faça um GET”. Sem ele, o padrão é 307, que repete o **mesmo método**: o navegador faria um POST em `/entrar`.

## O corpo só abre uma vez

```ts app/api/eco/route.ts
export async function POST(request: Request) {
  const copia = request.clone(); // antes de ler

  const texto = await request.text();
  const dados = await copia.json();

  let segunda = "leu de novo";
  try {
    await request.text();
  } catch {
    segunda = "não dá para ler de novo";
  }
  return Response.json({ letras: texto.length, dados, segunda });
}
```

```bash
curl -s -X POST -d '{"prato":"caju"}' http://localhost:3000/api/eco
```

```text
{"letras":16,"dados":{"prato":"caju"},"segunda":"não dá para ler de novo"}
```

O corpo chega como um fluxo: passou, acabou. O caso comum é conferir a assinatura de um [webhook](/conceitos/webhooks-no-nextjs), que precisa do texto original.

## Request ou NextRequest?

> [!sim] Comece pelo padrão
>
> Use `Request` e `Response`. Eles bastam para receber e devolver JSON, e o código funciona fora do Next.js também. Troque por `NextRequest` quando precisar de `nextUrl` ou `cookies`.

> [!nao] Montar cabeçalhos copiando os do pedido
>
> `new Response(corpo, { headers: request.headers })` devolve ao navegador coisas que não são dele, como cookies e chaves. Escreva só os cabeçalhos que você quer.

> [!atencao] Dois jeitos de ler cookies
>
> `request.cookies` e `await cookies()`, de `next/headers`, dão o mesmo valor num Route Handler. O segundo funciona também em páginas e ações. Escolha um e mantenha o projeto igual.
