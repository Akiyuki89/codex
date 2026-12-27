> [!definicao]
>
> O tema escuro tem um problema famoso: a página abre **branca** e só depois escurece. Isso acontece porque o servidor desenhou a página sem saber da escolha. A solução é aplicar o tema **antes da primeira pintura**.

> [!analogia] A luz do quarto
>
> Você volta tarde ao hotel e gosta de luz baixa. Se a camareira só ajusta a luz **depois** que você entra, você leva um clarão no rosto. O bom hotel deixa um bilhete na porta com a sua preferência, e alguém ajusta a luz **antes de abrir**. O bilhete é o script no começo da página.

```animacao
luz-do-quarto-nextjs
```

## O mínimo: seguir o aparelho

Muita gente só precisa disto, sem nenhum JavaScript:

```css app/globals.css
:root {
  color-scheme: light dark;
  --fundo: light-dark(#ffffff, #14110f);
  --texto: light-dark(#1c1917, #f5f1ee);
}

:root[data-tema="claro"] {
  color-scheme: light;
}

:root[data-tema="escuro"] {
  color-scheme: dark;
}

body {
  background: var(--fundo);
  color: var(--texto);
}
```

`light-dark(a, b)` escolhe a primeira cor no tema claro e a segunda no escuro. O `color-scheme` diz qual dos dois está valendo. As duas regras com `data-tema` servem para quando a pessoa **escolher**.

## O script que chega antes

A escolha fica guardada no navegador. Um script pequeno, dentro do `<head>`, roda enquanto o HTML é lido e **antes** de qualquer pintura:

```tsx app/layout.tsx
import "./globals.css";

const APLICAR_TEMA = `
try {
  const tema = localStorage.getItem("tema");
  if (tema) document.documentElement.dataset.tema = tema;
} catch {}
`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: APLICAR_TEMA }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
```

- O `try` existe porque alguns navegadores bloqueiam o `localStorage`, e aí a leitura lança um erro.
- O `suppressHydrationWarning` avisa ao React: “o atributo desta etiqueta pode ser diferente do que o servidor mandou”. Ele vale só para o `<html>`, e não para o que está dentro.

## O botão

```tsx app/botao-tema.tsx
"use client";

export function BotaoTema() {
  function alternar() {
    const raiz = document.documentElement;
    const escuro = raiz.dataset.tema
      ? raiz.dataset.tema === "escuro"
      : matchMedia("(prefers-color-scheme: dark)").matches;

    const novo = escuro ? "claro" : "escuro";
    raiz.dataset.tema = novo;
    localStorage.setItem("tema", novo);
  }

  return <button onClick={alternar}>Trocar tema</button>;
}
```

Repare que não há `useState`. O texto do botão é o mesmo nos dois temas, então o servidor e o navegador desenham igual. Se ele mostrasse “Escuro” ou “Claro”, cada lado poderia escrever uma coisa, e viria um [erro de hidratação](/conceitos/erros-de-hidratacao). Para trocar um ícone, mostre e esconda com CSS.

## Por que não um cookie?

O servidor sabe ler cookies. Só que ler `cookies()` no layout raiz faz **todas** as páginas dependerem da pessoa, e nenhuma sai pronta do build. É caro demais por uma cor. Você pode guardar em cookie, se quiser, e ler com o mesmo script, por `document.cookie`.

> [!nao] Aplicar o tema num useEffect
>
> O efeito roda **depois** da primeira pintura. É exatamente o clarão que você queria evitar.

> [!sim] Usar next-themes
>
> O pacote `next-themes` faz tudo isto e ainda oferece um terceiro tema. Agora você sabe o que ele coloca na sua página.

> [!atencao] Com uma política de segurança
>
> Se o site usa [Content Security Policy](/conceitos/content-security-policy), scripts escritos na página são bloqueados. Libere este com um *hash* ou um *nonce*.
