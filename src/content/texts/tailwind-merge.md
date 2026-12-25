> [!analogia] A última palavra
>
> "Quero café. Não, chá." O garçom bom traz **só o chá**. Sem o tailwind-merge, chegam os dois na mesa, e quem escolhe é a cozinha.

```animacao
tw-merge
```

## O problema

```html-vivo tailwind
<p class="bg-emerald-200 p-2 p-8">p-2 p-8</p>
<p class="mt-2 bg-emerald-200 p-8 p-2">p-8 p-2</p>
```

As duas ficam **iguais**. Inverter no HTML não mudou nada, porque no CSS gerado o `p-8` vem depois nas duas.

## A solução

```bash
npm install tailwind-merge clsx
```

```ts lib/cn.ts
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...classes: ClassValue[]) {
  return twMerge(clsx(classes));
}
```

```tsx
function Cartao({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("rounded-lg bg-white p-4", className)} {...props} />;
}

<Cartao className="p-8" />;   // rounded-lg bg-white p-8
```

O `p-4` saiu, e o resto ficou.

> [!atencao] Ele roda no navegador
>
> O tailwind-merge conhece centenas de classes, e isso pesa alguns kilobytes de JavaScript. Em um componente que não recebe `className`, use só `clsx`.

> [!atencao] Nomes seus no tema
>
> Se você criou `text-gigante`, ele pode confundir tamanho com cor. Ensine com `extendTailwindMerge`.

> [!sim] Precisa mudar muito de fora?
>
> Então falta uma [variante](/conceitos/variantes-no-tailwind). `className` é para posição e margem, e não para redesenhar o botão.
