> [!analogia] Lixar antes de pintar
>
> Cada navegador entrega a parede com uma textura diferente. O Preflight **lixa tudo**, para a sua tinta pegar igual em qualquer lugar.

## O que ele faz

```html-vivo tailwind
<h1>Sou um h1, sem nenhuma classe</h1>
<ul><li>Uma lista</li><li>sem marcadores</li></ul>
<hr class="my-4">
<h1 class="text-3xl font-bold">Um h1 com classes</h1>
<ul class="list-disc pl-5"><li>Uma lista</li><li>com marcadores</li></ul>
```

| O que muda | Por quê |
| --- | --- |
| Sem margem em títulos, parágrafos e listas | O espaço sai da sua escala |
| `h1` a `h6` com o tamanho do texto | O tamanho é uma escolha sua |
| Listas sem marcador | A maioria é menu |
| Imagens em bloco, com no máximo 100% de largura | Não vazam da caixa |
| Toda borda começa com 0 | `border` já funciona sozinho |

> [!atencao] Um HTML antigo "quebrou"?
>
> Instalar o Tailwind em um site pronto muda a aparência dele na hora, por causa do Preflight. Dá para importar sem ele:
>
> ```css
> @layer theme, base, components, utilities;
> @import "tailwindcss/theme.css" layer(theme);
> @import "tailwindcss/utilities.css" layer(utilities);
> ```

## Os seus padrões

```css
@import "tailwindcss";

@layer base {
  body { font-family: var(--font-sans); line-height: 1.6; }
  a { text-decoration: underline; }
}
```

> [!sim] Lista sem marcador que ainda é lista
>
> O VoiceOver, no Safari, pode deixar de anunciar "lista" quando o marcador some. Se isso importa ali, escreva `<ul role="list">`.
