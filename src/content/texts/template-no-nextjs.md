> [!definicao]
>
> O arquivo **`template.tsx`** envolve as páginas, como o [layout](/conceitos/paginas-e-layouts-no-nextjs). A diferença: a cada navegação, o Next.js **joga fora e cria outro**. O estado zera e os efeitos rodam de novo.

> [!analogia] O quadro-negro e o caderno
>
> O **layout** é o caderno: você vira a página, e as anotações de antes continuam lá. O **template** é o quadro-negro da sala: a cada aula, alguém **apaga tudo**. O professor seguinte começa com o quadro limpo.

```animacao
quadro-negro-e-caderno-nextjs
```

## A diferença na prática

O mesmo campo de anotação, uma vez no layout e outra no template:

```tsx app/anotacao.tsx
"use client";

import { useState } from "react";

export function Anotacao({ onde }: { onde: string }) {
  const [texto, setTexto] = useState("");

  return (
    <input aria-label={onde} value={texto} onChange={(evento) => setTexto(evento.target.value)} />
  );
}
```

```tsx app/layout.tsx
import Link from "next/link";
import { Anotacao } from "./anotacao";

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR">
      <body>
        <Link href="/">Início</Link> <Link href="/sobre">Sobre</Link>
        <Anotacao onde="no layout" />
        {children}
      </body>
    </html>
  );
}
```

```tsx app/template.tsx
import { Anotacao } from "./anotacao";

export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Anotacao onde="no template" />
      {children}
    </>
  );
}
```

```tsx app/sobre/page.tsx
export default function Page() {
  return <h1>Sobre</h1>;
}
```

Escreva “oi” nos dois campos e clique em Sobre. Num navegador de teste, o resultado foi:

```text
no layout: "oi"
no template: ""
```

## Quando ele recomeça

O template recomeça quando muda o **segmento do nível dele**:

| Navegação | `app/template.tsx` | `app/blog/template.tsx` |
| --- | --- | --- |
| `/` para `/blog` | Recomeça | Nasce |
| `/blog/a` para `/blog/b` | **Continua** | Recomeça |
| `/blog?pagina=1` para `/blog?pagina=2` | Continua | Continua |

O da raiz só olha o primeiro pedaço do endereço. Para recomeçar a cada artigo do blog, ponha o template **dentro** de `blog/`.

## Para que serve

- **Animação de entrada** que deve acontecer em toda página.
- **Formulário de avaliação** que precisa aparecer vazio em cada produto.
- Um **efeito** que registra a visita a cada troca de página.

## O layout e o template juntos

Uma pasta pode ter os dois. O layout fica por fora:

```text
<Layout>
  <Template key="/sobre">
    <Page />
  </Template>
</Layout>
```

O segredo está na `key`. No React, mudar a [`key`](/conceitos/componentes-elementos-e-instancias) de um componente é dizer “este é outro”. O Next.js troca a chave por você.

> [!sim] Prefira o layout
>
> Na dúvida, use layout. Ele é mais econômico, porque não refaz nada, e quase sempre é o que a pessoa espera.

> [!nao] Template para limpar um campo só
>
> Recriar a moldura inteira por causa de um `<input>` é demolir a parede para trocar o quadro. Dê uma `key` própria àquele componente: `<Avaliacao key={produto.id} />`.

> [!atencao] A página guardada volta com o estado
>
> Com Cache Components, o Next.js pode **esconder** a página anterior em vez de destruí-la, e o botão Voltar traz o que estava digitado. Se isso atrapalhar, veja [Estado preservado com Activity](/conceitos/activity-no-nextjs).
