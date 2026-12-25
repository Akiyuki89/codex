> [!analogia] Colocar a sua cor na loja de tintas
>
> A loja já tem centenas de cores. Você leva a da sua marca e **registra no catálogo**. A partir daí, qualquer pincel, rolo ou spray da loja sai nela. O `@theme` é o registro.

```animacao
tw-tema
```

## Criar a sua cor

```html-vivo tailwind
<div class="rounded-cartao border-2 border-marca bg-marca/10 p-6">
  <h2 class="font-titulo text-2xl text-marca">Uma cor, três usos</h2>
  <button class="mt-3 rounded-cartao bg-marca px-4 py-2 text-white">Assinar</button>
</div>
```

```css-vivo
@import "tailwindcss";

@theme {
  --color-marca: #5b3fa0;
  --font-titulo: Georgia, serif;
  --radius-cartao: 1rem;
}
```

Uma variável criou `border-marca`, `bg-marca`, `text-marca` e até `bg-marca/10`, com transparência.

## O nome decide o que nasce

| Variável | Classes que aparecem |
| --- | --- |
| `--color-marca` | `bg-marca`, `text-marca`, `border-marca`... |
| `--font-titulo` | `font-titulo` |
| `--text-gigante` | `text-gigante` |
| `--radius-cartao` | `rounded-cartao` |
| `--shadow-suave` | `shadow-suave` |
| `--breakpoint-3xl` | `3xl:` antes de qualquer classe |
| `--spacing` | A medida base de toda a escala |
| `--animate-surgir` | `animate-surgir` |

## Trocar tudo pelo seu

```css
@theme {
  --color-*: initial;          /* apaga todas as cores do padrão */
  --color-white: white;
  --color-marca: #5b3fa0;
  --color-tinta: #1b2430;
}
```

Agora `bg-red-500` não existe mais. Ninguém usa uma cor fora da identidade por engano.

> [!atencao] `@theme` ou `:root`?
>
> Use `@theme` quando quer **classes**. Use `:root` para uma variável comum, que não precisa virar classe.

> [!dominio] E o `tailwind.config.js`?
>
> É o jeito da versão 3. A 4 ainda consegue ler um, com `@config "../tailwind.config.js"`, para migrar aos poucos.
