> [!analogia] O carimbo
>
> Assinar três documentos à mão, tudo bem. Trezentos, você manda fazer um **carimbo**. O componente é o carimbo: mudou o desenho nele, mudou em todos.

```animacao
tw-componente
```

## Antes e depois

```tsx
// A mesma linha em doze telas
<button className="rounded-lg bg-emerald-700 px-5 py-2 text-white hover:bg-emerald-800">Salvar</button>
```

```tsx Botao.tsx
import type { ComponentProps } from "react";

export function Botao(props: ComponentProps<"button">) {
  return (
    <button
      type="button"
      className="rounded-lg bg-emerald-700 px-5 py-2 text-white hover:bg-emerald-800"
      {...props}
    />
  );
}
```

```tsx
<Botao onClick={salvar}>Salvar</Botao>
```

## Às vezes, nem precisa

```tsx
{produtos.map((produto) => (
  <li key={produto.id} className="flex justify-between border-b border-slate-200 py-3">
    {produto.nome}
  </li>
))}
```

As classes aparecem **uma vez** no código, mesmo com mil itens na tela.

## Sem React

Todo sistema de templates tem algo parecido: *partials* no PHP, *includes* no Django, *components* no Blade e no Vue.

> [!atencao] No exemplo, `className` de fora apaga tudo
>
> `<Botao className="mt-4">` troca a linha inteira, por causa do `{...props}`. Para somar em vez de trocar, veja [tailwind-merge](/conceitos/tailwind-merge).

> [!nao] Um componente para cada `<div>`
>
> `<CaixaFlexComGap4>` só esconde classes que eram fáceis de ler. Extraia o que tem **nome no produto**: botão, cartão, aviso.
