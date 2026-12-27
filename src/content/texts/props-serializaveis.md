> [!definicao]
>
> Props **serializáveis** são valores que podem virar **texto**, viajar pela rede e ser remontados do outro lado. Só elas passam de um Server Component para um Client Component.

> [!analogia] O aparelho de fax
>
> Pelo fax você manda um desenho, uma carta, uma tabela. Do outro lado sai uma cópia igual. Agora tente mandar **a caneta**. Não dá: o fax copia o que está no papel, e a caneta é uma coisa que *faz*. Dados passam. Funções, não.

```animacao
aparelho-de-fax-nextjs
```

## O que passa

```tsx app/page.tsx
import { Ficha } from "./ficha";

export default function Page() {
  return (
    <Ficha
      nome="Moqueca"
      preco={62}
      tags={["peixe", "sem glúten"]}
      desde={new Date("2020-03-01T12:00:00Z")}
      estoque={new Map([["centro", 4]])}
    />
  );
}
```

```tsx app/ficha.tsx
"use client";

type Props = {
  nome: string;
  preco: number;
  tags: string[];
  desde: Date;
  estoque: Map<string, number>;
};

export function Ficha({ nome, preco, tags, desde, estoque }: Props) {
  return (
    <p>
      {nome}, R$ {preco}, {tags.join(" e ")}, desde {desde.getUTCFullYear()}, {estoque.get("centro")}{" "}
      no centro
    </p>
  );
}
```

`Date` continua sendo `Date`, e `Map` continua sendo `Map`. É melhor que `JSON.stringify`, que transformaria a data em texto.

| Passa | Não passa |
| --- | --- |
| Texto, número, `bigint`, `true`/`false`, `null`, `undefined` | Função comum |
| Lista e objeto simples `{ }` | Objeto de uma `class` sua |
| `Date`, `Map`, `Set`, `FormData` | Conexão de banco, arquivo aberto |
| [Promise](/conceitos/promise-lida-com-use) e JSX pronto | Símbolo criado com `Symbol()` |
| Função marcada com [`"use server"`](/conceitos/use-server) | |

## O erro que todo mundo encontra

```tsx app/quebrada/page.tsx
import { Botao } from "./botao"; // um Client Component

export default function Page() {
  return <Botao aoClicar={() => console.log("oi")} />;
}
```

```text
Error: Functions cannot be passed directly to Client Components unless you
explicitly expose it by marking it with "use server". Or maybe you meant to
call this function rather than return it.
  {aoClicar: function aoClicar}
             ^^^^^^^^^^^^^^^^^
```

A seta `() => …` nasceu no servidor. O navegador não tem como recebê-la. Há três saídas:

| Situação | Saída |
| --- | --- |
| A função só mexe na tela | Crie-a **dentro** do Client Component |
| Ela precisa gravar algo | Transforme-a em Server Function com `"use server"` |
| Ela só escolhe um texto | Calcule antes e passe o **texto** |

## Objeto de classe também não

Bibliotecas de banco às vezes devolvem objetos “com poderes”, como o `Decimal` de dinheiro. O erro diz que só objetos simples passam:

```text
Error: Only plain objects, and a few built-ins, can be passed to Client Components
from Server Components. Classes or null prototypes are not supported.
  {nome: "Moqueca", preco: {centavos: 6200}, tags: ..., desde: ..., estoque: ...}
                           ^^^^^^^^^^^^^^^^
```

Converta para algo simples antes de entregar:

```tsx app/conta/page.tsx
import { Ficha } from "../ficha";

class Dinheiro {
  constructor(private centavos: number) {}
  emReais() {
    return this.centavos / 100;
  }
}

export default function Page() {
  const preco = new Dinheiro(6200);

  return (
    <Ficha nome="Moqueca" preco={preco.emReais()} tags={[]} desde={new Date(0)} estoque={new Map()} />
  );
}
```

## Erro comum: mandar o registro inteiro

`<Perfil usuario={usuario} />` parece inofensivo. Se `usuario` tem `senhaHash` e `cpf`, os dois **vão para o navegador**, mesmo que a tela só mostre o nome. Qualquer pessoa os lê no código-fonte. Passe só o que será usado: `<Perfil nome={usuario.nome} />`. O artigo sobre [dados expostos](/conceitos/dtos-e-dados-expostos) mostra como tornar isso regra.

> [!atencao] A regra vale só na fronteira
>
> Entre dois Server Components, ou entre dois Client Components, passe a função que quiser. O fax só existe na passagem do servidor para o cliente.
