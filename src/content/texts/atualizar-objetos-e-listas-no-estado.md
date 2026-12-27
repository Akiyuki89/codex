> [!definicao]
>
> Objetos e listas no estado são tratados como **somente leitura**. Para mudar algo, você cria uma **cópia com a mudança** e entrega a cópia. O nome disso é **imutabilidade**.

> [!analogia] O documento no cartório
>
> Você não risca a certidão para corrigir o nome. O cartório emite **uma via nova**, corrigida, e guarda a antiga. Quem olha a pasta percebe na hora que há um papel novo. Se alguém rasurasse o papel velho, ninguém notaria a diferença pela capa.

```animacao
via-nova-react
```

## Por que o React não percebe a rasura

```tsx Rasura.tsx
import { useState } from "react";

export function Rasura() {
  const [frutas, setFrutas] = useState(["maçã"]);

  function adicionar() {
    frutas.push("uva"); // rasurou o papel antigo
    setFrutas(frutas); // entregou o mesmo papel
  }

  return <button onClick={adicionar}>{frutas.length} fruta(s)</button>;
}
```

Você clica, e o botão continua com `1 fruta(s)`. A lista mudou por dentro, mas é **a mesma lista**. O React compara o papel novo com o antigo, vê que são o mesmo e não faz nada.

## Objetos

```tsx Perfil.tsx
import { useState } from "react";

export function Perfil() {
  const [pessoa, setPessoa] = useState({ nome: "Ana", cidade: "Recife" });

  return (
    <button onClick={() => setPessoa({ ...pessoa, cidade: "Natal" })}>
      {pessoa.nome} mora em {pessoa.cidade}
    </button>
  );
}
```

As reticências copiam todos os campos. O que vem **depois** delas ganha. Se `cidade` viesse antes, a cópia a desfaria.

## Listas

| Quero | Evite, altera a lista | Use, cria outra |
| --- | --- | --- |
| Incluir no fim | `push` | `[...itens, novo]` |
| Incluir no começo | `unshift` | `[novo, ...itens]` |
| Remover | `splice` | `itens.filter((i) => i.id !== id)` |
| Alterar um | `itens[2] = novo` | `itens.map((i) => (i.id === id ? novo : i))` |
| Trocar pela posição | `itens[2] = novo` | `itens.with(2, novo)` |
| Ordenar | `sort` | `itens.toSorted(comparar)` |
| Inverter | `reverse` | `itens.toReversed()` |

O caso de todo dia é mudar **um campo de um item**:

```tsx Tarefas.tsx
import { useState } from "react";

const iniciais = [
  { id: "a", texto: "Estudar", feita: false },
  { id: "b", texto: "Correr", feita: false },
];

export function Tarefas() {
  const [tarefas, setTarefas] = useState(iniciais);

  function alternar(id: string) {
    setTarefas((atuais) =>
      atuais.map((t) => (t.id === id ? { ...t, feita: !t.feita } : t)),
    );
  }

  return (
    <ul>
      {tarefas.map((t) => (
        <li key={t.id}>
          <label>
            <input type="checkbox" checked={t.feita} onChange={() => alternar(t.id)} />
            {t.texto}
          </label>
        </li>
      ))}
    </ul>
  );
}
```

Leia o `map` em voz alta: “para cada tarefa, se é esta, uma cópia com `feita` trocada. Se não é, a própria”.

## Um objeto dentro do outro

Copie **cada nível do caminho** até chegar ao que mudou:

```ts aninhado.ts
const pedido = {
  numero: 42,
  cliente: { nome: "Ana", endereco: { rua: "Aurora", numero: "10" } },
};

export const corrigido = {
  ...pedido,
  cliente: {
    ...pedido.cliente,
    endereco: { ...pedido.cliente.endereco, numero: "12" },
  },
};
```

As reticências copiam **só um nível**. `{ ...pedido }` sozinho ainda divide o mesmo `cliente` com o original.

> [!nao] Passar o dia copiando níveis
>
> Se você copia quatro níveis em toda função, o formato do estado está fundo demais. Achate-o, como mostra [como organizar o estado](/conceitos/como-organizar-o-estado). Se não der, a biblioteca **Immer** deixa você escrever como se alterasse e faz a cópia por baixo. O Redux Toolkit já a usa.

> [!atencao] O estado parece mudar, mas só às vezes
>
> Alterar o objeto e a tela atualizar mesmo assim é pura sorte: outra coisa provocou a renderização. O defeito aparece no dia em que essa outra coisa sair dali. Congele o hábito: nunca use `=` em algo que veio do estado.
