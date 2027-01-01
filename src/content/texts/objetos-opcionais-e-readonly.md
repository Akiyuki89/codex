> [!definicao]
>
> O tipo de um objeto é uma **lista de campos**, cada um com o seu tipo. Dois sinais completam a descrição: **`?`** depois do nome quer dizer "pode faltar"; **`readonly`** antes do nome quer dizer "não pode ser trocado".

> [!analogia] O formulário de remessa
>
> No formulário do depósito há campos obrigatórios (cliente, peso), um campo marcado "**se houver**" (complemento) e o número da remessa, impresso **em tinta**, que ninguém rasura. Um formulário sem peso volta. Sem complemento, segue. Com o número rasurado, vai para o lixo.

```animacao
formulario-de-remessa-ts
```

## O formulário em código

```ts remessa.ts
type Remessa = {
  readonly numero: number
  cliente: string
  peso: number
  complemento?: string
}

const remessa: Remessa = { numero: 501, cliente: 'Lia', peso: 4 }

remessa.peso = 5
console.log(remessa)
```

O resultado:

```text saída
{ numero: 501, cliente: 'Lia', peso: 5 }
```

Faltou o `complemento`, e tudo bem. O `peso` mudou, e tudo bem também.

## Os três erros que ele pega

```ts erros.ts
type Remessa = {
  readonly numero: number
  cliente: string
  peso: number
  complemento?: string
}

const semPeso: Remessa = { numero: 502, cliente: 'Davi' }

const remessa: Remessa = { numero: 503, cliente: 'Lia', peso: 4 }
remessa.numero = 999
console.log(remessa.complemento.toUpperCase())
```

O resultado:

```text saída
erros.ts(8,7): error TS2741: Property 'peso' is missing in type '{ numero: number; cliente: string; }' but required in type 'Remessa'.
erros.ts(11,9): error TS2540: Cannot assign to 'numero' because it is a read-only property.
erros.ts(12,13): error TS18048: 'remessa.complemento' is possibly 'undefined'.
```

1. Falta um campo obrigatório.
2. Tentaram trocar um campo `readonly`.
3. O complemento talvez não exista, e foi usado sem conferir.

O terceiro se resolve com `remessa.complemento?.toUpperCase() ?? 'sem complemento'`.

## Opcional para quem?

Cada `?` é trabalho para quem lê o objeto depois. Antes de marcar, pergunte se o campo **pode mesmo faltar**:

| Situação | Como escrever |
| --- | --- |
| Alguns clientes não têm complemento | `complemento?: string` |
| Sempre existe, mas começa vazio | `observacoes: string[]`, com `[]` |
| Existe, e o vazio tem significado | `entregueEm: Date \| null` |
| Todo mundo tem | Sem `?` |

Um tipo em que tudo é opcional não avisa nada.

## readonly protege só o primeiro andar

O `readonly` impede **trocar** o campo. Não impede mexer **dentro** dele:

```ts raso.ts
type Pedido = { readonly itens: string[] }

const pedido: Pedido = { itens: ['livros'] }

pedido.itens.push('vidro')
console.log(pedido.itens)

pedido.itens = []
```

O resultado:

```text saída
raso.ts:8:8 - error TS2540: Cannot assign to 'itens' because it is a read-only property.

8 pedido.itens = []
         ~~~~~
```

O `push` passou; só a troca da lista inteira foi barrada. Para proteger os dois, escreva `readonly itens: readonly string[]`.

## Objeto com funções

Um campo também pode ser uma função. Há duas formas:

```ts funcoes.ts
type Balanca = {
  limite: number
  pesar(caixa: string): number
  avisar?: (texto: string) => void
}

const balanca: Balanca = { limite: 30, pesar: (caixa) => caixa.length }

console.log(balanca.pesar('livros'))
balanca.avisar?.('sem campainha, nada acontece')
```

O resultado:

```text saída
6
```

O `?.(...)` só chama a função se ela existir.

> [!atencao] readonly some quando o programa roda
>
> É uma regra de conferência. Outro arquivo, em JavaScript, pode trocar o valor. Se a proteção precisa valer na execução, use `Object.freeze`, que também é raso.
