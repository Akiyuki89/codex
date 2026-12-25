## O problema

Usar o contexto direto exige, em cada componente, importar o `useContext`, importar o contexto e conferir se ele não é nulo. A solução é esconder isso em um **hook próprio**.

## O hook

```tsx contador.tsx
import { createContext, useContext, useState, type ReactNode } from "react";

type Contador = { total: number; somar: () => void };

const ContadorContexto = createContext<Contador | null>(null);

export function ContadorProvider({ children }: { children: ReactNode }) {
  const [total, setTotal] = useState(0);
  const somar = () => setTotal((atual) => atual + 1);

  return (
    <ContadorContexto value={{ total, somar }}>{children}</ContadorContexto>
  );
}

export function useContador() {
  const contexto = useContext(ContadorContexto);

  if (!contexto) {
    throw new Error("useContador deve ser usado dentro de um ContadorProvider");
  }

  return contexto;
}
```

```tsx Visor.tsx
import { useContador } from "./contador";

export function Visor() {
  const { total } = useContador();
  return <p>Contador: {total}</p>;
}
```

## O que melhorou

- **Um import só:** o componente conhece o hook, e não o contexto.
- **Erro claro:** esquecer o provider avisa na hora, com o nome do que falta.
- **Tipo certo:** depois do `throw`, o TypeScript sabe que o valor não é nulo. O `?.` some.
- **Contexto privado:** ele nem é exportado. Só dá para usar do jeito previsto.

> [!sim] Vire padrão
>
> Contexto, provider e hook no mesmo arquivo, exportando só o provider e o hook. É a forma mais usada em projetos reais.

O plugin do Vite pode avisar que o arquivo mistura componente e hook. O código funciona. O que se perde é a atualização sem recarregar **ao editar aquele arquivo**. Se incomodar, separe o hook em outro.
