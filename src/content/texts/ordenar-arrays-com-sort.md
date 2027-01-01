> [!definicao]
>
> **Ordenar** é pôr os itens em sequência. `sort` ordena a **própria lista**, e `toSorted` devolve uma **lista nova** ordenada. Os dois aceitam uma função que diz quem vem antes.

> [!analogia] A balança de dois pratos
>
> Para pôr os potes em ordem de peso, a Bia usa uma balança: põe **dois** de cada vez. Desceu para o lado do primeiro? Troca. Equilibrou? Deixa. A função de comparação é a **balança**: recebe dois itens e responde com um número.

```animacao
balanca-de-dois-pratos-js
```

## O susto

```js susto.js
console.log([10, 9, 100, 1].sort())
```

O resultado:

```text saída
[ 1, 10, 100, 9 ]
```

Sem função, tudo é comparado **como texto**, letra por letra. "10" e "100" vêm antes de "9" porque 1 vem antes de 9.

## A função que compara

```js numeros.js
const n = [10, 9, 100, 1]

console.log(n.toSorted((a, b) => a - b))
console.log(n.toSorted((a, b) => b - a))
```

O resultado:

```text saída
[ 1, 9, 10, 100 ]
[ 100, 10, 9, 1 ]
```

Ela recebe dois itens, `a` e `b`, e devolve um número:

| Devolveu | Quer dizer |
| --- | --- |
| Negativo | `a` vem antes |
| Positivo | `b` vem antes |
| Zero | Empate: ficam como estavam |

Por isso `a - b` funciona: com 1 e 9, dá -8, negativo, e o 1 vai na frente.

## Nomes

```js nomes.js
const nomes = ['zeca', 'Ávila', 'bia', 'Caio']

console.log(nomes.toSorted())
console.log(nomes.toSorted((a, b) => a.localeCompare(b, 'pt-BR')))
```

O resultado:

```text saída
[ 'Caio', 'bia', 'zeca', 'Ávila' ]
[ 'Ávila', 'bia', 'Caio', 'zeca' ]
```

A ordem crua põe maiúsculas na frente e acentos no fim. `localeCompare` segue o dicionário.

## Objetos, com desempate

```js objetos.js
const sabores = [
  { nome: 'uva', preco: 9 },
  { nome: 'coco', preco: 8 },
  { nome: 'amora', preco: 9 },
]

const ordenados = sabores.toSorted((a, b) => a.preco - b.preco || a.nome.localeCompare(b.nome))
console.log(ordenados.map((s) => `${s.nome} ${s.preco}`))
```

O resultado:

```text saída
[ 'coco 8', 'amora 9', 'uva 9' ]
```

Se os preços empatam, a subtração dá `0`, que vale como falso, e o `||` passa para o segundo critério: o nome.

## sort mexe no original

```js mexe.js
const original = [3, 1, 2]
const ordenada = original.sort((a, b) => a - b)

console.log(original, ordenada === original)
```

O resultado:

```text saída
[ 1, 2, 3 ] true
```

Não foram criadas duas listas. Se outra parte do programa usava a ordem de chegada, ela se perdeu. Prefira `toSorted`.

> [!atencao] Comparar com > não serve
>
> `sort((a, b) => a > b)` devolve `true` ou `false`, e não negativo, zero ou positivo. Parece funcionar em listas pequenas e falha em outras. Devolva sempre um **número**.
