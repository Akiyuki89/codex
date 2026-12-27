> [!definicao]
>
> Este é um **mapa dos tropeços** mais frequentes: o que a mensagem diz, o que ela **quer dizer** e como consertar.

> [!analogia] Os buracos da rua
>
> Quem mora ali já desvia do buraco sem pensar. O visitante cai nele, e cai no mesmo em que todos caíram. Uma placa antes do buraco poupa o pneu. Esta página é uma coleção de placas, posta por quem já caiu.

```animacao
buracos-da-rua-react
```

## Too many re-renders

```text
Too many re-renders. React limits the number of renders to prevent an infinite loop.
```

O estado muda **durante** a renderização, que renderiza de novo, que muda o estado:

```tsx Laço
function Laco() {
  const [aberto, setAberto] = useState(false);
  return <button onClick={setAberto(true)}>{aberto ? "Aberto" : "Fechado"}</button>;
}
```

Os parênteses **chamam** a função agora. Passe a função, para ela ser chamada no clique: `onClick={() => setAberto(true)}`. O TypeScript acusa esse erro antes de você rodar.

## Objects are not valid as a React child

```text
Objects are not valid as a React child (found: object with keys {nome})
```

Você pôs um objeto entre chaves: `<p>{usuario}</p>`. O React mostra textos e números, e não sabe desenhar um objeto. Escolha o campo: `{usuario.nome}`. Com datas é igual: formate antes. Um componente `async` no navegador dá outro aviso, que fala em **`async Client Component`**: tire o `async` e busque os dados [de outro jeito](/conceitos/tanstack-query).

## Invalid hook call

```text
Invalid hook call. Hooks can only be called inside of the body of a function component.
```

São três causas, nesta ordem de frequência:

1. Hook fora de um componente: dentro de um evento, de uma função comum ou solto no arquivo.
2. Componente chamado como função: `Cartao()` em vez de `<Cartao />`.
3. **Duas cópias do React** no projeto. Confira com `npm ls react`.

## Rendered more hooks than during the previous render

Há um hook depois de um `return` ou dentro de um `if`. Suba todos para o topo do componente, como pedem as [regras dos hooks](/conceitos/introducao-aos-hooks).

## Element type is invalid

```text
Element type is invalid: expected a string (for built-in components) or a class/function (for composite components) but got: undefined.
```

O componente importado **não existe** com aquele nome. Quase sempre é a troca entre `import Botao from "./Botao"` e `import { Botao } from "./Botao"`. O primeiro pede `export default`.

## Outras mensagens, em uma linha

| A mensagem fala em | Causa | Conserto |
| --- | --- | --- |
| `unique "key" prop` | Lista sem `key` | [Um id do dado](/conceitos/listas-e-chaves) |
| `changing an uncontrolled input to be controlled` | O `value` começou `undefined` | Comece com `""` |
| `Cannot update a component while rendering a different component` | O filho muda o pai ao renderizar | Leve para um evento |
| `Maximum update depth exceeded` | Efeito que muda a própria dependência, sem parar | [Reveja as dependências](/conceitos/array-de-dependencias) |
| `Hydration failed` | O servidor e o navegador desenharam coisas diferentes | [Veja as causas](/conceitos/ssr-e-csr) |

## Os que não dão erro

### Um zero solto na tela

```tsx Zero.tsx
export function Avisos({ total }: { total: number }) {
  return <div>{total && <p>{total} avisos novos</p>}</div>;
}
```

Com `total` igual a 0, aparece **`0`**. O `&&` devolve o lado esquerdo quando ele é falso, e o React mostra números. Escreva `total > 0 && …`.

### A tela que não muda

Você alterou a lista por dentro, com `push` ou `sort`. [Crie outra](/conceitos/atualizar-objetos-e-listas-no-estado).

### O valor antigo

O `console.log` logo depois do `set`, ou o timer que sempre vê zero. São a [fila](/conceitos/batching-e-fila-de-atualizacoes) e a [closure velha](/conceitos/closures-velhas-no-react).

### O campo que perde o foco a cada letra

Há um [componente declarado dentro de outro](/conceitos/preservar-e-resetar-o-estado), ou uma `key` sorteada.

### Tudo acontece duas vezes

É o [StrictMode](/conceitos/componentes-puros-e-strict-mode), só em desenvolvimento, conferindo o seu código.

## Como investigar qualquer erro

```fluxo
Leia: a primeira linha, inteira
Ache: o seu arquivo na lista abaixo dela
Reduza: apague partes até o erro sumir
Compare: o que você tirou por último?
Entenda: antes de consertar
```

> [!atencao] Apague até funcionar
>
> A forma mais rápida de achar um defeito misterioso é **tirar metade** da tela. Sumiu? Estava na metade que saiu. Repita. Em cinco ou seis cortes você chega à linha, mesmo sem nenhuma pista.
