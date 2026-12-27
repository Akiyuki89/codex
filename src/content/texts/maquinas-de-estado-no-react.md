> [!definicao]
>
> Uma **máquina de estados** descreve um processo com três listas: as **situações** possíveis, os **eventos** e, para cada situação, **quais eventos valem**. O que não está escrito não acontece.

> [!analogia] A catraca do metrô
>
> Travada, ela só reage ao **cartão**: destrava. Destravada, só reage ao **empurrão**: você passa, e ela trava. Empurrar a catraca travada não faz nada. Não há um segurança conferindo. O mecanismo **não tem** esse movimento.

```animacao
catraca-react
```

## A catraca em código

Dá para fazer sem biblioteca, com um [`useReducer`](/conceitos/use-reducer):

```tsx Catraca.tsx
import { useReducer } from "react";

type Estado = "travada" | "liberada";
type Evento = "cartao" | "empurrao";

const mapa: Record<Estado, Partial<Record<Evento, Estado>>> = {
  travada: { cartao: "liberada" },
  liberada: { empurrao: "travada" },
};

function proximo(estado: Estado, evento: Evento): Estado {
  return mapa[estado][evento] ?? estado; // não está no mapa? fica onde está
}

export function Catraca() {
  const [estado, enviar] = useReducer(proximo, "travada");

  return (
    <>
      <p>Catraca {estado}</p>
      <button onClick={() => enviar("empurrao")}>Empurrar</button>
      <button onClick={() => enviar("cartao")}>Passar o cartão</button>
    </>
  );
}
```

Não há nenhum `if`. As regras estão no `mapa`, e dá para lê-lo em voz alta.

## Por que isso importa em uma tela

Um pagamento controlado por booleanos soltos permite clicar em “Pagar” duas vezes ou cancelar algo já pago. Você vai tapando com `if (!enviando && !pago && …)`, e sempre falta um.

| Situação | Eventos que valem |
| --- | --- |
| `revisando` | `PAGAR` |
| `pagando` | Nenhum da pessoa: só a resposta |
| `recusado` | `PAGAR` de novo |
| `pago` | Nenhum: fim |

O clique duplo não precisa de defesa: `pagando` **não tem** o evento `PAGAR`.

## Com o XState

O **XState** é a biblioteca mais usada para isso. Ele cuida também da chamada ao servidor:

```bash
npm install xstate @xstate/react
```

```ts pagamento.ts
import { fromPromise, setup } from "xstate";

export const pagamento = setup({
  types: { events: {} as { type: "PAGAR" } },
  actors: {
    cobrar: fromPromise(async () => {
      const resposta = await fetch("/api/cobranca", { method: "POST" });
      if (!resposta.ok) throw new Error("Recusado");
    }),
  },
}).createMachine({
  initial: "revisando",
  states: {
    revisando: { on: { PAGAR: "pagando" } },
    pagando: {
      invoke: { src: "cobrar", onDone: "pago", onError: "recusado" },
    },
    recusado: { on: { PAGAR: "pagando" } },
    pago: { type: "final" },
  },
});
```

```tsx Pagamento.tsx
import { useMachine } from "@xstate/react";
import { pagamento } from "./pagamento";

export function Pagamento() {
  const [atual, enviar] = useMachine(pagamento);

  if (atual.matches("pago")) return <p>Pagamento aprovado.</p>;

  return (
    <>
      {atual.matches("recusado") && <p role="alert">Cartão recusado.</p>}
      <button
        disabled={!atual.can({ type: "PAGAR" })}
        onClick={() => enviar({ type: "PAGAR" })}
      >
        {atual.matches("pagando") ? "Pagando…" : "Pagar"}
      </button>
    </>
  );
}
```

- **`invoke`** chama o `cobrar` ao entrar em `pagando`, e cada resposta leva a um estado.
- **`matches`** pergunta em que situação estamos.
- **`can`** pergunta se o evento vale agora. O botão se desliga sozinho.

O arquivo `pagamento.ts` não tem nada de React. Dá para testá-lo sem abrir tela nenhuma e desenhar o diagrama a partir dele, no editor visual da equipe do XState, o Stately.

> [!sim] Quando compensa
>
> Pagamento, gravação de áudio, chamada de vídeo, assistente com etapas, jogo. Processos em que **a ordem** importa.

> [!nao] Para um menu que abre e fecha
>
> Dois estados e nenhum passo proibido: `useState(false)` já é a máquina inteira.

> [!atencao] Desenhe antes de programar
>
> Quatro círculos e algumas setas em um papel revelam a pergunta que ninguém fez: “e se a internet cair **durante** o pagamento?”. Se há uma situação sem seta de saída, falta uma decisão no produto, e não no código.
