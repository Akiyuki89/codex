## O que é?

> [!definicao]
>
> O **Zustand** é uma store pequena que se usa como um hook. Sem provider, sem actions e sem reducers.

```bash
npm install zustand
```

## Criando e usando

```ts carrinho.ts
import { create } from "zustand";

type Carrinho = {
  itens: string[];
  adicionar: (item: string) => void;
  limpar: () => void;
};

export const useCarrinho = create<Carrinho>()((set) => ({
  itens: [],
  adicionar: (item) => set((state) => ({ itens: [...state.itens, item] })),
  limpar: () => set({ itens: [] }),
}));
```

```tsx Loja.tsx
function Total() {
  const total = useCarrinho((state) => state.itens.length);
  return <p>{total} itens</p>;
}

function Comprar() {
  const adicionar = useCarrinho((state) => state.adicionar);
  return <button onClick={() => adicionar("Caderno")}>Comprar</button>;
}
```

O `set` **mescla** o primeiro nível, como o `setState` das classes. Níveis de dentro você copia.

## Leia só o que precisa

A função passada ao hook é um selector. O componente só renderiza quando o resultado dela muda. É a vantagem sobre o contexto: aqui, `Comprar` não renderiza quando os itens mudam.

> [!nao] Selector que cria um objeto novo
>
> `useCarrinho((s) => ({ itens: s.itens, limpar: s.limpar }))` devolve um objeto diferente a cada vez e entra em **laço infinito**. Leia um campo por vez ou envolva com `useShallow`, de `zustand/react/shallow`.

## Salvando no navegador

```ts
import { persist } from "zustand/middleware";

export const useCarrinho = create<Carrinho>()(
  persist(
    (set) => ({ /* … igual ao de antes */ }),
    { name: "carrinho" },
  ),
);
```

## Qual escolher?

### Contexto

Já vem no React. Bom para valores que mudam pouco, como tema e sessão.

### Zustand

Pouco código e renderização precisa. Bom para a maioria dos aplicativos.

### Redux Toolkit

Regras claras e histórico de cada mudança. Bom para times grandes e estados complexos.

### TanStack Query

Para o que vem do servidor. Usa-se **junto** com um dos outros.

---

> [!sim] Na dúvida
>
> Separe primeiro o que é do servidor. O que sobra costuma ser pouco, e aí qualquer uma das opções serve.
