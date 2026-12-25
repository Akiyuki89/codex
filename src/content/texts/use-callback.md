## O que é?

> [!definicao]
>
> O **`useCallback`** guarda uma **função** entre as renderizações. Enquanto as dependências não mudam, ele devolve a mesma.

```tsx
const remover = useCallback((id: string) => {
  setItens((atuais) => atuais.filter((item) => item.id !== id));
}, []);
```

É o irmão do `useMemo`: um guarda o resultado de uma função, o outro guarda a própria função.

## Por que isso importaria?

A cada renderização, as funções do componente são criadas de novo. Quase sempre, tudo bem. Só faz diferença quando alguém **compara** a função:

- um componente envolvido em `memo`, que a recebe por prop;
- a lista de dependências de um `useEffect` ou de outro hook.

## Exemplo — com memo

```tsx
import { memo, useCallback, useState } from "react";

const Item = memo(function Item({ item, aoRemover }: ItemProps) {
  return (
    <li>
      {item.nome}
      <button onClick={() => aoRemover(item.id)}>Remover</button>
    </li>
  );
});

export function Lista({ iniciais }: { iniciais: ItemDaLista[] }) {
  const [itens, setItens] = useState(iniciais);
  const [texto, setTexto] = useState("");

  const remover = useCallback((id: string) => {
    setItens((atuais) => atuais.filter((item) => item.id !== id));
  }, []);

  return (
    <>
      <input
        aria-label="Novo item"
        value={texto}
        onChange={(evento) => setTexto(evento.target.value)}
      />
      <ul>
        {itens.map((item) => (
          <Item key={item.id} item={item} aoRemover={remover} />
        ))}
      </ul>
    </>
  );
}
```

Digitar no campo não renderiza os itens. O **`memo`** pula a renderização quando as props são iguais, e o `useCallback` mantém a função igual. Um sem o outro não adianta.

> [!sim] Prefira a forma que recebe o valor anterior
>
> `setTotal((n) => n + 1)` não precisa de `total` nas dependências. A função fica a mesma sempre.

> [!nao] useCallback em um botão comum
>
> `<button onClick={…}>` não compara nada. Memorizar a função ali não evita nenhuma renderização.

> [!atencao] Ele não evita criar a função
>
> A função nova é criada de qualquer jeito a cada renderização. O que o hook faz é **devolver a antiga** no lugar dela.
