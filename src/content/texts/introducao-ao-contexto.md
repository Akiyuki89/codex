## O que é a Context API?

> [!definicao]
>
> A **Context API** é o recurso do React para compartilhar um valor com toda uma parte da árvore, sem passar props em cada nível.

São três peças:

- **Contexto:** o canal, criado com `createContext`.
- **Provider:** quem fornece o valor aos componentes de dentro.
- **Consumidor:** quem lê o valor com `useContext`.

```animacao
contexto-atravessa-a-arvore
```

## 1. Criar o contexto

```tsx ContadorContexto.ts
import { createContext } from "react";

type Contador = {
  total: number;
  somar: () => void;
  subtrair: () => void;
};

export const ContadorContexto = createContext<Contador | null>(null);
```

O argumento é o **valor padrão**. Ele só é usado quando não há nenhum provider acima.

## 2. Criar o provider

O provider guarda o estado e **delimita** onde o contexto vale. Ele recebe `children` e envolve os componentes.

```tsx ContadorProvider.tsx
import { useState, type ReactNode } from "react";
import { ContadorContexto } from "./ContadorContexto";

export function ContadorProvider({ children }: { children: ReactNode }) {
  const [total, setTotal] = useState(0);

  const somar = () => setTotal((atual) => atual + 1);
  const subtrair = () => setTotal((atual) => atual - 1);

  return (
    <ContadorContexto value={{ total, somar, subtrair }}>
      {children}
    </ContadorContexto>
  );
}
```

> [!atencao] Cadê o .Provider?
>
> Desde o React 19, o próprio contexto é o provider: `<ContadorContexto value={…}>`. A forma antiga, `<ContadorContexto.Provider>`, ainda funciona e aparece em muito código por aí.

## 3. Envolver a aplicação

```tsx App.tsx
export function App() {
  return (
    <ContadorProvider>
      <Visor />
      <Botoes />
    </ContadorProvider>
  );
}
```

Coloque o provider **o mais perto possível** de quem usa. Só vai para a raiz o que a aplicação inteira precisa, como o tema.

## 4. Ler e alterar

```tsx
import { useContext } from "react";
import { ContadorContexto } from "./ContadorContexto";

function Visor() {
  const contador = useContext(ContadorContexto);
  return <p>Contador: {contador?.total}</p>;
}

function Botoes() {
  const contador = useContext(ContadorContexto);

  return (
    <>
      <button onClick={contador?.somar}>Somar</button>
      <button onClick={contador?.subtrair}>Subtrair</button>
    </>
  );
}
```

Não existe um “setContexto”. Para **alterar** o contexto, o provider entrega uma função junto com o valor. O botão chama a função, o estado do provider muda, e todos que leem recebem o valor novo.

O `contador?.` incomoda. O próximo tópico resolve isso com um hook.

## Quando usar

> [!sim] Bom para
>
> Tema, idioma, usuário logado: dados que muitos leem e que mudam pouco.

> [!nao] Ruim para
>
> Fugir de passar uma prop por dois níveis. Props deixam claro de onde o dado vem. Às vezes, basta passar o componente pronto como `children`.
