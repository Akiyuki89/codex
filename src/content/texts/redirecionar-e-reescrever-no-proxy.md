> [!definicao]
>
> Há dois jeitos de levar a pessoa a outra página. **Redirecionar** (*redirect*) diz ao navegador: “vá para lá”. **Reescrever** (*rewrite*) troca a página **por dentro**, sem contar a ninguém.

> [!analogia] “Mudamos” e a telefonista
>
> A loja mudou. Na porta antiga há um cartaz: **“mudamos para a rua 8”**. Você lê, anda até lá e passa a saber o endereço novo. Isso é redirecionar. Agora, você liga para a empresa e a telefonista **transfere** para o setor certo. Você discou um número só e nem soube quem atendeu. Isso é reescrever.

```animacao
cartaz-ou-telefonista-nextjs
```

## Comparar os dois

```ts proxy.ts
import { NextResponse, type NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === "/cardapio-antigo") {
    return NextResponse.redirect(new URL("/cardapio", request.url), 308);
  }

  if (pathname === "/cardapio") {
    return testeDoCardapio(request);
  }
}

function testeDoCardapio(request: NextRequest) {
  const guardada = request.cookies.get("versao")?.value;
  const versao = guardada ?? (Math.random() < 0.5 ? "a" : "b");

  const resposta = NextResponse.rewrite(new URL(`/cardapio/${versao}`, request.url));
  if (!guardada) resposta.cookies.set("versao", versao, { maxAge: 60 * 60 * 24 * 30 });
  return resposta;
}

export const config = {
  matcher: ["/cardapio-antigo", "/cardapio"],
};
```

As duas versões são páginas comuns:

```tsx app/cardapio/[versao]/page.tsx
export function generateStaticParams() {
  return [{ versao: "a" }, { versao: "b" }];
}

export default async function Page({ params }: PageProps<"/cardapio/[versao]">) {
  const { versao } = await params;
  return <h1>{versao === "a" ? "Nosso cardápio" : "Está com fome?"}</h1>;
}
```

```bash
curl -s -o /dev/null -w "%{http_code} %{redirect_url}\n" http://localhost:3000/cardapio-antigo
curl -s -b "versao=a" http://localhost:3000/cardapio | grep -o "<h1>[^<]*"
curl -s -b "versao=b" http://localhost:3000/cardapio | grep -o "<h1>[^<]*"
```

```text
308 http://localhost:3000/cardapio
<h1>Nosso cardápio
<h1>Está com fome?
```

No primeiro, o navegador recebe um 308 e faz **outro** pedido. Nos outros, a barra mostra `/cardapio` nos dois casos, e a página é diferente.

## Por que guardar o sorteio

Isso é um **teste A/B**: metade das pessoas vê um título, metade vê outro, e você mede qual funciona. Sem o cookie, a pessoa sortearia de novo a cada visita e veria o título piscar entre dois textos.

As duas páginas continuam **prontas no build**. Só a escolha acontece na hora.

## Qual escolher

| Situação | Use |
| --- | --- |
| A página mudou de endereço | `redirect` com 308 |
| Falta entrar na conta | `redirect` com 307 |
| Teste A/B, idioma, cliente por subdomínio | `rewrite` |
| Parte do site ainda mora no sistema antigo | `rewrite` |
| A regra é fixa e não olha o pedido | [`next.config.ts`](/conceitos/regras-de-rota-no-next-config) |

O status **307** é temporário. O **308** é definitivo, e o navegador **decora**. Comece com 307 e troque quando tiver certeza.

## O laço sem fim

```ts
export function proxy(request: NextRequest) {
  if (!request.cookies.has("sessao")) {
    return NextResponse.redirect(new URL("/entrar", request.url)); // e em /entrar?
  }
}
```

Sem `matcher`, esta regra vale também para `/entrar`. A pessoa sem sessão vai para `/entrar`, que manda para `/entrar`, e o navegador desiste com “redirecionamentos demais”. Tire do `matcher` a página de destino.

> [!nao] Esconder uma página com rewrite
>
> `/cardapio/b` continua aberta para quem digitar o endereço. Reescrever arruma a vitrine, não tranca a porta.

> [!atencao] O buscador vê endereços
>
> Com reescrita, o mesmo texto pode aparecer em dois endereços. Declare o oficial com `alternates.canonical`, nos [metadados](/conceitos/metadata-no-nextjs).
