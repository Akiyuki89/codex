> [!definicao]
>
> São três **hooks**, funções do React que começam com `use`, para componentes de cliente. **`useRouter`** leva a outro endereço. **`usePathname`** diz o caminho atual. **`useSearchParams`** lê os parâmetros depois do `?`.

> [!analogia] Volante, placa e bilhete
>
> No carro, o **volante** muda o rumo (`useRouter`). A **placa** na esquina diz em que rua você está (`usePathname`). O **bilhete** no painel traz os detalhes: “casa azul, segundo andar” (`useSearchParams`).

```animacao
volante-placa-e-bilhete-nextjs
```

## O que cada um devolve

Em `/pratos?tipo=peixe`:

| Hook | Valor |
| --- | --- |
| `usePathname()` | `"/pratos"` |
| `useSearchParams().get("tipo")` | `"peixe"` |
| `useParams()` | Os valores dos [colchetes](/conceitos/rotas-dinamicas-no-nextjs) |
| `useRouter()` | Um objeto com `push`, `replace`, `back`, `refresh`… |

## Menu com o item atual destacado

```tsx app/menu.tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const itens = [
  { href: "/", nome: "Início" },
  { href: "/cardapio", nome: "Cardápio" },
];

export function Menu() {
  const caminho = usePathname();

  return (
    <nav>
      {itens.map(({ href, nome }) => (
        <Link key={href} href={href} aria-current={caminho === href ? "page" : undefined}>
          {nome}
        </Link>
      ))}
    </nav>
  );
}
```

O `aria-current="page"` avisa o leitor de tela e ainda serve de gancho no CSS: `nav a[aria-current] { font-weight: bold; }`.

## Navegar por código

Para quando a navegação é **consequência** de algo, e não um clique num link:

```tsx app/busca-por-codigo.tsx
"use client";

import { useRouter } from "next/navigation";

export function BuscaPorCodigo() {
  const router = useRouter();

  return (
    <input
      aria-label="Código do prato"
      onKeyDown={(evento) => {
        if (evento.key === "Enter") {
          router.push(`/pratos/${encodeURIComponent(evento.currentTarget.value)}`);
        }
      }}
    />
  );
}
```

| Método | Faz |
| --- | --- |
| `push(url)` | Vai e guarda no histórico |
| `replace(url)` | Vai e **substitui** a entrada atual |
| `back()` e `forward()` | Voltar e avançar |
| `refresh()` | Busca de novo os dados do servidor, sem perder o estado da tela |
| `prefetch(url)` | Adianta uma página |

> [!sim] Prefira o Link
>
> Se a pessoa clica para ir, use [`<Link>`](/conceitos/componente-link). Ele funciona sem JavaScript, abre em outra aba e adianta a página sozinho.

## useSearchParams pede um Suspense

No build, o Next.js monta a página sem saber o que virá depois do `?`. O componente que lê isso precisa de um lugar reservado:

```tsx app/filtro.tsx
"use client";

import { useSearchParams } from "next/navigation";

export function Filtro() {
  const parametros = useSearchParams();

  return <p>Tipo escolhido: {parametros.get("tipo") ?? "todos"}</p>;
}
```

```tsx app/page.tsx
import { Suspense } from "react";
import { BuscaPorCodigo } from "./busca-por-codigo";
import { Filtro } from "./filtro";
import { Menu } from "./menu";

export default function Page() {
  return (
    <>
      <Menu />
      <BuscaPorCodigo />
      <Suspense fallback={<p>Tipo escolhido: …</p>}>
        <Filtro />
      </Suspense>
    </>
  );
}
```

Sem o `<Suspense>`, o `next dev` pode parecer normal, mas o build para:

```text
Error: Route "/": Next.js encountered URL data `useSearchParams()` in a Client
Component outside of `<Suspense>`.
```

> [!nao] useRouter de next/router
>
> Esse é do [Pages Router](/conceitos/pages-router). Dentro de `app/`, ele falha com “NextRouter was not mounted”. O editor às vezes sugere o import errado. Confira a linha.

> [!atencao] Só para um clique?
>
> Se você precisa do endereço **apenas** quando alguém clica, leia `window.location` dentro da função do clique. O componente não precisa do hook, nem do `<Suspense>`.
