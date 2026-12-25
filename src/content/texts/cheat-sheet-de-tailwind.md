## A escala

| Número | 1 | 2 | 3 | 4 | 6 | 8 | 12 | 16 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Pixels | 4 | 8 | 12 | 16 | 24 | 32 | 48 | 64 |

## Layout

| Quero | Classe |
| --- | --- |
| Lado a lado, em coluna | `flex`, `flex flex-col` |
| Centralizar tudo | `flex items-center justify-center` |
| Espalhar nas pontas | `flex justify-between` |
| Três colunas | `grid grid-cols-3 gap-4` |
| Colunas que se ajustam | `grid-cols-[repeat(auto-fit,minmax(12rem,1fr))]` |
| Conteúdo no centro da página | `mx-auto max-w-5xl px-4` |
| Selo no canto | `relative` no pai, `absolute -top-2 -right-2` no filho |
| Grudar no topo | `sticky top-0` |
| Esconder só da tela | `sr-only` |

## Espaço e tamanho

| Quero | Classe |
| --- | --- |
| Dentro, fora, entre itens | `p-4`, `m-4`, `gap-4` |
| Só horizontal, só vertical | `px-4`, `py-4` |
| Largura toda, metade | `w-full`, `w-1/2` |
| Quadrado | `size-10` |
| Altura da tela | `min-h-dvh` |

## Texto

| Quero | Classe |
| --- | --- |
| Tamanho | `text-sm`, `text-base`, `text-lg`, `text-2xl` |
| Peso | `font-medium`, `font-semibold`, `font-bold` |
| Altura da linha | `leading-7` |
| Cortar com três pontos | `truncate`, `line-clamp-3` |
| Largura boa de ler | `max-w-prose` |

## Visual

| Quero | Classe |
| --- | --- |
| Fundo, texto, borda | `bg-sky-700`, `text-white`, `border border-slate-300` |
| Transparência | `bg-black/50` |
| Cantos | `rounded-lg`, `rounded-full` |
| Sombra, contorno | `shadow-md`, `ring-2 ring-sky-700` |
| Degradê | `bg-linear-to-r from-sky-600 to-violet-700` |
| Imagem que preenche | `object-cover` |

## Quando

| Prefixo | Vale |
| --- | --- |
| `sm:` `md:` `lg:` `xl:` | De 640, 768, 1024 e 1280 pixels para cima |
| `max-md:` | Abaixo de 768 |
| `@md:` | Pelo tamanho do `@container` |
| `hover:` `focus-visible:` `active:` `disabled:` | Estados |
| `group-hover:` `peer-checked:` `has-checked:` | Pai, irmão, filho |
| `aria-expanded:` `data-[x=y]:` `open:` | Atributos |
| `dark:` | Modo escuro |
| `first:` `odd:` `*:` | Posição, filhos |
| `motion-reduce:` | Menos movimento |

## Movimento

| Quero | Classe |
| --- | --- |
| Suavizar | `transition-colors duration-200` |
| Mover, aumentar, girar | `-translate-y-1`, `scale-105`, `rotate-45` |
| Pronto | `animate-spin`, `animate-pulse` |

## No CSS

```css
@import "tailwindcss";

@plugin "@tailwindcss/typography";
@source "../node_modules/@empresa/ui";

@theme {
  --color-marca: #5b3fa0;       /* bg-marca, text-marca */
  --breakpoint-3xl: 120rem;     /* 3xl: */
}

@custom-variant dark (&:where([data-tema=escuro], [data-tema=escuro] *));

@utility texto-vertical {
  writing-mode: vertical-rl;
}

@layer base {
  a { text-decoration: underline; }
}
```

## Sinais

| Escreva | Para |
| --- | --- |
| `w-[327px]` | Um valor livre |
| `bg-(--cor)` | Uma variável CSS |
| `-mt-2` | Negativo |
| `p-4!` | Forçar com `!important` |

> [!nao] Os três erros de sempre
>
> - Montar o nome em pedaços: `` `bg-${cor}-600` ``.
> - Achar que `sm:` é "no celular".
> - Tirar o contorno do foco sem colocar outro.
