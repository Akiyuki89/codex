> [!analogia] A lista de compras
>
> O Tailwind lê a sua lista antes de ir ao mercado. "Leite" ele traz. "Le" + "algo que decido depois" ele **não traz**, e você só descobre em casa.

## Certo e errado

```tsx
// Errado: "bg-red-600" não está escrito em lugar nenhum
<div className={`bg-${cor}-600`} />

// Certo: as duas estão inteiras
<div className={erro ? "bg-red-600" : "bg-green-600"} />
```

```tsx
// Certo: um mapa de classes completas
const cores = {
  erro: "bg-red-600 text-white",
  sucesso: "bg-green-700 text-white",
  aviso: "bg-amber-300 text-black",
};

<div className={cores[tipo]} />
```

## Várias condições: `clsx`

```bash
npm install clsx
```

```tsx
import { clsx } from "clsx";

<a
  className={clsx(
    "rounded-lg px-4 py-2",
    ativo && "bg-emerald-700 text-white",
    !ativo && "text-slate-700 hover:bg-slate-100",
    { "pointer-events-none opacity-50": bloqueado },
  )}
/>;
```

Ele junta o que é verdadeiro e joga fora `false`, `null` e `undefined`.

> [!sim] O estado já é um atributo?
>
> `aria-current="page"` com `aria-[current=page]:bg-emerald-700` dispensa a condição. Veja [Estados com data e aria](/conceitos/data-e-aria-no-tailwind).

> [!nao] Guardar nomes de classe em variáveis CSS
>
> `:root { --botao: "bg-blue-500 p-4" }` não faz nada. Variável CSS guarda **valores**, como uma cor, e não uma lista de classes.
