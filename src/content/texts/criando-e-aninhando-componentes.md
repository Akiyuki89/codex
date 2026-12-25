## A ideia

> [!definicao]
>
> **Aninhar** é usar um componente dentro de outro. Você cria peças pequenas e as combina até formar a tela.

O exemplo é uma lista de tarefas, montada em três passos.

## Passo 1 — criar os componentes

O `App` usa o componente `Tarefa` duas vezes, cada uma com um texto diferente.

```tsx App.tsx
import { Tarefa } from "./Tarefa";

export function App() {
  return (
    <main>
      <h1>Lista de tarefas</h1>
      <Tarefa texto="Comprar mantimentos" />
      <Tarefa texto="Estudar React" />
    </main>
  );
}
```

```tsx Tarefa.tsx
export function Tarefa({ texto }: { texto: string }) {
  return <p>{texto}</p>;
}
```

## Passo 2 — deixar a tarefa mais completa

```tsx Tarefa.tsx
export function Tarefa({ texto }: { texto: string }) {
  return (
    <div>
      <p>{texto}</p>
      <button type="button">Concluir</button>
    </div>
  );
}
```

## Passo 3 — extrair e aninhar

Se o botão aparecer em outros lugares, ele ganha um componente próprio. A `Tarefa` passa a usá-lo.

```tsx Tarefa.tsx
import { BotaoConcluir } from "./BotaoConcluir";

export function Tarefa({ texto }: { texto: string }) {
  return (
    <div>
      <p>{texto}</p>
      <BotaoConcluir />
    </div>
  );
}
```

```tsx BotaoConcluir.tsx
export function BotaoConcluir() {
  return <button type="button">Concluir</button>;
}
```

O resultado é uma árvore. O `App` não sabe que existe um botão lá embaixo: ele só conhece a `Tarefa`.

```ramos
App
Tarefa: Comprar mantimentos
Tarefa: Estudar React
```

## Conteúdo dentro da tag — children

Tudo o que você escreve entre a abertura e o fechamento de um componente chega a ele na prop `children`. É o que permite criar “molduras” que aceitam qualquer conteúdo.

```tsx
import type { ReactNode } from "react";

function Cartao({ children }: { children: ReactNode }) {
  return <section className="cartao">{children}</section>;
}

export function Resumo() {
  return (
    <Cartao>
      <h2>Total</h2>
      <p>R$ 120,00</p>
    </Cartao>
  );
}
```

> [!nao] Criar um componente dentro de outro
>
> Aninhar é **usar** dentro, e não **declarar** dentro. Se a função `Tarefa` for escrita dentro da função `App`, ela vira uma função nova a cada renderização. O React acha que é outro componente, desmonta o antigo e **perde o estado**. Declare sempre no nível do arquivo.

## Quando separar

- **Separe** quando a parte se repete ou tem uma responsabilidade própria.
- **Não separe** só porque o arquivo passou de um número de linhas. Peças demais também dificultam a leitura.
