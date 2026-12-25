## Mostrar uma lista

Use o `map` para transformar cada item dos dados em um elemento.

```tsx
interface Item {
  id: number;
  nome: string;
}

function ListaDeItens({ itens }: { itens: Item[] }) {
  return (
    <ul>
      {itens.map((item) => (
        <li key={item.id}>{item.nome}</li>
      ))}
    </ul>
  );
}

export function App() {
  const dados = [
    { id: 1, nome: "Caderno" },
    { id: 2, nome: "Caneta" },
    { id: 3, nome: "Borracha" },
  ];

  return <ListaDeItens itens={dados} />;
}
```

## O que é a key?

> [!definicao]
>
> A **key** é a identidade de um item dentro da lista. Com ela, o React sabe quem entrou, quem saiu e quem só mudou de lugar.

Ela não serve “para o aviso do console sumir”. Sem uma key correta, o React pode ligar o **estado de um item a outro**.

## Por que não usar o índice

O índice é a posição, e não a identidade. Veja o que acontece ao incluir um item no começo de uma lista em que cada linha tem um campo de texto:

```animacao
key-pelo-indice
```

| | Antes | Depois de incluir Z no início |
| --- | --- | --- |
| `key={indice}` | A: “nota do A” | **Z**: “nota do A”, A: vazio |
| `key={item.id}` | A: “nota do A” | Z: vazio, **A**: “nota do A” |

Com o índice, o texto digitado foi parar na linha errada. Nenhum erro aparece no console.

> [!sim] Uma boa key
>
> - Vem do dado: id do banco, código, `slug`.
> - É única **entre os irmãos**. Duas listas diferentes podem repetir valores.
> - É sempre a mesma para o mesmo item.

> [!nao] Uma key ruim
>
> - O índice, se a lista muda de ordem, recebe ou perde itens.
> - `Math.random()` ou `crypto.randomUUID()` durante a renderização. Toda vez é um item novo, e o estado se perde.

O índice é aceitável em uma lista **fixa**, que nunca muda de ordem nem de tamanho e cujas linhas não têm estado.

Se o dado não tem id, crie um **no momento em que o item é adicionado**, e não na hora de mostrar.

## Dois detalhes

A `key` **não chega ao componente** como prop. Se ele precisar do id, passe os dois:

```tsx
<Produto key={produto.id} id={produto.id} nome={produto.nome} />
```

Quando cada item gera mais de um elemento, use a forma longa do fragment. A curta, `<>`, não aceita `key`.

```tsx
import { Fragment } from "react";

type Termo = { id: number; nome: string; texto: string };

function Glossario({ termos }: { termos: Termo[] }) {
  return (
    <dl>
      {termos.map((termo) => (
        <Fragment key={termo.id}>
          <dt>{termo.nome}</dt>
          <dd>{termo.texto}</dd>
        </Fragment>
      ))}
    </dl>
  );
}
```
