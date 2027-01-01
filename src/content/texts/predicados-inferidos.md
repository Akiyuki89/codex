> [!definicao]
>
> Um **predicado inferido** é um `valor is Tipo` que você **não escreveu**: o conferente percebeu, lendo a função, que ela separa um tipo do outro. Com isso, um `filter` comum passa a limpar também o **tipo** da lista.

> [!analogia] A peneira que muda a placa
>
> A Lia passa um balde de areia com pedras por uma peneira. Sai só areia. Antigamente, o balde continuava com a placa "**areia e pedras**", e alguém precisava trocá-la à mão. Hoje, quem vê a peneira funcionando já troca a placa: "**areia**".

```animacao
peneira-e-placa-ts
```

## O filter que entende

```ts filtro.ts
const pesos = [4, null, 9, null, 2]

const limpos = pesos.filter((peso) => peso !== null)
//    ^?

console.log(limpos.map((peso) => peso.toFixed(1)))
```

O resultado:

```text saída
const limpos: number[]
[ '4.0', '9.0', '2.0' ]
```

Passe o mouse sobre a função de dentro, e o editor mostra o que ele deduziu:

```ts deduzido.ts
const existe = (peso: number | null) => peso !== null
//    ^?
const ehTexto = (valor: unknown) => typeof valor === 'string'
//    ^?
```

O resultado:

```text saída
const existe: (peso: number | null) => peso is number
const ehTexto: (valor: unknown) => valor is string
```

## A exigência: a resposta precisa separar de verdade

Há uma regra rígida. O `true` tem de querer dizer "**é** deste tipo", e o `false`, "**não é**". Se o `false` pode acontecer por outro motivo, não há dedução:

```ts impreciso.ts
const pesos = [4, null, 0]

const exato = (peso: number | null) => peso !== null
//    ^?
const truthy = (peso: number | null) => !!peso
//    ^?
const mistura = (peso: number | null) => peso !== null && peso > 3
//    ^?
```

O resultado:

```text saída
const exato: (peso: number | null) => peso is number
const truthy: (peso: number | null) => boolean
const mistura: (peso: number | null) => boolean
```

`!!peso` dá `false` para `null`, mas também para **zero**, que é um número. E `peso > 3` recusa números pequenos. Nos dois casos, o "não" não significa "não é número".

## filter(Boolean)

O atalho antigo, muito visto por aí, não limpa o tipo:

```ts boolean.ts
const codigos = ['A1', undefined, 'B2']

const comBoolean = codigos.filter(Boolean)
//    ^?
const comComparacao = codigos.filter((codigo) => codigo !== undefined)
//    ^?
```

O resultado:

```text saída
const comBoolean: (string | undefined)[]
const comComparacao: string[]
```

Prefira a comparação. Além de acertar o tipo, ela não joga fora o texto vazio nem o zero por acidente.

## Quando a dedução acontece

| Precisa | Motivo |
| --- | --- |
| Não ter retorno anotado | Com `: boolean` escrito, vale o que você escreveu |
| Ter um `return` só | Com vários, ela desiste |
| Não mudar o parâmetro | O que foi testado precisa ser o que se devolve |
| O `true` e o `false` separarem exatamente | É a regra acima |

Fora disso, escreva o `is` à mão.

## Filtrar e testar duas coisas

Quer tirar os nulos **e** os leves? Faça em dois passos:

```ts passos.ts
const pesos = [4, null, 9, 1]

const pesados = pesos.filter((peso) => peso !== null).filter((peso) => peso > 3)
//    ^?

console.log(pesados)
```

O resultado:

```text saída
const pesados: number[]
[ 4, 9 ]
```

> [!nao] Desde quando
>
> Isso chegou no TypeScript 5.5, de 2024. Em código mais antigo você vai ver `filter((x): x is number => x !== null)`. Continua certo, e hoje é dispensável.

> [!atencao] Anotar boolean desliga a dedução
>
> `(peso): boolean => peso !== null` volta a devolver a lista com `null`. Em funções de filtro, deixe o retorno sem anotação.
