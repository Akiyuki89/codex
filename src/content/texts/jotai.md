> [!definicao]
>
> O **Jotai** divide o estado global em **átomos**: pedacinhos independentes que qualquer componente lê e muda, do mesmo jeito que um `useState`.

> [!analogia] A planilha
>
> Cada célula guarda uma coisa. A célula do total tem uma fórmula: `=preço*quantidade`. Você muda a quantidade, e **só o total** se recalcula. O resto da planilha nem percebe.

```animacao
planilha-react
```

```bash
npm install jotai
```

## Células e fórmulas

```ts atomos.ts
import { atom } from "jotai";

export const precoAtom = atom(10);
export const quantidadeAtom = atom(1);

// a fórmula: lê outros átomos com "get"
export const totalAtom = atom((get) => get(precoAtom) * get(quantidadeAtom));
```

```tsx Loja.tsx
import { useAtom, useAtomValue } from "jotai";
import { quantidadeAtom, totalAtom } from "./atomos";

function Quantidade() {
  const [quantidade, setQuantidade] = useAtom(quantidadeAtom);
  return <button onClick={() => setQuantidade((q) => q + 1)}>{quantidade} un.</button>;
}

function Total() {
  const total = useAtomValue(totalAtom);
  return <p>Total: R$ {total}</p>;
}

export function Loja() {
  return (
    <>
      <Quantidade />
      <Total />
    </>
  );
}
```

`Quantidade` e `Total` não se conhecem e não há provider. Um clique leva a tela de `Total: R$ 10` para `Total: R$ 20`.

O átomo em si não guarda o valor: ele é só **a definição**, como o endereço da célula. O valor mora em uma store do Jotai.

## Os três hooks

| Hook | Devolve | Quando |
| --- | --- | --- |
| `useAtom` | Valor e função | Lê e muda |
| `useAtomValue` | Só o valor | Só mostra |
| `useSetAtom` | Só a função | Só muda, e **não renderiza** quando o valor muda |

## Ações: um átomo que escreve em outros

```ts acoes.ts
import { atom } from "jotai";
import { precoAtom, quantidadeAtom } from "./atomos";

export const aplicarCupomAtom = atom(null, (get, set, desconto: number) => {
  set(precoAtom, get(precoAtom) - desconto);
  set(quantidadeAtom, 1);
});
```

```tsx Cupom.tsx
import { useSetAtom } from "jotai";
import { aplicarCupomAtom } from "./acoes";

export function Cupom() {
  const aplicar = useSetAtom(aplicarCupomAtom);
  return <button onClick={() => aplicar(3)}>Usar cupom</button>;
}
```

O primeiro argumento é o que se lê: aqui, nada. O segundo é o que acontece ao chamar.

## Guardar no navegador

```ts tema.ts
import { atomWithStorage } from "jotai/utils";

export const temaAtom = atomWithStorage<"claro" | "escuro">("tema", "claro");
```

Usado com `useAtom`, ele grava no `localStorage` e até acompanha a mudança feita em outra aba.

## Jotai ou Zustand?

| | Zustand | Jotai |
| --- | --- | --- |
| Formato | Um objeto com tudo do assunto | Muitos átomos soltos |
| Direção | Do todo para o pedaço, com selector | Do pedaço para o todo, com fórmulas |
| Brilha em | Carrinho, sessão, preferências | Editores, painéis e filtros que dependem uns dos outros |

> [!sim] Bom sinal para o Jotai
>
> Você tem muitos valores e muitos cálculos entre eles, e cada parte da tela usa dois ou três.

> [!nao] Átomo criado dentro do componente
>
> `const a = atom(0)` na renderização cria outra célula a cada vez, e a tela pode entrar em laço. Declare no arquivo, fora da função.

> [!atencao] E o Recoil?
>
> Foi quem popularizou os átomos no React, mas o projeto foi arquivado e não recebe mais correções. Em código que ainda o usa, o Jotai é o caminho mais parecido.
