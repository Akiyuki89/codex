## O que é estado?

> [!definicao]
>
> **Estado** é a memória de um componente. É a informação que ele guarda entre uma renderização e outra e que, quando muda, **atualiza a tela**.

```tsx
import { useState } from "react";

export function Contador() {
  const [contagem, setContagem] = useState(0);

  return (
    <button onClick={() => setContagem(contagem + 1)}>
      Cliques: {contagem}
    </button>
  );
}
```

Uma variável comum não serve: ela é recriada a cada renderização, e mudá-la não avisa o React.

## Props ou estado?

| | Props | Estado |
| --- | --- | --- |
| De onde vem | Do componente pai | Do próprio componente |
| Quem altera | O pai | O componente, com a função `set` |
| Parece com | Argumento da função | Memória da função |

## Cada renderização vê uma foto

Chamar o `set` **não muda a variável atual**. Ele agenda uma nova renderização, que terá o valor novo.

```tsx
function aoClicar() {
  console.log(contagem); // 0
  setContagem(contagem + 1);
  console.log(contagem); // 0: ainda é a mesma foto
}
```

Por isso, chamar três vezes `setContagem(contagem + 1)` soma só 1: as três leem o mesmo 0. Quando o novo valor depende do anterior, passe uma função:

```tsx
setContagem((atual) => atual + 1);
setContagem((atual) => atual + 1);
setContagem((atual) => atual + 1); // soma 3
```

O React junta as atualizações do mesmo evento e renderiza **uma vez só**. O nome disso é **batching**.

## Objetos e listas — troque, não altere

O React compara a referência. Se você alterar o objeto por dentro, a referência é a mesma, e a tela não muda.

> [!nao] Altera o objeto existente
>
> `usuario.nome = "Ana"` e depois `setUsuario(usuario)`

> [!sim] Cria um objeto novo
>
> `setUsuario((atual) => ({ ...atual, nome: "Ana" }))`

| Operação na lista | Como fazer |
| --- | --- |
| Adicionar | `setItens((l) => [...l, novo])` |
| Remover | `setItens((l) => l.filter((i) => i.id !== id))` |
| Alterar um | `setItens((l) => l.map((i) => (i.id === id ? novo : i)))` |

## Guarde o mínimo

Se um valor pode ser **calculado** a partir de outro, ele não é estado. Com `nome` e `sobrenome` guardados, o `nomeCompleto` é só uma conta. Guardar os três cria a chance de um ficar desatualizado.

## Onde o estado deve morar

- **O mais perto possível de quem usa.** Estado alto demais faz muita coisa renderizar à toa.
- **No pai comum, quando dois irmãos precisam dele.** Isso se chama **elevar o estado**: o pai guarda, e os dois recebem por props.

```tsx
export function Pagina() {
  const [busca, setBusca] = useState("");

  return (
    <>
      <CampoDeBusca valor={busca} aoMudar={setBusca} />
      <Resultados busca={busca} />
    </>
  );
}
```

## Recomeçar do zero com key

O estado pertence à posição do componente. Trocar a `key` diz ao React que aquele é outro componente, e o estado recomeça:

```tsx
<FormularioDePerfil key={usuario.id} usuario={usuario} />
```

Ao mudar de usuário, o formulário aparece limpo, sem o rascunho do anterior.
