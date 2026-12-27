> [!definicao]
>
> Toda resposta HTTP começa com um **código**: 200 para “deu certo”, 404 para “não existe”. Ele vai na **primeira linha**. Depois que ela sai, não há como corrigir.

> [!analogia] O envelope já lacrado
>
> Você escreve por fora do envelope “**boas notícias**”, lacra e entrega ao carteiro. Enquanto escreve a segunda folha, descobre que a notícia é ruim. Dá para mandar a folha certa. O que está escrito **por fora** já foi.

```animacao
envelope-lacrado-nextjs
```

## Veja acontecer

```tsx app/prato/[id]/page.tsx
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { buscarPrato } from "@/lib/cardapio";

async function Prato({ id }: { id: string }) {
  const prato = await buscarPrato(id);
  if (!prato) notFound();
  return <h1>{prato.nome}</h1>;
}

export default function Page({ params }: PageProps<"/prato/[id]">) {
  return (
    <Suspense fallback={<p>Procurando…</p>}>
      {params.then(({ id }) => (
        <Prato id={id} />
      ))}
    </Suspense>
  );
}
```

```bash
curl -s -w "\ncódigo: %{http_code}\n" http://localhost:3000/prato/99 | grep -oE 'código.*|<meta name="robots"[^>]*>'
```

```text
<meta name="robots" content="noindex"/>
código: 200
```

O banco levou um segundo para dizer que o prato 99 não existe. A casca já tinha saído, com 200. O Next.js mostra a tela de [não encontrado](/conceitos/pagina-nao-encontrada-no-nextjs) e acrescenta `noindex`, que pede aos buscadores para **não guardar** a página.

## Isso é um problema?

| Quem recebe | Efeito |
| --- | --- |
| A pessoa | Nenhum: ela vê a tela certa |
| Buscador que lê a página | Respeita o `noindex` |
| Programa que só olha o código | Acha que deu certo |
| Seu painel de monitoramento | Não conta o 404 |

Para um site comum, tudo bem. Para links verificados por máquinas, você quer o 404 real.

## O 404 de verdade: decida antes da página

O [Proxy](/conceitos/proxy-no-nextjs) roda **antes** de qualquer pedaço sair. Se a conferência for rápida, faça lá:

```ts proxy.ts
import { NextResponse, type NextRequest } from "next/server";

const existentes = new Set(["1", "2", "3"]); // na vida real, uma consulta rápida

export function proxy(request: NextRequest) {
  const id = request.nextUrl.pathname.split("/")[2];
  if (existentes.has(id)) return NextResponse.next();

  return new NextResponse("Prato não encontrado", { status: 404 });
}

export const config = { matcher: "/prato/:id" };
```

```bash
for id in 1 99; do curl -s -o /dev/null -w "/prato/$id  %{http_code}\n" http://localhost:3000/prato/$id; done
```

```text
/prato/1  200
/prato/99  404
```

> [!nao] Não leve o banco todo para lá
>
> O Proxy roda em **todo** pedido que combina com o `matcher`. Uma consulta de um segundo ali atrasa todas as páginas, inclusive as que existem.

## Com redirect é igual

Um `redirect()` depois que a resposta partiu não vira o código 307. O Next.js manda o navegador trocar de página por JavaScript. Para um redirecionamento por código HTTP, use o Proxy ou o [`next.config`](/conceitos/redirecionar-e-reescrever-no-proxy).

## Cabeçalhos e cookies também

Tudo que vai “por fora do envelope” segue a mesma regra. É por isso que um Server Component não consegue [gravar um cookie](/conceitos/dados-da-requisicao-no-nextjs).

## Erro comum: testar só com a tela

A tela de erro aparece, você conclui que está certo e segue. Confira o código com `curl -w "%{http_code}"` ou na aba Rede. São duas coisas diferentes.

> [!atencao] Endereço que não casa com nenhuma pasta
>
> `/pagina-que-nao-existe` dá **404 real** sempre. O Next.js descobre isso olhando as pastas, antes de começar a responder. A questão só aparece em rotas dinâmicas, onde a pasta existe e o registro não.
