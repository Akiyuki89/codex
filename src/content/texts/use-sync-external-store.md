> [!definicao]
>
> O **`useSyncExternalStore`** liga o componente a um valor que **mora fora do React**. Ele lê o valor, assina as mudanças e garante que **toda a tela mostre a mesma versão**.

> [!analogia] O relógio da estação
>
> Cada passageiro poderia confiar no próprio relógio, e um perderia o trem. Por isso todos olham para **o relógio grande** da plataforma. Ele não pertence a ninguém ali e avança sozinho. Quando o ponteiro anda, todos veem a mesma hora.

```animacao
relogio-da-estacao-react
```

## As três funções

```ts Formato
const valor = useSyncExternalStore(assinar, lerAgora, lerNoServidor);
```

| Função | O que faz |
| --- | --- |
| `assinar(avisar)` | Começa a ouvir. Chama `avisar` quando algo muda. Devolve como parar |
| `lerAgora()` | Devolve o valor **deste instante**, a “foto” (*snapshot*) |
| `lerNoServidor()` | Opcional. O valor no servidor, onde o navegador não existe |

## Uma store feita à mão

Uma store é menos misteriosa do que parece: um valor, uma lista de interessados e um aviso.

```ts placar.ts
let placar = { casa: 0, visitante: 0 };
const ouvintes = new Set<() => void>();

export function gol(time: "casa" | "visitante") {
  placar = { ...placar, [time]: placar[time] + 1 }; // objeto novo só quando muda
  ouvintes.forEach((avisar) => avisar());
}

export function assinar(avisar: () => void) {
  ouvintes.add(avisar);
  return () => {
    ouvintes.delete(avisar);
  };
}

export const lerPlacar = () => placar;
```

```tsx Telao.tsx
import { useSyncExternalStore } from "react";
import { assinar, gol, lerPlacar } from "./placar";

export function Telao() {
  const { casa, visitante } = useSyncExternalStore(assinar, lerPlacar);
  return <p>{casa} x {visitante}</p>;
}

export function Arbitro() {
  return <button onClick={() => gol("casa")}>Gol da casa</button>;
}
```

`gol` pode ser chamado de qualquer lugar, até de um código que não conhece o React. Todos os telões mudam juntos. O [Zustand](/conceitos/zustand) e o React Redux usam este hook por baixo.

## Por que não useState com useEffect?

Funciona na maior parte do tempo e falha em dois momentos:

1. **O valor muda entre a renderização e o efeito.** O aviso se perde, porque ninguém estava ouvindo ainda.
2. **O React divide a renderização em partes**, em uma [transição](/conceitos/use-transition). O valor muda no meio, metade da tela mostra o antigo e a outra metade, o novo. Isso se chama *tearing*, “rasgo”.

Este hook confere o valor antes de mostrar e refaz a renderização se ele tiver mudado.

## O erro do laço infinito

```ts Foto nova a cada leitura
import { lerPlacar } from "./placar";

export const lerErrado = () => ({ ...lerPlacar() });
```

O React compara a foto de agora com a anterior. Com um objeto novo a cada leitura, elas são sempre diferentes, e ele renderiza sem parar. No console aparece:

```text
The result of getSnapshot should be cached to avoid an infinite loop
```

Devolva **a mesma referência** enquanto nada mudou, como o `placar` da store acima. Ou leia um valor simples, como um número.

> [!sim] Quando usar
>
> API do navegador que muda sozinha (conexão, tamanho da tela, visibilidade da aba), uma store própria, um jogo ou um mapa feito sem React.

> [!nao] Quando não usar
>
> Se o valor pode ser um `useState` no componente certo, é lá que ele deve ficar. E dado de API pede um [cache de servidor](/conceitos/tanstack-query).

> [!atencao] Declare o assinar fora do componente
>
> Se `assinar` for criada dentro, ela é outra a cada renderização, e o React **cancela e assina de novo** todas as vezes. Fora do componente, ou com `useCallback` quando depende de uma prop, ela fica estável.
