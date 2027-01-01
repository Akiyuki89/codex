> [!definicao]
>
> Uma **tupla** é um array com **quantidade e ordem fixas**. `[string, number]` quer dizer: dois itens, primeiro um texto, depois um número. `string[]`, ao contrário, aceita quantos textos vierem.

> [!analogia] A caixa com divisórias
>
> Uma caixa comum aceita dez canecas ou nenhuma. A caixa com **divisórias** tem dois vãos: à esquerda vai a caneca, à direita vai o pires. Não cabe um terceiro, e pires no vão da caneca não encaixa.

```animacao
caixa-com-divisorias-ts
```

## Lista ou tupla

```ts par.ts
const lista = ['Recife', 12]
//    ^?
const par: [string, number] = ['Recife', 12]
//    ^?
const km = par[1]
//    ^?
```

O resultado:

```text saída
const lista: (string | number)[]
const par: [string, number]
const km: number
```

Na lista, o TypeScript só sabe que há textos e números misturados. Na tupla, ele sabe que a posição 1 é **um número**, e deixa fazer conta com ela.

## O que ele confere

```ts erros.ts
const destino: [string, number] = ['Recife', 12]

destino[2]
const trocado: [string, number] = [12, 'Recife']
const curto: [string, number] = ['Recife']
```

O resultado:

```text saída
erros.ts(3,9): error TS2493: Tuple type '[string, number]' of length '2' has no element at index '2'.
erros.ts(4,36): error TS2322: Type 'number' is not assignable to type 'string'.
erros.ts(4,40): error TS2322: Type 'string' is not assignable to type 'number'.
erros.ts(5,7): error TS2322: Type '[string]' is not assignable to type '[string, number]'.
  Source has 1 element(s) but target requires 2.
```

Posição que não existe, ordem trocada e item faltando: os três são pegos.

## Onde ela aparece

**Devolver duas coisas de uma função:**

```ts duas.ts
function medir(pesos: number[]): [menor: number, maior: number] {
  return [Math.min(...pesos), Math.max(...pesos)]
}

const [menor, maior] = medir([4, 9, 2])
console.log(`De ${menor} a ${maior} kg`)
```

O resultado:

```text saída
De 2 a 9 kg
```

Quem recebe escolhe os nomes ao abrir. É o que o `useState` do React faz: devolve o valor e a função que o troca.

**Percorrer pares de nome e valor:** `Object.entries` devolve uma lista de tuplas.

```ts pares.ts
const estoque = { livros: 12, canecas: 4 }

for (const [nome, quantidade] of Object.entries(estoque)) {
  console.log(nome, quantidade * 2)
}
```

O resultado:

```text saída
livros 24
canecas 8
```

## A brecha do push

Uma tupla continua sendo um array por dentro, e o TypeScript deixa usar `push`:

```ts brecha.ts
const destino: [string, number] = ['Recife', 12]

destino.push('sobra')
console.log(destino)
```

O resultado:

```text saída
[ 'Recife', 12, 'sobra' ]
```

Ficaram três itens em uma caixa de dois vãos, e ninguém reclamou. Com `readonly [string, number]`, o `push` deixa de existir. É um bom hábito para tuplas.

## Tupla ou objeto?

| Use tupla | Use objeto |
| --- | --- |
| Dois itens, ordem óbvia | Três ou mais itens |
| Quem recebe abre na hora | O valor viaja pelo programa |
| `[valor, trocarValor]` | `{ cidade, km, prazo }` |

> [!atencao] Ninguém lembra o que é o item 3
>
> `rota[3]` não diz nada a quem lê daqui a seis meses. Se você precisou contar nos dedos, troque por um objeto com nomes.
