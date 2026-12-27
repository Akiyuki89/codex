> [!definicao]
>
> O React guarda o estado de acordo com **a posição do componente na árvore**. Enquanto o **mesmo tipo** de componente estiver no **mesmo lugar**, o estado é **preservado**. Senão, ele é **descartado**.

> [!analogia] A poltrona do cinema
>
> A pipoca fica na poltrona 7. Se você troca de camiseta, a pipoca continua lá: é a mesma poltrona. Se outra pessoa se senta na 7, ela encontra **a sua** pipoca. Para evitar isso, o cinema põe **um nome** em cada lugar. Mudou o nome, a equipe limpa a poltrona. Esse nome é a `key`.

```animacao
poltrona-do-cinema-react
```

## O estado que fica quando você não queria

Uma tela de conversa troca de contato, mas o rascunho continua:

```tsx Conversa.tsx
import { useState } from "react";

function Mensagem({ contato }: { contato: string }) {
  const [rascunho, setRascunho] = useState("");

  return (
    <label>
      Mensagem para {contato}
      <input value={rascunho} onChange={(e) => setRascunho(e.target.value)} />
    </label>
  );
}

export function Conversa() {
  const [contato, setContato] = useState("Ana");

  return (
    <>
      <button onClick={() => setContato("Bia")}>Falar com a Bia</button>
      <Mensagem contato={contato} />
    </>
  );
}
```

Digite “te amo” para a Ana e clique em “Falar com a Bia”. O texto continua no campo, agora endereçado à Bia. Para o React, é a mesma `Mensagem` no mesmo lugar, só com outra prop.

## A key limpa a poltrona

```tsx ConversaCerta.tsx
import { useState } from "react";

function Mensagem({ contato }: { contato: string }) {
  const [rascunho, setRascunho] = useState("");

  return (
    <label>
      Mensagem para {contato}
      <input value={rascunho} onChange={(e) => setRascunho(e.target.value)} />
    </label>
  );
}

export function Conversa() {
  const [contato, setContato] = useState("Ana");

  return (
    <>
      <button onClick={() => setContato("Bia")}>Falar com a Bia</button>
      <Mensagem key={contato} contato={contato} />
    </>
  );
}
```

Uma palavra a mais, e cada contato começa com o campo vazio. A `key` não serve só para listas: ela dá **identidade** a qualquer componente.

## O que preserva e o que descarta

| O que aconteceu | O estado |
| --- | --- |
| O pai renderizou de novo | Fica |
| As props mudaram | Fica |
| Outro tipo entrou no mesmo lugar, como `<p>` no lugar de `<Mensagem>` | Some |
| O componente saiu da tela, com `{aberto && <Painel />}` | Some |
| A `key` mudou | Some e recomeça |
| A tag de fora mudou, de `<div>` para `<section>` | Some, com tudo o que está dentro |

## O estado que some quando você queria guardar

Uma aba fechada perde o que foi digitado, porque o componente saiu da árvore. Você tem três saídas:

- **Elevar o estado** para o pai, que continua na tela.
- **Esconder em vez de tirar**, com o [Activity](/conceitos/activity).
- **Gravar fora**, na URL ou no armazenamento do navegador.

## O erro clássico: componente dentro de componente

```tsx Declarado dentro
import { useState } from "react";

export function Pagina() {
  const [cliques, setCliques] = useState(0);

  function Campo() {
    return <input aria-label="Nome" />; // função nova a cada renderização
  }

  return (
    <>
      <Campo />
      <button onClick={() => setCliques(cliques + 1)}>Cliquei {cliques}</button>
    </>
  );
}
```

Cada clique cria **outra** função `Campo`. Para o React, é outro tipo no mesmo lugar: ele joga o campo fora, com o texto, e monta um novo. Declare os componentes sempre no nível do arquivo.

> [!sim] Use a key para recomeçar
>
> Trocar de usuário, de produto, de partida: `key={usuario.id}` no componente mais alto que deve começar limpo.

> [!nao] Um useEffect que zera cada campo
>
> A tela aparece um instante com o valor antigo, e o campo novo que alguém criar amanhã vai ser esquecido.

> [!atencao] Uma key sorteada apaga tudo sempre
>
> `key={Math.random()}` muda a cada renderização. O campo perde o texto e o foco enquanto a pessoa digita. A key precisa mudar só quando **a identidade** muda.
