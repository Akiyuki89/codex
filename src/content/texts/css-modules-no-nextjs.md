> [!definicao]
>
> No Next.js há dois tipos de CSS. O **global** vale para o site inteiro. O **CSS Module** vale só para o componente que o importou, porque cada classe ganha um **nome único**.

> [!analogia] Duas Marias na sala
>
> A professora chama “Maria!” e duas alunas levantam. Ela passa a usar o nome com o **sobrenome**: Maria Souza e Maria Lima. Ninguém mais se confunde. No seu CSS, você escreve só `.cartao`. O Next.js acrescenta o sobrenome.

```animacao
duas-marias-nextjs
```

## O CSS do site inteiro

Coloque nele só o que é geral: cores, fonte, margem do `body`.

```css app/globals.css
:root {
  --cor-destaque: #b4430d;
}

body {
  margin: 0;
  font-family: system-ui, sans-serif;
}
```

O [layout raiz](/conceitos/paginas-e-layouts-no-nextjs) faz a importação uma única vez, com `import "./globals.css"`.

## O CSS de um componente

O nome do arquivo termina em `.module.css`:

```css app/cardapio/cartao.module.css
.cartao {
  border: 1px solid #ddd;
  padding: 16px;
}

.titulo {
  color: var(--cor-destaque);
}
```

A importação devolve um objeto com os nomes:

```tsx app/cardapio/cartao.tsx
import estilos from "./cartao.module.css";

export function Cartao({ nome }: { nome: string }) {
  return (
    <article className={estilos.cartao}>
      <h2 className={estilos.titulo}>{nome}</h2>
    </article>
  );
}
```

```tsx app/cardapio/page.tsx
import { Cartao } from "./cartao";

export default function Page() {
  return <Cartao nome="Moqueca" />;
}
```

```text O HTML que sai do build
<article class="zEuJaa_cartao"><h2 class="zEuJaa_titulo">Moqueca</h2></article>
```

O nome ganhou um “sobrenome”. Outro arquivo pode ter a sua própria `.cartao`, com outro visual, e as duas convivem na mesma página. Não é preciso `"use client"`: isso tudo é resolvido no build.

## Juntar classes

Para uma classe que só às vezes existe, monte o texto:

```tsx app/cardapio/selo.tsx
import estilos from "./selo.module.css";

export function Selo({ novo }: { novo: boolean }) {
  return <span className={`${estilos.selo} ${novo ? estilos.novo : ""}`}>Prato</span>;
}
```

```css app/cardapio/selo.module.css
.selo {
  padding: 4px 8px;
}

.novo {
  font-weight: bold;
}
```

## Quando usar cada um

| Preciso de | Use |
| --- | --- |
| Cores, fonte e base do site | `globals.css` |
| Estilo de um componente | CSS Module |
| Escrever rápido, sem criar arquivos | [Tailwind](/conceitos/tailwind-css-no-nextjs) |
| CSS de um pacote, como um calendário | `import "pacote/estilo.css"` no componente que o usa |

## Erros comuns

> [!nao] CSS global dentro de uma página
>
> Ele é carregado quando a pessoa entra na página e **não sai** quando ela vai embora. O estilo de uma tela aparece na outra, e só às vezes. Use um Module.

> [!nao] Escrever o nome da classe direto
>
> `className="cartao"` não encontra nada, porque a classe agora tem outro nome. Use `estilos.cartao`.

> [!atencao] Quando dois estilos disputam o mesmo elemento
>
> Vence o que foi importado por último. Em desenvolvimento a ordem pode ser diferente da produção, então confira o resultado com `next build`. Se você depende dessa ordem, é sinal de que o componente deveria aceitar uma opção, como `tamanho="grande"`.
