> [!analogia] A régua marcada de 4 em 4
>
> Com uma régua dessas, ninguém corta uma tábua de 13 e outra de 14. Tudo encaixa, porque todos usam **as mesmas marcas**.

```animacao
tw-escala
```

## A conta

`número × 0.25rem`. Com a letra padrão do navegador, é `número × 4px`:

| Classe | rem | Pixels |
| --- | --- | --- |
| `p-1` | 0.25 | 4 |
| `p-2` | 0.5 | 8 |
| `p-4` | 1 | 16 |
| `p-6` | 1.5 | 24 |
| `p-8` | 2 | 32 |
| `p-px` | - | 1 |

Na versão 4, qualquer número funciona: `p-13`, `mt-21`, `w-76`.

## Dentro, fora e entre

```html-vivo tailwind
<div class="bg-amber-200 p-6">
  <p class="mb-4">O amarelo é o <b>p-6</b>. Este texto tem <b>mb-4</b> embaixo.</p>
  <div class="flex gap-4">
    <span class="bg-emerald-700 px-3 py-1 text-white">um</span>
    <span class="bg-emerald-700 px-3 py-1 text-white">dois</span>
    <span class="bg-emerald-700 px-3 py-1 text-white">três</span>
  </div>
</div>
```

| Use | Para |
| --- | --- |
| `p-*` | Espaço entre a borda e o conteúdo |
| `gap-*` | Espaço entre itens de um `flex` ou `grid` |
| `m-*` | Empurrar um elemento específico |
| `mx-auto` | Centralizar na horizontal algo com largura |

## Tamanhos

| Classe | Resultado |
| --- | --- |
| `w-full` | Toda a largura disponível |
| `w-1/2` | Metade |
| `max-w-md` | No máximo 28rem |
| `size-10` | 2.5rem de largura e de altura |
| `min-h-dvh` | Pelo menos a altura da tela visível |
| `w-fit` | O tamanho do conteúdo |

> [!nao] `h-` fixo em caixa com texto
>
> Se a pessoa aumenta a letra, o texto vaza. Use `min-h-*` ou deixe o `padding` definir a altura.

> [!sim] Largura de leitura
>
> `max-w-prose` limita a linha a 65 caracteres. Linhas muito longas cansam.
