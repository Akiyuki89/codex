> [!analogia] O cargo, e não a pessoa
>
> "Fale com **a gerente**" funciona mesmo quando a pessoa muda. "Fale com a Marta" quebra quando a Marta sai. `bg-superficie` é o cargo. `bg-white` é a Marta.

```html-vivo tailwind
<div class="rounded-xl bg-superficie p-5 text-tinta ring-1 ring-contorno">
  <p>Tema claro</p>
  <button class="mt-3 rounded-lg bg-destaque px-4 py-2 text-sobre-destaque">
    Assinar
  </button>
</div>
<div data-tema="escuro" class="mt-3">
  <div class="rounded-xl bg-superficie p-5 text-tinta ring-1 ring-contorno">
    <p>Tema escuro, com as mesmas classes</p>
    <button class="mt-3 rounded-lg bg-destaque px-4 py-2 text-sobre-destaque">
      Assinar
    </button>
  </div>
</div>
```

```css-vivo
@import "tailwindcss";

:root {
  --superficie: white;
  --tinta: #1b2430;
  --contorno: #c9d2da;
  --destaque: #0b7a5b;
  --sobre-destaque: white;
}

[data-tema="escuro"] {
  --superficie: #10151d;
  --tinta: #f5f7fa;
  --contorno: #364452;
  --destaque: #67f5c5;
  --sobre-destaque: #10151d;
}

@theme inline {
  --color-superficie: var(--superficie);
  --color-tinta: var(--tinta);
  --color-contorno: var(--contorno);
  --color-destaque: var(--destaque);
  --color-sobre-destaque: var(--sobre-destaque);
}
```

> [!atencao] Por que `inline`?
>
> Sem ele, a cor é calculada uma vez, lá no topo da página, e o trecho com outro tema não muda. Com `inline`, a classe usa `var(--superficie)` direto, e cada pedaço lê o valor de onde está.

## Um conjunto que basta para começar

| Nome | Para |
| --- | --- |
| `fundo`, `superficie` | Página e cartões |
| `tinta`, `tinta-suave` | Texto principal e secundário |
| `contorno` | Bordas |
| `destaque`, `sobre-destaque` | Botão principal e o texto dele |
| `erro`, `sucesso`, `aviso` | Estados |

> [!sim] O par "sobre"
>
> `destaque` e `sobre-destaque` andam juntos. Quem usa o fundo já sabe qual cor de texto dá leitura.
