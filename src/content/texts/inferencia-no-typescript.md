> [!definicao]
>
> **Inferência** é o TypeScript descobrindo o tipo por conta própria. Em `const peso = 12`, ele vê o `12` e já cola a etiqueta "número". Você não escreveu o tipo, mas ele existe e é conferido.

> [!analogia] A balança e a caixa transparente
>
> Quando a caixa é **transparente**, o conferente olha e etiqueta sozinho: "é um livro". Colar por cima um papel escrito "livro" não acrescenta nada. Mas uma caixa **vazia**, esperando conteúdo, ou uma **entrega que ainda vai chegar** precisam de um papel seu. Ele não adivinha o futuro.

```animacao
caixa-transparente-ts
```

## Ele já sabe

Nenhuma destas linhas tem anotação. Veja o que o editor mostra em cada uma:

```ts sabe.ts
const cliente = 'Lia'
//    ^?
let caixas = 3
//  ^?
const pesos = [2, 5.5, 9]
//    ^?
const pedido = { cliente, caixas, urgente: false }
//    ^?
const total = pesos.reduce((soma, peso) => soma + peso, 0)
//    ^?
```

O resultado:

```text saída
const cliente: "Lia"
let caixas: number
const pesos: number[]
const pedido: {
    cliente: string;
    caixas: number;
    urgente: boolean;
}
const total: number
```

Até a conta do `reduce` foi seguida. E o tipo descoberto **vale de verdade**:

```ts troca.ts
let caixas = 3
caixas = 'três'
```

O resultado:

```text saída
troca.ts:2:1 - error TS2322: Type 'string' is not assignable to type 'number'.

2 caixas = 'três'
  ~~~~~~
```

## Onde você precisa escrever

**1. Parâmetros de função.** Quem vai chamar a função ainda não apareceu. Não há valor para olhar:

```ts parametro.ts
function pesar(caixa) {
  return caixa.peso
}
```

O resultado:

```text saída
parametro.ts:1:16 - error TS7006: Parameter 'caixa' implicitly has an 'any' type.

1 function pesar(caixa) {
                 ~~~~~
```

**2. Lista que nasce vazia.** Diga o que ela vai guardar:

```ts vazia.ts
const fila: string[] = []
fila.push('livros')
//  ^?
```

**3. Variável que só recebe valor depois:** `let destino: string`.

**4. Objeto que precisa seguir um formato.** Com `const pedido: Pedido = {...}`, o erro aparece **no objeto**, e não dez linhas abaixo.

## Anotar demais piora

Parece capricho, mas pode apagar informação. Compare:

```ts demais.ts
const regiao: string = 'norte'
//    ^?
const zona = 'norte'
//    ^?
```

O resultado:

```text saída
const regiao: string
const zona: "norte"
```

Na primeira, você disse "um texto qualquer", e o TypeScript esqueceu que era `'norte'`. Na segunda, ele guardou o valor exato, que é uma informação melhor.

| Situação | Anote? |
| --- | --- |
| `const` ou `let` com valor | Não |
| Parâmetro de função | Sim |
| Retorno de função | Opcional; ajuda nas funções que outros usam |
| Lista ou objeto vazio | Sim |
| Resposta de fora, como `JSON.parse` | Sim, e confira o valor |

> [!atencao] Olhe antes de escrever
>
> Passe o mouse. Se o tipo mostrado é o que você queria, não escreva nada. Se aparecer `any`, aí falta uma anotação sua.
