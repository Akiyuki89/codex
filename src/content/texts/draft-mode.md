> [!definicao]
>
> O **Draft Mode** (“modo rascunho”) faz o Next.js **ignorar o cache** para uma pessoa. Quem edita vê o texto novo na hora. O resto do mundo continua vendo a página publicada, vinda do cache.

> [!analogia] Os óculos 3D
>
> Todos olham para a mesma tela. Quem está sem os óculos vê o filme comum. Quem **ganhou os óculos na entrada** vê as figuras saltando. A tela é uma só: o que muda é o que você tem no rosto. O cookie do Draft Mode são os óculos.

```animacao
oculos-3d-nextjs
```

## Quando isso faz falta

O texto do seu site mora em um **CMS**, um painel onde a equipe escreve. A página fica em cache para ser rápida. A redatora corrige um título e quer conferir **antes** de publicar. Sem o Draft Mode, ela veria a versão antiga, ou você teria que desligar o cache para todos.

## A página, com cache

```ts lib/cms.ts
import { cacheLife } from "next/cache";
import { draftMode } from "next/headers";

const textos = {
  publicado: "Moqueca",
  rascunho: "Moqueca da vovó",
};

export async function buscarTitulo() {
  "use cache";
  cacheLife("max");
  const { isEnabled } = await draftMode();
  return isEnabled ? textos.rascunho : textos.publicado;
}
```

Muitos CMS têm um endereço para o publicado e outro para o rascunho. O `isEnabled` diz qual usar. Se o seu devolve os dois pelo mesmo endereço, nem precisa perguntar: o cache já é pulado.

```tsx app/page.tsx
import { buscarTitulo } from "@/lib/cms";
import { AvisoDeRascunho } from "@/components/aviso-de-rascunho";

export default async function Page() {
  return (
    <main>
      <AvisoDeRascunho />
      <h1>{await buscarTitulo()}</h1>
    </main>
  );
}
```

## A rota que entrega os óculos

O botão “Pré-visualizar” do CMS abre este endereço. Um segredo, combinado entre os dois, impede que qualquer um entre:

```ts app/api/rascunho/route.ts
import { draftMode } from "next/headers";
import { redirect } from "next/navigation";

const paginas = ["/", "/cardapio"];

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const pagina = searchParams.get("pagina") ?? "/";

  if (searchParams.get("segredo") !== process.env.SEGREDO_DO_CMS) {
    return new Response("Não autorizado", { status: 401 });
  }
  if (!paginas.includes(pagina)) {
    return new Response("Página desconhecida", { status: 400 });
  }

  (await draftMode()).enable();
  redirect(pagina);
}
```

A lista de páginas evita que alguém use a rota para mandar a pessoa a [outro site](/conceitos/redirecionamentos-no-nextjs).

## Avise e ofereça a saída

```tsx components/aviso-de-rascunho.tsx
import { draftMode } from "next/headers";
import { redirect } from "next/navigation";

async function sair() {
  "use server";
  (await draftMode()).disable();
  redirect("/");
}

export async function AvisoDeRascunho() {
  const { isEnabled } = await draftMode();
  if (!isEnabled) return null;

  return (
    <form action={sair} role="status">
      Você está vendo o rascunho. <button>Sair</button>
    </form>
  );
}
```

## Veja funcionando

```bash
echo "público:"
curl -s http://localhost:3000 | grep -oE '<h1>[^<]+'

echo "segredo errado:"
curl -s "http://localhost:3000/api/rascunho?segredo=chute"; echo

echo "editora:"
curl -s -L -c cookies.txt -b cookies.txt "http://localhost:3000/api/rascunho?segredo=abacaxi" |
  grep -oE '<h1>[^<]+'

echo "público de novo:"
curl -s http://localhost:3000 | grep -oE '<h1>[^<]+'
```

```text
público:
<h1>Moqueca
segredo errado:
Não autorizado
editora:
<h1>Moqueca da vovó
público de novo:
<h1>Moqueca
```

O cookie se chama `__prerender_bypass`. O valor dele é um segredo criado no build, então ninguém o inventa.

## Erro comum: Link para sair

Um `<Link href="/api/sair">` pode ser carregado **antes do clique**, pelo [prefetch](/conceitos/prefetching-no-nextjs). A pessoa sairia do modo rascunho sem querer. Formulário não é adiantado: use um, como acima.

> [!atencao] Depois de publicar
>
> O Draft Mode só muda o que a editora vê. Para o público receber a versão nova, o CMS deve avisar o site ao publicar, com um [webhook](/conceitos/webhooks-no-nextjs) que chama o `revalidateTag`.
