> [!analogia] As marcas de altura na porta
>
> "A partir desta marca, pode ir no brinquedo." Cada breakpoint é uma marca: quem passa dela ganha as regras dela, **e** as das marcas de baixo.

## Os que já vêm

| Prefixo | A partir de | CSS gerado |
| --- | --- | --- |
| `sm:` | 40rem (640px) | `@media (width >= 40rem)` |
| `md:` | 48rem (768px) | `@media (width >= 48rem)` |
| `lg:` | 64rem (1024px) | `@media (width >= 64rem)` |
| `xl:` | 80rem (1280px) | `@media (width >= 80rem)` |
| `2xl:` | 96rem (1536px) | `@media (width >= 96rem)` |

## Faixas

| Escreva | Vale |
| --- | --- |
| `max-md:hidden` | Abaixo de 768px |
| `md:max-lg:flex` | De 768 até 1024px |
| `min-[500px]:flex` | A partir de um valor livre |

## Os seus

```css
@theme {
  --breakpoint-xs: 30rem;       /* cria xs: */
  --breakpoint-3xl: 120rem;     /* cria 3xl: */
  --breakpoint-2xl: initial;    /* remove 2xl: */
}
```

> [!atencao] Sempre em `rem`
>
> O Tailwind ordena os breakpoints pelo valor. Misturar `px` com os `rem` do padrão bagunça a ordem, e uma tela maior pode perder para uma menor.

> [!nao] Um breakpoint para cada celular
>
> Aparelhos mudam todo ano. Alargue a janela devagar: onde o layout ficar feio, ali é o ponto.
