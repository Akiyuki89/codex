> [!analogia] O cardápio com tamanhos
>
> "Café: pequeno, médio ou grande. Com ou sem leite." O cliente escolhe das opções, e quem não diz nada recebe **o médio, sem leite**. O `cva` é esse cardápio.

```bash
npm install class-variance-authority
```

```tsx Botao.tsx
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";

const botao = cva("rounded-lg font-semibold transition-colors", {
  variants: {
    cor: {
      principal: "bg-emerald-700 text-white hover:bg-emerald-800",
      neutro: "bg-slate-200 text-slate-900 hover:bg-slate-300",
      perigo: "bg-red-700 text-white hover:bg-red-800",
    },
    tamanho: {
      medio: "px-5 py-2",
      grande: "px-7 py-3 text-lg",
    },
  },
  defaultVariants: { cor: "principal", tamanho: "medio" },
});

type BotaoProps = ComponentProps<"button"> & VariantProps<typeof botao>;

export function Botao({ cor, tamanho, className, ...props }: BotaoProps) {
  return <button type="button" className={botao({ cor, tamanho, className })} {...props} />;
}
```

```tsx
<Botao>Salvar</Botao>
<Botao cor="perigo" tamanho="grande">Excluir</Botao>
```

O resultado:

```html-vivo tailwind
<button type="button" class="rounded-lg bg-emerald-700 px-5 py-2 font-semibold
  text-white transition-colors hover:bg-emerald-800">Salvar</button>
<button type="button" class="ml-2 rounded-lg bg-red-700 px-7 py-3 text-lg
  font-semibold text-white transition-colors hover:bg-red-800">Excluir</button>
```

## Uma combinação especial

```ts
compoundVariants: [
  { cor: "perigo", tamanho: "grande", className: "uppercase" },
],
```

Só vale quando as **duas** escolhas acontecem juntas.

> [!sim] Precisa mesmo?
>
> Uma variante só? Um objeto simples resolve, como em [Classes condicionais](/conceitos/classes-condicionais-no-tailwind). O `cva` compensa a partir de duas dimensões, como cor **e** tamanho.
