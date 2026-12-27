> [!definicao]
>
> Uma renderização é **desnecessária** quando o componente roda de novo e devolve **exatamente o mesmo**. Evitá-la só vale a pena quando ele é **pesado**.

> [!analogia] O interfone do prédio
>
> Chegou uma pizza para o 302. Se o porteiro toca **a sirene**, os quarenta apartamentos acordam, olham a porta e voltam a dormir. Com o **interfone**, só o 302 atende. O trabalho de otimizar é trocar a sirene pelo interfone.

```animacao
interfone-do-predio-react
```

## A sirene

```tsx Sirene.tsx
import { useState } from "react";
import { ListaPesada } from "./ListaPesada";

export function Pagina() {
  const [nome, setNome] = useState("");

  return (
    <>
      <input aria-label="Nome" value={nome} onChange={(e) => setNome(e.target.value)} />
      <p>Olá, {nome}</p>
      <ListaPesada /> {/* não usa o nome, e renderiza a cada letra */}
    </>
  );
}
```

O estado mora na `Pagina`. Cada letra renderiza a `Pagina` **e todos os filhos**, inclusive a lista.

## Mudança 1: desça o estado

Quem usa o `nome` são só o campo e a saudação. Tire os dois dali, com o estado junto:

```tsx EstadoPerto.tsx
import { useState } from "react";
import { ListaPesada } from "./ListaPesada";

function Saudacao() {
  const [nome, setNome] = useState("");

  return (
    <>
      <input aria-label="Nome" value={nome} onChange={(e) => setNome(e.target.value)} />
      <p>Olá, {nome}</p>
    </>
  );
}

export function Pagina() {
  return (
    <>
      <Saudacao />
      <ListaPesada />
    </>
  );
}
```

A lista não renderiza mais, e o código ficou mais claro.

## Mudança 2: passe a parte pesada como children

E se o estado precisa ficar **em volta** da lista?

```tsx ComChildren.tsx
import { useState, type ReactNode } from "react";
import { ListaPesada } from "./ListaPesada";

function Tema({ children }: { children: ReactNode }) {
  const [escuro, setEscuro] = useState(false);

  return (
    <div className={escuro ? "escuro" : "claro"}>
      <button onClick={() => setEscuro(!escuro)}>Trocar tema</button>
      {children}
    </div>
  );
}

export function Pagina() {
  return (
    <Tema>
      <ListaPesada />
    </Tema>
  );
}
```

Quem criou o `<ListaPesada />` foi a `Pagina`, que não renderizou. O `Tema` recebe **o mesmo elemento** de antes, e o React pula a lista.

## Mudança 3: memo

Quando as duas primeiras não servem, o **`memo`** faz o componente comparar as props e pular se forem iguais:

```tsx ComMemo.tsx
import { memo, useState } from "react";

export const Linha = memo(function Linha({ texto }: { texto: string }) {
  return <li>{texto}</li>;
});

export function Lista({ textos }: { textos: string[] }) {
  const [marcados, setMarcados] = useState(0);

  return (
    <>
      <button onClick={() => setMarcados(marcados + 1)}>Marcados: {marcados}</button>
      <ul>{textos.map((texto) => <Linha key={texto} texto={texto} />)}</ul>
    </>
  );
}
```

O `memo` compara cada prop com `Object.is`. Por isso ele falha em silêncio aqui:

| Prop | Igual à anterior? |
| --- | --- |
| `texto="Ana"` | Sim |
| `estilo={{ color: "red" }}` | **Não**: objeto novo |
| `aoClicar={() => abrir(id)}` | **Não**: função nova |
| `<Linha><b>oi</b></Linha>` | **Não**: `children` novo |

Mova o objeto para fora do componente ou use [`useMemo`](/conceitos/use-memo) e [`useCallback`](/conceitos/use-callback).

## E o React Compiler?

Com o [React Compiler](/conceitos/react-compiler), a mudança 3 é feita por ele no build, incluindo objetos e funções. As mudanças 1 e 2 continuam valendo: um estado alto demais é uma questão de **desenho**, e nenhuma ferramenta o muda de lugar.

## A ordem certa

```fluxo
Meça: qual componente é lento?
Desça o estado: perto de quem usa
Use children: a parte pesada passa por fora
Memorize: Compiler ou memo
Meça de novo: melhorou?
```

> [!nao] memo em tudo por garantia
>
> Comparar props também custa, e o código fica cheio de `useCallback`. Em um botão, o remédio pesa mais do que a doença.

> [!atencao] Renderizar pouco não conserta o que é pesado
>
> Se **uma** renderização leva 300 milissegundos, evitar as outras não basta. Ou há itens demais na tela, e o caminho é a [lista virtualizada](/conceitos/listas-virtualizadas-no-react), ou a atualização pode esperar, com o [`useTransition`](/conceitos/use-transition).
