> [!definicao]
>
> **Lazy loading** (“carregamento preguiçoso”) é baixar um código só quando ele é necessário. No Next.js, o **`next/dynamic`** faz isso com um componente.

> [!analogia] A van do encanador
>
> O encanador sobe ao apartamento com a maleta pequena. A furadeira, a escada e a bomba ficam **na van**. Se precisar, ele desce e pega. Subir com tudo em toda visita só atrasaria o começo do serviço.

```animacao
van-do-encanador-nextjs
```

## O editor que quase ninguém abre

```tsx components/editor.tsx
"use client";

export function Editor() {
  return <textarea defaultValue="Editor de receitas aberto" />;
}
```

```tsx components/area-da-receita.tsx
"use client";

import dynamic from "next/dynamic";
import { useState } from "react";

const Editor = dynamic(() => import("./editor").then((m) => m.Editor), {
  loading: () => <p>Abrindo o editor…</p>,
});

export function AreaDaReceita() {
  const [editando, setEditando] = useState(false);
  return editando ? (
    <Editor />
  ) : (
    <button onClick={() => setEditando(true)}>Editar receita</button>
  );
}
```

```tsx app/page.tsx
import { AreaDaReceita } from "@/components/area-da-receita";

export default function Page() {
  return (
    <main>
      <h1>Moqueca</h1>
      <AreaDaReceita />
    </main>
  );
}
```

## Confira que ficou na van

O código do editor existe no build, mas a página não o pede ao abrir:

```bash
echo "arquivos com o editor:"
grep -rl "Editor de receitas" .next/static/chunks | wc -l

echo "vezes que ele vem com a página:"
curl -s http://localhost:3000 | grep -oE '/_next/static/chunks/[^"\\]+\.js' | sort -u |
  while read arquivo; do curl -s "http://localhost:3000$arquivo"; done |
  grep -c "Editor de receitas"
```

```text
arquivos com o editor:
1
vezes que ele vem com a página:
0
```

## Qual caminho usar

| O componente | Faça |
| --- | --- |
| Aparece ao abrir a página | `import` normal |
| Abre num clique, e pouca gente clica | `dynamic`, como acima |
| Abre num clique, e quase todo mundo clica | `dynamic`, e adiante o `import()` quando o mouse chegar perto |
| Usa biblioteca que quebra no servidor | `dynamic` com `ssr: false` |

Para adiantar, chame o mesmo `import("./editor")` no `onPointerEnter` do botão. O navegador guarda o arquivo e não o baixa duas vezes.

## Biblioteca que só vive no navegador

Alguns pacotes, como os de mapa, leem `window` assim que são importados. No servidor, isso quebra com `window is not defined`. Desligue o desenho no servidor:

```tsx components/mapa-da-loja.tsx
"use client";

import dynamic from "next/dynamic";

const Mapa = dynamic(() => import("./mapa"), {
  ssr: false,
  loading: () => <p>Carregando o mapa…</p>,
});

export function MapaDaLoja() {
  return <Mapa />;
}
```

## Erro comum: ssr false no servidor

O mesmo código sem o `"use client"` no topo derruba o build:

```text
Error: `ssr: false` is not allowed with `next/dynamic` in Server Components. Please move it into a Client Component.
```

A correção é a própria mensagem: leve o `dynamic` para um Client Component, como o `mapa-da-loja.tsx`.

> [!nao] Tudo com dynamic
>
> Cada pedaço separado é mais um pedido na rede, e a pessoa vê mais um “carregando”. Separe o que é **grande** ou **raro**.

> [!atencao] Pacotes de terceiros prontos
>
> Para Google Maps, YouTube, Tag Manager e Analytics, o pacote `@next/third-parties` (ainda experimental) traz componentes que já carregam na hora certa. O do YouTube, por exemplo, mostra só a capa até o clique. Veja também o [next/script](/conceitos/next-script).
