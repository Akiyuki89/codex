> [!definicao]
>
> O **Tailwind** é uma coleção de classes pequenas. Cada uma faz uma coisa: `p-4` dá espaço, `font-bold` engrossa a letra. Você monta o visual juntando classes, sem escrever CSS.

> [!analogia] Peças de montar
>
> Uma caixa de peças tem blocos de poucos tamanhos. Você não fabrica peça nova para fazer uma casa: encaixa as que existem. E, no fim, só leva para a mesa **as peças que usou**. O Tailwind faz isso: ele olha o seu código e gera CSS apenas das classes que encontrou.

```animacao
pecas-de-montar-nextjs
```

## Instalar

Projeto criado com `create-next-app` já vem pronto. Num projeto que não tem:

```bash
npm install -D tailwindcss @tailwindcss/turbopack
```

Diga ao Turbopack para passar os arquivos CSS pelo Tailwind:

```ts next.config.ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"] },
    },
  },
};

export default nextConfig;
```

E importe o Tailwind no CSS global:

```css app/globals.css
@import "tailwindcss";

@theme {
  --color-brasa: #b4430d;
}
```

Pronto. Não existe mais o `tailwind.config.js` obrigatório: as cores do projeto moram no `@theme`. A cor `brasa` acima criou `text-brasa`, `bg-brasa` e as outras.

> [!atencao] O tutorial fala em postcss.config
>
> Era assim antes, e ainda é o caminho para quem compila com **webpack**: instale `@tailwindcss/postcss` e configure-o no `postcss.config.mjs`. Use um dos dois, nunca ambos.

## Usar

```tsx app/page.tsx
export default function Page() {
  return (
    <main className="mx-auto max-w-xl p-6">
      <h1 className="text-3xl font-bold text-brasa">Cardápio</h1>
      <p className="mt-2 text-sm md:text-base">Feito hoje cedo.</p>
    </main>
  );
}
```

| Parte | Quer dizer |
| --- | --- |
| `mt-2` | Um espaço acima |
| `md:text-base` | Este tamanho, só em telas médias para cima |
| `hover:underline` | Sublinha quando o mouse passa |

Procuramos as classes no CSS que saiu do build:

```bash
cat .next/static/chunks/*.css | grep -o "\.text-brasa{[^}]*}\|\.text-brasa-escura" 
```

```text
.text-brasa{color:var(--color-brasa)}
```

Só existe o que você usou.

## A classe que não aparece

O Tailwind **não executa** o seu código. Ele procura palavras inteiras no texto do arquivo:

```tsx app/etiqueta.tsx
const CORES = {
  novo: "bg-green-100 text-green-900",
  esgotado: "bg-red-100 text-red-900",
};

export function Etiqueta({ tipo }: { tipo: keyof typeof CORES }) {
  return <span className={CORES[tipo]}>{tipo}</span>;
}
```

> [!nao] Montar a classe com pedaços
>
> `className={"bg-" + cor + "-100"}` nunca funciona. A palavra `bg-red-100` não está escrita em lugar nenhum. Use um mapa, como acima.

## Funciona em Server Components?

Sim. É só CSS e texto, sem JavaScript no navegador. Por isso ele combina bem com o App Router.

A trilha de Tailwind ensina as classes, o [modo escuro](/conceitos/modo-escuro-no-tailwind) e os temas. Aqui ficou só o encaixe com o Next.js.

> [!atencao] Muitas classes repetidas
>
> Se o mesmo botão aparece em dez telas com quinze classes, não copie. Crie um componente `Botao`. A repetição se resolve no **componente**, e não com mais CSS.
