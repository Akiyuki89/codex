> [!definicao]
>
> Uma **CDN** (*rede de distribuição de conteúdo*) são servidores espalhados pelo mundo com **cópias** dos seus arquivos. Quem abre o site em Manaus recebe de perto, e não do seu servidor em São Paulo.

> [!analogia] As bancas de jornal
>
> A redação fica no centro. Ninguém atravessa a cidade para comprar o jornal: ele está na **banca da esquina**. Se uma notícia muda à tarde, as bancas ainda têm a edição da manhã. E carta pessoal não se entrega em banca.

```animacao
bancas-de-jornal-nextjs
```

## O que o Next.js diz à CDN

A cada resposta, o cabeçalho **`Cache-Control`** diz quem pode guardar e por quanto tempo:

```tsx app/pratos/page.tsx
import { cacheLife } from "next/cache";
import { buscarPratos } from "@/lib/cardapio";

export default async function Page() {
  "use cache";
  cacheLife("hours");
  const pratos = await buscarPratos();
  return <h1>{pratos.length} pratos</h1>;
}
```

```tsx app/conta/page.tsx
import { Suspense } from "react";
import { cookies } from "next/headers";

async function Nome() {
  return <p>{(await cookies()).get("nome")?.value ?? "visitante"}</p>;
}

export default function Page() {
  return (
    <Suspense fallback={<p>…</p>}>
      <Nome />
    </Suspense>
  );
}
```

```bash
arquivo=$(curl -s http://localhost:3000/pratos | grep -oE '/_next/static/chunks/[^"]+\.js' | head -1)
for endereco in "$arquivo" /pratos /conta; do
  echo "$endereco" | sed 's#chunks/.*#chunks/…#'
  curl -sI "http://localhost:3000$endereco" | grep -i "^cache-control"
done
```

```text
/_next/static/chunks/…
Cache-Control: public, max-age=31536000, immutable
/pratos
Cache-Control: s-maxage=3600, stale-while-revalidate=82800
/conta
Cache-Control: private, no-cache, no-store, max-age=0, must-revalidate
```

| Resposta | Quem pode guardar |
| --- | --- |
| Arquivo com código no nome | Todos, por um ano. Conteúdo novo ganha nome novo |
| Página em cache | Só a CDN (`s-maxage`), pelo tempo do `cacheLife` |
| Página com parte pessoal | Ninguém (`private`, `no-store`) |

O `stale-while-revalidate` deixa a CDN entregar a cópia vencida enquanto busca a nova.

## Ponha uma na frente

O jeito mais comum é apontar o domínio para a CDN, e ela para o seu servidor. Confira três pontos no painel dela:

1. **Respeite o `Cache-Control`** da origem. Não crie uma regra de “guardar tudo por uma hora”.
2. **Não corte o que vem depois do `?`.** O `<Link>` pede os dados com um `?_rsc=…`. Sem ele, a CDN pode entregar dados no lugar da página.
3. **Repasse o cabeçalho `rsc`**, que diz se o navegador quer a página ou só os dados dela.

> [!nao] Regra de guardar tudo
>
> A Ana abre `/conta`, a CDN guarda, e o Bruno recebe a conta da Ana. É um dos vazamentos mais comuns da web. Nunca force cache em página com login.

## Avise a CDN quando algo mudar

O [`revalidateTag`](/conceitos/update-tag-e-revalidate-tag) limpa o cache **do Next.js**. A CDN não fica sabendo e segue com a cópia dela até vencer. Chame a API de limpeza logo depois:

```ts lib/limpar-cdn.ts
import "server-only";

export async function limparCdn(caminhos: string[]) {
  const resposta = await fetch(process.env.URL_DE_LIMPEZA_DA_CDN!, {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.CHAVE_DA_CDN}` },
    body: JSON.stringify({ caminhos }), // o formato muda em cada CDN
  });
  if (!resposta.ok) throw new Error("A CDN não aceitou a limpeza");
}
```

Outra saída é usar tempos curtos na CDN e longos no Next.js.

## assetPrefix e basePath

| Opção | Para que serve | Exemplo |
| --- | --- | --- |
| `assetPrefix` | Servir só o JavaScript e o CSS por **outro domínio** | `https://cdn.exemplo.com` |
| `basePath` | O site inteiro mora em uma **subpasta** | `/docs` |

Com o `assetPrefix`, você envia a pasta `.next/static` para a CDN como `_next/static`. **Só ela**: o resto de `.next` tem código do servidor. A pasta `public` não ganha o prefixo.

Com `basePath: "/docs"`, o `<Link href="/inicio">` vira `/docs/inicio` sozinho. Na imagem, escreva o caminho inteiro: `src="/docs/foto.png"`. As duas opções entram no build, e mudar exige construir de novo.

Se a CDN está na frente de tudo, você não precisa do `assetPrefix`.

## Erro comum: CDN antes do proxy

Se o seu [proxy](/conceitos/proxy-no-nextjs) redireciona quem não entrou, ele precisa rodar. Uma página guardada na CDN é entregue **sem passar por ele**. Deixe essas rotas fora do cache da CDN, e a conferência de verdade na [camada de dados](/conceitos/data-access-layer).

> [!atencao] Descubra quem respondeu
>
> As CDNs acrescentam um cabeçalho, como `cf-cache-status` ou `x-cache`, com HIT (veio da cópia) ou MISS (foi à origem). O Next.js tem o dele, o `x-nextjs-cache`. Olhar os dois mostra em que camada mora o dado velho.
