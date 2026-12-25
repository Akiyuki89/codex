> [!analogia] A mudança de casa com transportadora
>
> A ferramenta oficial é a transportadora: embala, leva e monta quase tudo. **Você** confere se o quadro ficou torto.

## O caminho

```bash
git switch -c tailwind-4
npx @tailwindcss/upgrade
git diff
```

Ela troca as dependências, converte a configuração e renomeia as classes nos seus arquivos. Precisa do Node.js 20 ou mais novo.

## O que muda nos arquivos

| Versão 3 | Versão 4 |
| --- | --- |
| `@tailwind base; @tailwind components; @tailwind utilities;` | `@import "tailwindcss";` |
| `tailwind.config.js` | `@theme { }` no CSS |
| `content: [...]` | Automático, ou `@source` |
| `plugins: [require("...")]` | `@plugin "..."` |
| Plugin `tailwindcss` no PostCSS | `@tailwindcss/postcss` |
| `@layer utilities { .x { } }` | `@utility x { }` |

## Classes renomeadas

| Versão 3 | Versão 4 |
| --- | --- |
| `shadow-sm` → `shadow` | `shadow-xs` → `shadow-sm` |
| `rounded-sm` → `rounded` | `rounded-xs` → `rounded-sm` |
| `blur-sm` → `blur` | `blur-xs` → `blur-sm` |
| `outline-none` | `outline-hidden` |
| `ring` | `ring-3` |
| `bg-gradient-to-r` | `bg-linear-to-r` |
| `bg-opacity-50` | `bg-black/50` |
| `flex-shrink-0`, `flex-grow` | `shrink-0`, `grow` |
| `!p-4` | `p-4!` |
| `bg-[--cor]` | `bg-(--cor)` |

## O que muda sem avisar

- **Borda sem cor** usa a cor do texto, e não mais um cinza claro.
- **Botões** ficam com o cursor comum, como no navegador.
- **`hover:`** só vale em aparelhos com mouse.
- **`first:*:pt-0`** vira `*:first:pt-0`: as variantes são lidas da esquerda para a direita.

> [!atencao] Sass, Less e Stylus
>
> A versão 4 não foi feita para trabalhar junto com eles. O próprio Tailwind já junta arquivos, e o CSS já tem [aninhamento](/conceitos/css-nesting) e variáveis.

> [!nao] Migrar junto com uma troca de layout
>
> Se algo mudar na tela, você não sabe de quem é a culpa. Migre primeiro, publique, e só depois mexa no desenho.
