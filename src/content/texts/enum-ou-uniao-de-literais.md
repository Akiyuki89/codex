> [!definicao]
>
> Quando um campo só pode ter algumas opções, há três ferramentas: a **união de literais**, o **objeto com `as const`** e o **enum**. Todas impedem um valor fora da lista. Elas mudam no que sobra no JavaScript e em como se usa.

> [!analogia] Três jeitos de pedir a cor da fita
>
> O cliente pode **dizer a palavra** ("azul"), desde que esteja na lista. Pode **apontar no mostruário**, que também serve para ver todas as cores. Ou pode usar o **catálogo numerado** da casa, em que dizer "azul" não vale: tem de ser "item 3". As três dão certo. A primeira é a mais direta.

```animacao
palavra-mostruario-catalogo-ts
```

## O mesmo problema, três soluções

**1. União de literais**

```ts uniao.ts
type Status = 'aguardando' | 'viajando' | 'entregue'

const atual: Status = 'viajando'
console.log(atual)
```

**2. Objeto com as const**

```ts objeto.ts
const Status = {
  Aguardando: 'aguardando',
  Viajando: 'viajando',
  Entregue: 'entregue',
} as const

type Status = (typeof Status)[keyof typeof Status]

const atual: Status = Status.Viajando
console.log(atual, Object.values(Status))
```

O mesmo nome serve para o objeto e para o tipo. O TypeScript os guarda em gavetas separadas.

**3. Enum**

```ts enumerado.ts
enum Status {
  Aguardando = 'aguardando',
  Viajando = 'viajando',
  Entregue = 'entregue',
}

const atual: Status = Status.Viajando
console.log(atual)
```

Os três mostram `viajando`:

```text saída
viajando
viajando [ 'aguardando', 'viajando', 'entregue' ]
viajando
```

## Quanto cada um pesa

Compilando os três e contando os caracteres do JavaScript:

```text saída
uniao      60
objeto     190
enumerado  242
```

A diferença é pequena para o tamanho do site. O que importa mais é o **comportamento**.

## Lado a lado

| Pergunta | União | Objeto `as const` | Enum |
| --- | --- | --- | --- |
| Aceita o texto `'viajando'` direto? | Sim | Sim | Não |
| Dá para listar as opções? | Não | Sim | Sim |
| Dá para usar `Status.Viajando`? | Não | Sim | Sim |
| Roda direto no Node.js? | Sim | Sim | Não |
| Some no JavaScript? | Sim | Não | Não |

A primeira linha pesa muito no dia a dia. Dados de uma API chegam como texto. Com a união, depois de conferir, eles já servem. Com o enum, é preciso converter.

## Como escolher

```ramos
O que você precisa fazer com as opções?
Só conferir -> União de literais
Conferir e mostrar em um menu -> Objeto com as const, ou lista com as const
O projeto já usa enum em tudo -> Siga o padrão da casa
```

## Trocar um enum por união

**Uma troca sem susto**

```fluxo
Escreva o objeto com os mesmos nomes | Status.Viajando continua valendo
Crie o tipo a partir dele | Com o mesmo nome
Apague o enum | O conferente lista o que sobrou
Rode os testes | Os valores não mudaram
```

Com enum de texto, a troca quase não mexe no resto do código. Com enum numérico, confira antes se os números estão gravados em algum lugar.

> [!atencao] Não há certo absoluto
>
> Uma equipe com duzentos enums funcionando não precisa trocar todos. O que atrapalha é ter os **três** estilos no mesmo projeto. Escolham um.
