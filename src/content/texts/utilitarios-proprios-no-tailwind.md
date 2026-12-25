> [!analogia] A sua ferramenta no painel da oficina
>
> `@utility` pendura a **sua** ferramenta no mesmo painel das outras. Como tem o gancho certo, ela serve em qualquer suporte: `hover:`, `md:`, `dark:`.

## Uma classe fixa

```html-vivo tailwind
<p class="papel-quadriculado rounded-lg border border-slate-300 p-8
  hover:sem-grade">Passe o mouse para apagar a grade</p>
```

```css-vivo
@import "tailwindcss";

@utility papel-quadriculado {
  background-image: linear-gradient(#0001 1px, transparent 1px), linear-gradient(90deg, #0001 1px, transparent 1px);
  background-size: 16px 16px;
}

@utility sem-grade {
  background-image: none;
}
```

O `hover:` funcionou sem você escrever nada para isso.

## Uma classe que recebe valor

```css
@utility recuo-* {
  text-indent: --spacing(--value(integer));
  text-indent: --value([length]);
}
```

Agora existem `recuo-4`, `recuo-8` e `recuo-[30px]`.

## Um prefixo seu

```html-vivo tailwind
<div data-epoca="natal" class="rounded-lg bg-slate-200 p-5 natal:bg-red-700
  natal:text-white">Feliz Natal!</div>
```

```css-vivo
@import "tailwindcss";

@custom-variant natal (&:where([data-epoca=natal], [data-epoca=natal] *));
```

Dentro do CSS comum, use uma variante com `@variant`:

```css
.meu-elemento {
  background: white;

  @variant dark { background: black; }
}
```

> [!atencao] `@layer utilities` não é mais o caminho
>
> Na versão 3, era assim que se criava uma classe. Na 4, uma classe feita desse jeito não funciona com `hover:` nem com `md:`. Use `@utility`.
