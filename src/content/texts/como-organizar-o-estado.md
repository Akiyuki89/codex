> [!definicao]
>
> Organizar o estado é escolher **o mínimo de informação** que descreve a tela, em um formato no qual **uma contradição não consiga existir**.

> [!analogia] A mala de viagem
>
> Quem leva três casacos iguais “por garantia” carrega peso e ainda se confunde sobre qual está limpo. O viajante experiente leva pouco e combina: a mesma calça com duas camisas já faz dois conjuntos. Com o estado é igual: leve as peças e **monte o resto na hora**.

```animacao
mala-leve-react
```

## 1. Dá para calcular?

Então não é estado.

```tsx Carrinho.tsx
import { useState } from "react";

type Item = { id: string; nome: string; preco: number };

export function Carrinho({ iniciais }: { iniciais: Item[] }) {
  const [itens, setItens] = useState(iniciais);

  // calculados a cada renderização, sempre em dia
  const total = itens.reduce((soma, item) => soma + item.preco, 0);
  const vazio = itens.length === 0;

  return (
    <>
      <p>{vazio ? "Carrinho vazio" : `Total: R$ ${total}`}</p>
      <button onClick={() => setItens(itens.slice(1))}>Tirar o primeiro</button>
    </>
  );
}
```

Se `total` fosse um segundo `useState`, toda função que mexe nos itens teria de lembrar dele. Um dia, alguma esquece.

## 2. Dois estados podem se contradizer?

Com três booleanos há oito combinações, e só três fazem sentido:

```ts Contradição à espreita
let enviando = true;
let enviado = true; // enviando e já enviado?
let comErro = false;
```

Um texto só, com as situações que existem de verdade:

```tsx Envio.tsx
import { useState } from "react";

type Situacao = "digitando" | "enviando" | "enviado" | "erro";

export function Envio({ enviar }: { enviar: () => Promise<void> }) {
  const [situacao, setSituacao] = useState<Situacao>("digitando");

  async function aoClicar() {
    setSituacao("enviando");
    try {
      await enviar();
      setSituacao("enviado");
    } catch {
      setSituacao("erro");
    }
  }

  if (situacao === "enviado") return <p>Recebemos a sua mensagem.</p>;

  return (
    <>
      <button disabled={situacao === "enviando"} onClick={aoClicar}>
        Enviar
      </button>
      {situacao === "erro" && <p role="alert">Não deu certo. Tente de novo.</p>}
    </>
  );
}
```

“Enviando e enviado ao mesmo tempo” não pode mais ser escrito. O passo seguinte dessa ideia é a [máquina de estados](/conceitos/maquinas-de-estado-no-react).

## 3. O mesmo dado está em dois lugares?

Guardar o item selecionado inteiro cria uma cópia. Se alguém renomeia o item na lista, a cópia fica com o nome antigo. Guarde **o id** e procure:

```tsx Selecao.tsx
import { useState } from "react";

type Nota = { id: string; titulo: string };

export function Selecao({ notas }: { notas: Nota[] }) {
  const [idEscolhido, setIdEscolhido] = useState<string | null>(null);
  const escolhida = notas.find((nota) => nota.id === idEscolhido);

  return (
    <>
      {notas.map((nota) => (
        <button key={nota.id} onClick={() => setIdEscolhido(nota.id)}>
          {nota.titulo}
        </button>
      ))}
      <p>Aberta: {escolhida?.titulo ?? "nenhuma"}</p>
    </>
  );
}
```

De brinde: se a nota for apagada, `escolhida` vira `undefined` sozinha.

## 4. Eles mudam sempre juntos?

As coordenadas `x` e `y` do mouse mudam no mesmo instante. Um objeto só, `{ x, y }`, evita esquecer uma delas. Já `nome` e `temaEscuro` não têm nada a ver um com o outro: deixe separados.

## 5. Está fundo demais?

Dados dentro de dados dentro de dados obrigam a [copiar cada nível](/conceitos/atualizar-objetos-e-listas-no-estado). Achate, como faz um banco de dados: cada coisa na sua tabela, ligada por id.

```ts achatado.ts
export const estado = {
  pastas: { p1: { nome: "Viagem", notas: ["n1", "n2"] } },
  notas: {
    n1: { titulo: "Passagens" },
    n2: { titulo: "Hotel" },
  },
};
```

Mudar o título de `n1` mexe em um lugar só. No Redux isso se chama [normalização](/conceitos/normalizacao-no-redux).

> [!nao] Um useState gigante com tudo dentro
>
> Juntar a tela toda em um objeto parece organizado, só que cada mudança precisa copiar o resto. Junte apenas o que muda junto.

> [!atencao] O teste da contradição
>
> Olhe para os seus estados e pergunte: “existe uma combinação que não faz sentido?”. Se existe, um dia ela acontece. Mude o formato até a resposta ser não.
