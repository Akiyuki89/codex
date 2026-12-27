> [!definicao]
>
> O **React Compiler** lê os seus componentes durante o build e acrescenta a memória que você escreveria à mão com `useMemo` e `useCallback`. O funcionamento está na [trilha de React](/conceitos/react-compiler). Aqui você liga e confere **no Next.js**.

> [!analogia] A gráfica do jornal
>
> Na segunda edição do dia, só a página 3 mudou. Ninguém manda refazer as quarenta páginas: a gráfica troca **a chapa da página 3** e aproveita as outras. O compilador descobre sozinho qual chapa mudou.

```animacao
grafica-do-jornal-nextjs
```

## Ligue

```bash
npm install -D babel-plugin-react-compiler
```

```ts next.config.ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
};

export default nextConfig;
```

Você não muda nada nos componentes. Este aqui, por exemplo, filtra uma lista a cada letra digitada:

```tsx components/busca.tsx
"use client";

import { useState } from "react";

export function Busca({ pratos }: { pratos: string[] }) {
  const [texto, setTexto] = useState("");
  const achados = pratos.filter((p) => p.toLowerCase().includes(texto.toLowerCase()));

  return (
    <div>
      <input value={texto} onChange={(e) => setTexto(e.target.value)} />
      <ul>{achados.map((p) => <li key={p}>{p}</li>)}</ul>
    </div>
  );
}
```

```tsx app/page.tsx
import { Busca } from "@/components/busca";

export default function Page() {
  return <Busca pratos={["Moqueca", "Feijoada", "Tapioca"]} />;
}
```

## Confira que está ligado

O código gerado guarda os valores em uma pequena tabela, criada no começo do componente. Procure por ela no arquivo compilado:

```bash
grep -rhoE '"Busca".{0,60}\.c\)\([0-9]+\)' .next/static/chunks
```

```text
"Busca",0,function(a){let f,g,h,i,j=(0,c.c)(14)
```

O `c` é a função do React que cria a tabela, e o `14` é a quantidade de espaços nela. As letras podem mudar no seu build. As [React DevTools](/conceitos/react-compiler) também mostram um selo **Memo** ao lado dos componentes otimizados.

## Ligar aos poucos

Em um projeto antigo, comece por alguns componentes:

```ts next.config.ts
reactCompiler: {
  compilationMode: "annotation",
},
```

Só entra quem tiver a diretiva `"use memo"`:

```tsx
export function Busca() {
  "use memo";
  // …
}
```

O contrário também existe: com o compilador ligado para todos, `"use no memo"` tira um componente que se comportou mal, enquanto você investiga.

## Vale a pena?

| O seu site | Ganho esperado |
| --- | --- |
| Painel, editor, muitos filtros na tela | Bom: há muito redesenho no navegador |
| Blog, site institucional | Pequeno: quase tudo é Server Component, que não redesenha |

O preço é um build um pouco mais demorado, porque o compilador roda pelo Babel. O Next.js reduz a conta enviando a ele só os arquivos com JSX ou hooks.

## Erro comum: componente que quebra as regras

O compilador conta com [componentes puros](/conceitos/react-compiler): mesma entrada, mesma tela. Um componente que altera uma prop ou lê uma variável de fora que muda pode mostrar dado velho. Rode o ESLint do projeto antes: a configuração do Next.js aponta esses casos.

> [!atencao] A versão em Rust
>
> O Turbopack traz uma versão nativa do compilador, ainda experimental: `experimental: { turbopackRustReactCompiler: true }`, junto do `reactCompiler: true`. Com ela, o pacote do Babel deixa de ser necessário.
