> [!definicao]
>
> **Página** (`page.tsx`) é o conteúdo **de um endereço**. **Layout** (`layout.tsx`) é a **moldura** que várias páginas dividem: menu, rodapé, barra lateral.

> [!analogia] O teatro de fantoches
>
> A caixa de madeira, a cortina e as luzes ficam **no lugar** a noite toda. Entre uma cena e outra, trocam só os bonecos. O layout é a caixa. A página são os bonecos. Ninguém reconstrói o teatro a cada cena.

```animacao
teatro-de-fantoches-nextjs
```

## O layout da raiz

Todo projeto tem um `app/layout.tsx`. Ele envolve **todas** as páginas e é o único que escreve `<html>` e `<body>`:

```tsx app/layout.tsx
import Link from "next/link";
import "./globals.css";

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR">
      <body>
        <nav>
          <Link href="/">Início</Link> <Link href="/cardapio">Cardápio</Link>
        </nav>
        {children}
      </body>
    </html>
  );
}
```

O `children` é o **buraco** onde a página entra. Troque o `lang` do projeto novo de `en` para `pt-BR`: o leitor de tela e o tradutor do navegador dependem dele.

## Um layout dentro do outro

Coloque um `layout.tsx` numa pasta, e ele vale para ela **e tudo o que está dentro**:

```tsx app/cardapio/layout.tsx
export default function CardapioLayout({ children }: LayoutProps<"/cardapio">) {
  return (
    <section>
      <aside>Entradas · Pratos · Bebidas</aside>
      {children}
    </section>
  );
}
```

```tsx app/cardapio/page.tsx
export default function Page() {
  return <h1>Cardápio</h1>;
}
```

Em `/cardapio`, o resultado é uma caixa dentro da outra:

```ramos
Layout da raiz
Menu do site
Layout do cardápio: barra lateral
Página do cardápio: o título
```

## O que fica e o que troca

De `/cardapio` para `/cardapio/bebidas`, os **dois** layouts são os mesmos. O Next.js não os desmonta: busca só a página nova e a encaixa no buraco.

| Dentro do layout | Ao navegar |
| --- | --- |
| Texto digitado num campo de busca | Continua |
| Menu aberto (estado do React) | Continua |
| Vídeo ou música tocando | Continua |
| Posição da rolagem da barra lateral | Continua |

Quando você quer o contrário, que tudo recomece, existe o [`template.tsx`](/conceitos/template-no-nextjs).

## O que o layout não sabe

Como ele não é refeito a cada navegação, algumas informações ficariam velhas nele. Por isso:

- O layout **não recebe** `searchParams`, a parte depois do `?`.
- O layout não sabe qual página está aberta. Para destacar o item do menu, use [`usePathname`](/conceitos/hooks-de-navegacao-no-nextjs) num componente de cliente.
- O layout recebe `params` só do **seu** nível para cima.

> [!nao] Conferir login só no layout
>
> O layout não roda de novo a cada troca de página. Se a verificação está só nele, alguém pode navegar com a sessão vencida. Confira o acesso [junto do dado](/conceitos/data-access-layer).

## Página e layout buscam dados

Os dois podem ser `async` e buscar o que precisam. Se ambos precisam do **mesmo** usuário, chame a função nos dois lugares. O [`React.cache`](/conceitos/react-cache) evita a busca repetida, e você não precisa empurrar o dado de um para o outro.

> [!atencao] Dado lento no layout trava tudo
>
> O `loading.tsx` da pasta envolve a página, mas **não** o layout da mesma pasta. Se o layout espera por algo demorado, embrulhe só aquele pedaço em [`<Suspense>`](/conceitos/streaming-no-nextjs).
