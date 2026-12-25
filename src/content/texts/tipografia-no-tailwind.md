> [!analogia] O tom de voz
>
> **Tamanho** é o volume. **Peso** é a ênfase. **Altura da linha** é a respiração entre as frases. Gritar tudo não destaca nada.

```html-vivo tailwind
<article class="max-w-md">
  <p class="text-sm font-semibold tracking-wide text-emerald-700 uppercase">Receitas</p>
  <h2 class="mt-1 text-3xl font-bold tracking-tight text-balance text-slate-900">
    Pão caseiro sem sova
  </h2>
  <p class="mt-3 leading-7 text-slate-700">
    Quatro ingredientes e uma noite de descanso. O tempo faz o trabalho que seria do seu braço.
  </p>
  <p class="mt-3 truncate text-slate-600">
    Esta linha é longa demais para caber aqui e por isso termina com três pontos.
  </p>
</article>
```

## Tamanhos

| Classe | Tamanho |
| --- | --- |
| `text-xs` | 0.75rem (12px) |
| `text-sm` | 0.875rem (14px) |
| `text-base` | 1rem (16px) |
| `text-lg` | 1.125rem (18px) |
| `text-xl` | 1.25rem (20px) |
| `text-2xl` | 1.5rem (24px) |
| `text-4xl` | 2.25rem (36px) |

Vai até `text-9xl`.

## O resto

| Classe | Faz |
| --- | --- |
| `font-normal` `font-medium` `font-semibold` `font-bold` | Peso 400, 500, 600 e 700 |
| `leading-6`, `leading-relaxed` | Altura da linha |
| `text-base/7` | Tamanho e altura da linha de uma vez |
| `text-left` `text-center` `text-right` | Alinhamento |
| `underline` `line-through` | Decoração |
| `text-balance` | Equilibra as linhas de um título |
| `line-clamp-3` | Corta depois de três linhas |

> [!sim] Tamanho não é hierarquia no HTML
>
> `text-3xl` em um `<p>` não o transforma em título. Use `<h2>` e escolha o tamanho com a classe.

> [!atencao] Textos longos vindos de Markdown
>
> Você não consegue colocar classes em cada parágrafo. O plugin oficial de tipografia resolve com uma classe só: `prose`. Veja [Plugins](/conceitos/plugins-do-tailwind).
