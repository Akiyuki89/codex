## O que são Hooks?

> [!definicao]
>
> **Hooks** são funções que ligam o seu componente aos recursos do React, como estado, efeitos e contexto. O nome de todos começa com **`use`**.

Eles chegaram no **React 16.8**, em 2019. Antes, estado e ciclo de vida só existiam em componentes de classe.

## O que eles resolveram

- **Lógica presa ao componente:** não havia uma forma simples de levar o estado e o comportamento de um lugar para outro. Hoje, basta um hook próprio.
- **Assuntos espalhados:** em uma classe, abrir a conexão ficava em um método e fechar em outro. Com um efeito, as duas partes ficam juntas.
- **O `this`:** uma fonte constante de erros, que deixou de existir.

## Os principais

| Hook | Para que serve |
| --- | --- |
| `useState` | Guardar um valor que muda a tela |
| `useEffect` | Sincronizar com algo de fora do React |
| `useRef` | Guardar um valor sem mudar a tela, ou alcançar um elemento |
| `useContext` | Ler um valor compartilhado por um componente acima |
| `useReducer` | Organizar um estado com muitas transições |
| `useMemo` e `useCallback` | Reaproveitar um cálculo ou uma função |

Os dois primeiros resolvem a maior parte do dia a dia.

## As regras dos Hooks

### 1. Chame sempre no topo

Nunca dentro de `if`, laço, função interna ou depois de um `return`.

### 2. Chame só em componentes e em outros hooks

Uma função comum não pode usar hooks. Se ela precisa, vire um hook, com nome começando por `use`.

---

> [!nao] Hook dentro de uma condição
>
> `if (logado) { const [nome, setNome] = useState(""); }`

> [!sim] Hook no topo, condição depois
>
> `const [nome, setNome] = useState("");` e o `if (logado)` na linha seguinte.

## Por que a ordem importa?

O React não sabe o nome das suas variáveis. Ele guarda os estados em uma **fila** e os devolve pela ordem das chamadas. Se um hook some em uma renderização, todos os seguintes saem do lugar, e o React interrompe com **Rendered fewer hooks than expected**.

```animacao
hooks-pela-ordem
```

> [!sim] Deixe o lint vigiar
>
> O `eslint-plugin-react-hooks` acusa as duas regras e também as dependências esquecidas. O Next.js já traz a regra pronta.

> [!atencao] A exceção é o use
>
> A função `use`, do React 19, pode ser chamada dentro de `if` e de laços. Apesar do nome, ela não segue a primeira regra. A segunda continua valendo.
