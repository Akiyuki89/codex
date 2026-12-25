## O que são?

> [!definicao]
>
> Um **hook personalizado** é uma função sua, com nome começando por `use`, que chama outros hooks. Ele serve para reaproveitar **lógica** entre componentes.

## Exemplo — um contador

```tsx useContador.ts
import { useState } from "react";

export function useContador(inicial = 0) {
  const [total, setTotal] = useState(inicial);

  const somar = () => setTotal((atual) => atual + 1);
  const subtrair = () => setTotal((atual) => atual - 1);

  return { total, somar, subtrair };
}
```

```tsx Contador.tsx
import { useContador } from "./useContador";

export function Contador() {
  const { total, somar, subtrair } = useContador(10);

  return (
    <>
      <p>{total}</p>
      <button onClick={somar}>+</button>
      <button onClick={subtrair}>-</button>
    </>
  );
}
```

> [!atencao] Compartilha a lógica, e não o estado
>
> Dois componentes que chamam `useContador` têm dois contadores separados. Para dividir o **mesmo** valor, suba o estado ou use contexto.

## Outro exemplo — saber se há conexão

O ganho maior é esconder um efeito inteiro, com a limpeza junto:

```tsx useOnline.ts
import { useSyncExternalStore } from "react";

function assinar(avisar: () => void) {
  window.addEventListener("online", avisar);
  window.addEventListener("offline", avisar);
  return () => {
    window.removeEventListener("online", avisar);
    window.removeEventListener("offline", avisar);
  };
}

export function useOnline() {
  return useSyncExternalStore(
    assinar,
    () => navigator.onLine, // no navegador
    () => true,             // no servidor
  );
}
```

```tsx Aviso.tsx
function Aviso() {
  const online = useOnline();
  return online ? null : <p role="status">Você está sem conexão.</p>;
}
```

O **`useSyncExternalStore`** lê um valor que mora **fora** do React e se inscreve nas mudanças. É mais seguro do que juntar `useState` e `useEffect` na mão.

## Boas práticas

- **Dê nome ao que faz:** `useOnline`, `useCarrinho`. Fuja de `useDados` e `useMount`.
- **Um assunto por hook:** se ele faz três coisas, são três hooks.
- **Extraia depois de repetir:** um hook usado uma vez pode esconder mais do que ajuda.
- **Sem hooks dentro? É função comum:** `formatarPreco`, e não `useFormatarPreco`.

As regras valem aqui também: chame no topo e só a partir de componentes ou de outros hooks.
