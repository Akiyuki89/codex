> [!definicao]
>
> Um componente é **puro** quando, com as **mesmas props e o mesmo estado**, devolve sempre a **mesma tela** e **não muda nada** que já existia fora dele.

> [!analogia] A receita de bolo
>
> Uma boa receita dá o mesmo bolo toda vez que você usa os mesmos ingredientes. Uma receita ruim diz “use o que sobrou da última vez”. O primeiro bolo sai bom, e o segundo, dobrado. Para descobrir se a receita presta, o confeiteiro **faz duas vezes** e compara.

```animacao
receita-duas-vezes-react
```

## Uma receita que falha

```tsx Mesa.tsx
let convidados = 0; // mora fora do componente

export function Lugar() {
  convidados = convidados + 1; // muda algo de fora: impuro
  return <li>Lugar do convidado {convidados}</li>;
}

export function Mesa() {
  return (
    <ul>
      <Lugar />
      <Lugar />
      <Lugar />
    </ul>
  );
}
```

O resultado depende de **quantas vezes** alguém já renderizou. Com o StrictMode ligado, a lista sai errada na sua frente:

```text
Lugar do convidado 2
Lugar do convidado 4
Lugar do convidado 6
```

A correção é receber o valor pronto, por prop:

```tsx MesaPura.tsx
function Lugar({ convidado }: { convidado: number }) {
  return <li>Lugar do convidado {convidado}</li>;
}

export function Mesa() {
  return (
    <ul>
      <Lugar convidado={1} />
      <Lugar convidado={2} />
      <Lugar convidado={3} />
    </ul>
  );
}
```

## O que pode e o que não pode

Durante a renderização:

| Pode | Não pode |
| --- | --- |
| Ler props, estado e contexto | Mudar uma prop, o estado ou uma variável de fora |
| Fazer contas e montar listas | Buscar dados, gravar no navegador, mudar o título da página |
| Criar uma lista **ali dentro** e dar `push` nela | Dar `push` ou `sort` em uma lista que **chegou** por prop |

O que não pode na renderização tem lugar certo: quase sempre um **evento**, como o clique. Se for preciso sincronizar com algo de fora, um [efeito](/conceitos/efeitos-no-react).

O caso que mais engana é o `sort`, porque ele altera a lista original:

```tsx Ranking.tsx
export function Ranking({ pontos }: { pontos: number[] }) {
  const emOrdem = [...pontos].sort((a, b) => b - a); // copia antes
  return <p>{emOrdem.join(", ")}</p>;
}
```

`pontos.toSorted(…)` faz o mesmo: devolve uma lista nova e não toca na antiga.

## StrictMode: o confeiteiro desconfiado

```tsx main.tsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Mesa } from "./MesaPura";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Mesa />
  </StrictMode>,
);
```

Só em **desenvolvimento**, ele faz duas coisas:

1. **Renderiza cada componente duas vezes.** Se for puro, ninguém percebe.
2. **Liga, desliga e liga de novo cada efeito** quando o componente aparece. Se faltou a [limpeza](/conceitos/cleanup-do-use-effect), o problema salta aos olhos.

Em produção, tudo roda uma vez só.

> [!nao] Tirar o StrictMode porque “está rodando duas vezes”
>
> É como tirar a pilha do detector de fumaça. O defeito continua, só que agora quem vai encontrá-lo é o seu usuário.

## Por que o React faz tanta questão

Como a receita é confiável, ele pode renderizar de novo, parar no meio, jogar fora e recomeçar, ou reaproveitar um resultado antigo. O [React Compiler](/conceitos/react-compiler) depende disso para funcionar.

> [!atencao] Data e sorteio também são impuros
>
> `new Date()` e `Math.random()` dão um valor diferente a cada chamada. Leia-os em um evento ou no valor inicial do estado, com `useState(() => Math.random())`, e a tela para de mudar sozinha.
