> [!definicao]
>
> Um **tipo recursivo** é um tipo que usa o próprio nome na definição. Ele descreve estruturas com níveis sem limite: pastas dentro de pastas, respostas de respostas.

> [!analogia] Caixa que guarda caixas
>
> Dentro de uma caixa pode haver livros **ou outras caixas**, e dentro delas também. A regra da etiqueta é curta: "contém itens; cada item é um objeto ou **uma caixa como esta**". Com essa frase só, o Téo descreve qualquer pilha, de um andar ou de cinquenta.

```animacao
caixa-que-guarda-caixas-ts
```

## Uma árvore

```ts arvore.ts
type Caixa = {
  nome: string
  dentro: Caixa[]
}

const mudanca: Caixa = {
  nome: 'mudança',
  dentro: [
    { nome: 'cozinha', dentro: [{ nome: 'panelas', dentro: [] }] },
    { nome: 'livros', dentro: [] },
  ],
}

function contar(caixa: Caixa): number {
  return 1 + caixa.dentro.reduce((soma, filha) => soma + contar(filha), 0)
}

console.log(contar(mudanca))
```

O resultado:

```text saída
4
```

`Caixa[]` dentro de `Caixa` é permitido. A função acompanha o desenho: também chama a si mesma.

Um engano no terceiro nível é pego como no primeiro:

```ts fundo.ts
type Caixa = { nome: string; dentro: Caixa[] }

const mudanca: Caixa = {
  nome: 'mudança',
  dentro: [{ nome: 'cozinha', dentro: [{ nome: 42, dentro: [] }] }],
}
```

O resultado:

```text saída
fundo.ts:5:42 - error TS2322: Type 'number' is not assignable to type 'string'.

5   dentro: [{ nome: 'cozinha', dentro: [{ nome: 42, dentro: [] }] }],
                                           ~~~~

  fundo.ts:1:16 - The expected type comes from property 'nome' which is declared here on type 'Caixa'
    1 type Caixa = { nome: string; dentro: Caixa[] }
                     ~~~~
```

## Precisa haver uma saída

Se cada caixa **obrigatoriamente** tem outra dentro, não há como criar nenhuma:

```ts semfim.ts
type Elo = { nome: string; proximo: Elo }
type Bom = { nome: string; proximo: Bom | null }

const fila: Bom = { nome: 'Lia', proximo: { nome: 'Davi', proximo: null } }
console.log(fila.proximo?.nome)
```

O resultado:

```text saída
Davi
```

`Elo` é aceito como tipo, mas você nunca conseguiria terminar de escrever um valor. O `| null`, um campo opcional ou uma lista que pode estar vazia dão a parada.

## O JSON inteiro em um tipo

Tudo o que cabe em um arquivo JSON:

```ts json.ts
type Json =
  | string
  | number
  | boolean
  | null
  | Json[]
  | { [chave: string]: Json }

const configuracao: Json = {
  nome: 'depósito',
  docas: [1, 2, 3],
  noturno: { ativo: true, limite: null },
}

const errada: Json = { abertoEm: new Date() }
```

O resultado:

```text saída
json.ts:15:7 - error TS2322: Type '{ abertoEm: Date; }' is not assignable to type 'Json'.
  Types of property 'abertoEm' are incompatible.
    Type 'Date' is not assignable to type 'Json | undefined'.
      Type 'Date' is not assignable to type '{ [chave: string]: Json; }'.
        Index signature for type 'string' is missing in type 'Date'.

15 const errada: Json = { abertoEm: new Date() }
         ~~~~~~
```

Uma data não existe em JSON: viraria texto na viagem. O tipo avisa **antes** de você gravar.

## Percorrer um valor desconhecido

Com o tipo em mãos, cada caso é conferido:

```ts percorrer.ts
type Json = string | number | boolean | null | Json[] | { [chave: string]: Json }

function contarTextos(valor: Json): number {
  if (typeof valor === 'string') return 1
  if (Array.isArray(valor)) return valor.reduce<number>((n, item) => n + contarTextos(item), 0)
  if (valor !== null && typeof valor === 'object') return contarTextos(Object.values(valor))
  return 0
}

console.log(contarTextos({ a: 'x', b: ['y', 3, { c: 'z' }] }))
```

O resultado:

```text saída
3
```

| Estrutura | Tipo |
| --- | --- |
| Pasta com pastas | `{ nome: string; pastas: Pasta[] }` |
| Comentário com respostas | `{ texto: string; respostas: Comentario[] }` |
| Item de menu com submenu | `{ titulo: string; itens?: Item[] }` |
| Lista encadeada | `{ valor: T; proximo: No<T> \| null }` |

> [!atencao] Dados sem fundo derrubam o programa
>
> O tipo aceita qualquer profundidade, mas uma função que chama a si mesma tem limite. Um JSON de fora com milhares de níveis pode estourá-la. Limite a profundidade do que você aceita.
