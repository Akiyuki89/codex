> [!analogia] Acessórios da furadeira
>
> A furadeira já fura. O kit acrescenta lixar e parafusar. Compre o que vai usar, e veja antes se **já não veio na caixa**.

## Tipografia: `prose`

Para um texto que chega pronto, de Markdown ou de um CMS:

```bash
npm install --save-dev @tailwindcss/typography
```

```css
@import "tailwindcss";
@plugin "@tailwindcss/typography";
```

```html
<article class="prose lg:prose-lg">
  <h1>Título</h1>
  <p>Todo o texto aqui dentro ganha tamanho, espaço e marcadores.</p>
  <ul><li>Sem nenhuma classe nos filhos</li></ul>
</article>
```

| Classe | Faz |
| --- | --- |
| `prose-lg` | Texto maior |
| `prose-slate` | Tom de cinza |
| `dark:prose-invert` | Modo escuro |
| `prose-a:text-emerald-700` | Muda só os links |
| `not-prose` | Um trecho que fica de fora |

## Formulários

```bash
npm install --save-dev @tailwindcss/forms
```

```css
@plugin "@tailwindcss/forms";
```

## O que já vem na versão 4

| Plugin antigo | Hoje |
| --- | --- |
| `@tailwindcss/aspect-ratio` | `aspect-video`, `aspect-3/2` |
| `@tailwindcss/container-queries` | `@container` e `@md:` |
| `@tailwindcss/line-clamp` | `line-clamp-3` |

> [!atencao] `plugins: [require(...)]`
>
> É da versão 3, no `tailwind.config.js`. Na 4, use `@plugin` no CSS.
