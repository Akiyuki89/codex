> [!definicao]
>
> Uma **rota interceptada** troca o que um endereço mostra **dependendo de como se chegou**. Clicou dentro do site: abre uma **janela** por cima. Colou o link ou recarregou: abre a **página inteira**.

> [!analogia] O livro na livraria
>
> Você está na estante, pega um livro e **folheia ali mesmo**. Fecha, e continua diante da estante. Já quem recebeu o endereço da livraria pelo telefone entra direto na **sala de leitura**. O livro é o mesmo. O jeito de chegar mudou.

```animacao
folhear-na-estante-nextjs
```

## As peças

Uma lista de fotos em `/fotos` e cada foto em `/fotos/1`:

```arvore
app/
└── fotos/
    ├── layout.tsx  # recebe children e janela
    ├── page.tsx  # a lista
    ├── [id]/
    │   └── page.tsx  # a página completa
    └── @janela/
        ├── default.tsx  # nada, enquanto fechada
        └── (.)[id]/
            └── page.tsx  # a mesma foto, em janela
```

O `(.)` na frente do nome quer dizer: “intercepte a rota `[id]` que está **neste mesmo nível**”.

```tsx app/fotos/layout.tsx
export default function Layout({ children, janela }: LayoutProps<"/fotos">) {
  return (
    <>
      {children}
      {janela}
    </>
  );
}
```

```tsx app/fotos/page.tsx
import Link from "next/link";

export default function Page() {
  return (
    <ul>
      {["1", "2"].map((id) => (
        <li key={id}>
          <Link href={`/fotos/${id}`}>Foto {id}</Link>
        </li>
      ))}
    </ul>
  );
}
```

```tsx app/fotos/[id]/page.tsx
export async function generateStaticParams() {
  return [{ id: "1" }, { id: "2" }];
}

export default async function Page({ params }: PageProps<"/fotos/[id]">) {
  const { id } = await params;
  return <h1>Foto {id} em tela cheia</h1>;
}
```

```tsx app/fotos/@janela/default.tsx
export default function Default() {
  return null;
}
```

```tsx app/fotos/@janela/(.)[id]/page.tsx
import { Suspense } from "react";
import { Janela } from "./janela";

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Janela>
      <Suspense fallback={<p>Abrindo…</p>}>
        {params.then(({ id }) => (
          <p>Foto {id} na janela</p>
        ))}
      </Suspense>
    </Janela>
  );
}
```

## A janela que fecha voltando

```tsx app/fotos/@janela/(.)[id]/janela.tsx
"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

export function Janela({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const caixa = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (!caixa.current?.open) caixa.current?.showModal();
  }, []);

  return (
    <dialog ref={caixa} onClose={() => router.back()}>
      {children}
      <form method="dialog">
        <button>Fechar</button>
      </form>
    </dialog>
  );
}
```

O [`<dialog>`](/conceitos/elemento-dialog) do navegador já cuida do foco e da tecla Esc. Fechar chama `router.back()`, e o endereço volta para `/fotos`.

O mesmo endereço, testado num navegador:

```text
clicar em "Foto 1":  /fotos/1 → "Foto 1 na janela", com a lista atrás
recarregar:          /fotos/1 → "Foto 1 em tela cheia"
fechar a janela:     /fotos
```

## Quantos pontos?

| Convenção | Onde está a rota original |
| --- | --- |
| `(.)foto` | No **mesmo** nível |
| `(..)foto` | **Um** nível acima |
| `(..)(..)foto` | Dois níveis acima |
| `(...)foto` | Na raiz, `app/` |

Conte **segmentos do endereço**, e não pastas. A `@janela` não é segmento, e um `(grupo)` também não. Por isso o exemplo usa `(.)`, mesmo estando uma pasta mais fundo.

## Quando usar

> [!sim] Vale a pena
>
> Foto em galeria, detalhe de produto por cima da lista, login por cima da página. Casos em que alguém pode querer **compartilhar** o que está na janela.

> [!nao] Exagero
>
> Um “tem certeza?” ou um menu de opções não precisa de endereço. Ali, um `<dialog>` com [`useState`](/conceitos/estado-no-react) é o suficiente.

> [!atencao] Mudou a pasta e nada mudou
>
> As regras de interceptação são lidas quando o servidor liga. Se você acabou de criar a pasta `(.)[id]` e o clique ainda abre a página cheia, reinicie o `next dev`.
