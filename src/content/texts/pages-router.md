> [!definicao]
>
> O **Pages Router** é o primeiro sistema de rotas do Next.js. As páginas moram na pasta `pages/`, e cada **arquivo** é um endereço. Ele continua mantido e funciona no Next.js 16, por isso vale saber ler.

> [!analogia] A marmita
>
> No Pages Router, alguém prepara a marmita inteira **antes** de a página sair de casa: arroz, feijão, tudo dentro. O componente só abre e come. Se ela é feita de manhã para o dia todo, é o `getStaticProps`. Se é feita na hora para cada pessoa, é o `getServerSideProps`. No App Router, cada um à mesa busca o próprio prato.

```animacao
a-marmita-nextjs
```

## Arquivo é rota

```arvore
pages/
├── _app.tsx  # envolve todas as páginas
├── _document.tsx  # o <html> e o <body> (opcional)
├── index.tsx  # /
├── pedidos.tsx  # /pedidos
├── pratos/
│   └── [id].tsx  # /pratos/1, /pratos/2…
└── api/
    └── pratos.ts  # /api/pratos
```

Repare: aqui não existe `page.tsx`. O nome do arquivo já é o endereço.

O `_app.tsx` faz o papel do `layout.tsx`:

```tsx pages/_app.tsx
import type { AppProps } from "next/app";

export default function App({ Component, pageProps }: AppProps) {
  return (
    <>
      <header>Restaurante</header>
      <Component {...pageProps} />
    </>
  );
}
```

## A marmita da manhã: getStaticProps

A função roda no servidor, durante o build. O que ela devolve em `props` chega ao componente:

```tsx pages/index.tsx
import type { InferGetStaticPropsType } from "next";
import { buscarPratos } from "../lib/cardapio";

export async function getStaticProps() {
  return { props: { pratos: await buscarPratos() }, revalidate: 60 };
}

type Props = InferGetStaticPropsType<typeof getStaticProps>;

export default function Page({ pratos }: Props) {
  return (
    <ul>
      {pratos.map((prato) => (
        <li key={prato.id}>{prato.nome}</li>
      ))}
    </ul>
  );
}
```

O `revalidate: 60` manda refazer a página, no máximo, uma vez a cada 60 segundos. É a [regeneração estática incremental](/conceitos/isr).

Rota com pedaço variável precisa dizer quais páginas fazer. Quem diz é o `getStaticPaths`:

```tsx pages/pratos/[id].tsx
import type { GetStaticPaths, GetStaticProps } from "next";
import { buscarPrato, buscarPratos, type Prato } from "../../lib/cardapio";

export const getStaticPaths: GetStaticPaths = async () => {
  const pratos = await buscarPratos();
  return {
    paths: pratos.map((prato) => ({ params: { id: prato.id } })),
    fallback: "blocking",
  };
};

export const getStaticProps: GetStaticProps<{ prato: Prato }> = async ({ params }) => {
  const prato = await buscarPrato(String(params?.id));
  return prato ? { props: { prato } } : { notFound: true };
};

export default function Page({ prato }: { prato: Prato }) {
  return <h1>{prato.nome}</h1>;
}
```

O `fallback` decide o que acontece com um endereço fora da lista:

| Valor | Resultado |
| --- | --- |
| `false` | página 404 |
| `"blocking"` | o servidor faz a página na hora e guarda |
| `true` | mostra uma versão provisória e completa depois |

## A marmita da hora: getServerSideProps

Roda a cada visita e enxerga o pedido, com cookies e endereço:

```tsx pages/pedidos.tsx
import type { GetServerSideProps } from "next";

export const getServerSideProps: GetServerSideProps<{ mesa: string }> = async ({ req }) => {
  return { props: { mesa: req.cookies.mesa ?? "nenhuma" } };
};

export default function Page({ mesa }: { mesa: string }) {
  return <p>{`Mesa: ${mesa}`}</p>;
}
```

## Rotas de API

```ts pages/api/pratos.ts
import type { NextApiRequest, NextApiResponse } from "next";

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  res.status(200).json({ metodo: req.method, pratos: ["Moqueca"] });
}
```

São um `req` e um `res` no estilo do Node.js. O App Router trocou isso pelos [Route Handlers](/conceitos/route-handlers).

## Funcionando

A tabela do `next build` usa os mesmos símbolos, e o `●` marca as páginas feitas com `getStaticProps`:

```text
Route (pages)               Revalidate  Expire
┌ ● / (1009 ms)                     1m      1y
├   /_app
├ ○ /404
├ ƒ /api/pratos
├ ƒ /pedidos
└   /pratos/[id] (3025 ms)
  ├ ● /pratos/1 (1009 ms)
  ├ ● /pratos/2 (1008 ms)
  └ ● /pratos/3 (1008 ms)
```

```bash
curl -s localhost:3000/pedidos -H "Cookie: mesa=7" | grep -oE "Mesa:.*</p>"
curl -s -o /dev/null -w "%{http_code}\n" localhost:3000/pratos/99
curl -s localhost:3000/api/pratos
```

```text
Mesa: 7</p>
404
{"metodo":"GET","pratos":["Moqueca"]}
```

## As diferenças que confundem

| | Pages Router | App Router |
| --- | --- | --- |
| Onde nasce a rota | no arquivo | na pasta com `page.tsx` |
| Quem busca dados | uma função da página | qualquer Server Component |
| JavaScript da página | vai todo para o navegador | só o dos Client Components |
| Enquanto os dados não chegam | a página inteira espera | cada pedaço com o seu `<Suspense>` |
| Navegação por código | `next/router` | `next/navigation` |
| Título da aba | `<Head>` | `metadata` |

> [!nao] getServerSideProps em toda página
>
> A visita só recebe a primeira letra quando a função termina. Uma busca lenta segura a tela inteira. Se o conteúdo serve para todo mundo, prefira `getStaticProps` com `revalidate`.

> [!sim] Achou uma resposta velha na internet?
>
> Olhe os nomes. `getServerSideProps`, `next/router`, `_app` e `<Head>` são do Pages Router. Copiar isso para dentro de `app/` não funciona.

> [!atencao] O que está em props é público
>
> Tudo o que a função devolve em `props` vai escrito no HTML, dentro de um `<script id="__NEXT_DATA__">`, mesmo o que a tela não mostra. Devolver o usuário inteiro do banco entrega a senha criptografada junto. Escolha campo por campo, como nas [props serializáveis](/conceitos/props-serializaveis).
