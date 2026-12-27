> [!definicao]
>
> Um **erro de hidratação** acontece quando o HTML que veio do servidor **não é igual** ao que o componente desenha no navegador. O React não sabe em qual confiar, avisa e refaz o pedaço.

> [!analogia] O jogo dos sete erros
>
> São dois desenhos lado a lado que deveriam ser idênticos. O React é o jogador: olha o do servidor, olha o do navegador, e aponta onde diferem. A graça é que **você** desenhou os dois, com o mesmo componente. Se saíram diferentes, alguma coisa mudou entre um e outro: a hora, a sorte, o aparelho.

```animacao
jogo-dos-sete-erros-nextjs
```

## O caso clássico: a data

```tsx app/quebrada/relogio.tsx
"use client";

export function Entrega({ quando }: { quando: string }) {
  return <time dateTime={quando}>{new Date(quando).toLocaleTimeString("pt-BR")}</time>;
}
```

O servidor está em Londres, a pessoa em São Paulo. O mesmo horário vira dois textos. No desenvolvimento, o console mostra a diferença, com `+` para o navegador e `-` para o servidor:

```text
Hydration failed because the server rendered text didn't match the client.
…
  <Entrega quando="2026-06-15...">
    <time dateTime="2026-06-15T18:00:00Z">
+     15:00:00
-     18:00:00
```

## As causas, da mais comum à mais rara

| Causa | Exemplo | Correção |
| --- | --- | --- |
| Hora e fuso | `toLocaleTimeString()` | Fixe `timeZone`, ou desenhe só no navegador |
| Sorteio | `Math.random()` no corpo | `useId`, ou sorteie num clique |
| “Estou no navegador?” | `typeof window !== "undefined" ? a : b` | `use(browser())` |
| `localStorage` | tema, rascunho | `use(browser())` ou [script no topo](/conceitos/tema-escuro-no-nextjs) |
| HTML impossível | `<div>` dentro de `<p>` | Arrume as tags |
| Extensão do navegador | tradutor, gerenciador de senhas | Teste numa janela anônima |

## Correção 1: tornar igual

Quando dá, é a melhor. Diga o fuso, e os dois lados escrevem o mesmo:

```tsx app/certa/entrega.tsx
"use client";

export function Entrega({ quando }: { quando: string }) {
  const texto = new Date(quando).toLocaleTimeString("pt-BR", { timeZone: "America/Sao_Paulo" });
  return <time dateTime={quando}>{texto}</time>;
}
```

## Correção 2: desenhar só no navegador

Um rascunho guardado no `localStorage` não existe no servidor. Não há como igualar. Então avise o React que aquele pedaço é **só do navegador**:

```tsx app/rascunho/rascunho.tsx
"use client";

import { use, useState } from "react";
import { browser } from "react-dom";

export function Rascunho() {
  use(browser()); // no servidor, para aqui e mostra o fallback
  const [texto, setTexto] = useState(() => localStorage.getItem("rascunho") ?? "");

  return (
    <textarea
      value={texto}
      onChange={(e) => {
        setTexto(e.target.value);
        localStorage.setItem("rascunho", e.target.value);
      }}
    />
  );
}
```

```tsx app/rascunho/page.tsx
import { Suspense } from "react";
import { Rascunho } from "./rascunho";

export default function Page() {
  return (
    <Suspense fallback={<p>Abrindo seu rascunho…</p>}>
      <Rascunho />
    </Suspense>
  );
}
```

O servidor manda o aviso, e o navegador troca pelo campo já preenchido. A trilha de React explica [`browser()`](/conceitos/conteudo-so-do-navegador) com mais detalhe.

> [!nao] O velho truque do useEffect
>
> Muito código usa `const [montado, setMontado] = useState(false)` e um efeito que liga a chave. Funciona, mas desenha duas vezes e escreve mais. Prefira `browser()`.

## Correção 3: aceitar a diferença

```tsx app/aceita/ano.tsx
"use client";

export function Agora() {
  return <time suppressHydrationWarning>{new Date().toLocaleTimeString("pt-BR")}</time>;
}
```

`suppressHydrationWarning` cala o aviso **daquele elemento**, e só dele. O texto do servidor **fica na tela** até a próxima atualização. Serve para um horário que muda logo. Para o resto, corrija a causa.

## Erro comum: a biblioteca que lê window ao ser importada

Se o erro é `window is not defined`, o problema vem antes da hidratação: o arquivo nem carrega no servidor. `browser()` não resolve, porque o import já rodou. Use [`next/dynamic` com `ssr: false`](/conceitos/next-dynamic).

> [!atencao] Em produção o aviso é curto
>
> Lá, o console mostra só um código, como `Minified React error #418`, e o React refaz o pedaço em silêncio. A pessoa vê a tela **piscar**. Se isso acontece só no ar, compare o fuso do servidor com o seu.
