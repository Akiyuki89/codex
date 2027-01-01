> [!definicao]
>
> Um **functor** é um **embrulho** com um valor dentro e um método `map`, que aplica uma função ao conteúdo e devolve **outro embrulho do mesmo tipo**. **Maybe** ("talvez") é um functor que aceita estar **vazio**: nesse caso, o `map` não faz nada, e nada quebra.

> [!analogia] A caixa térmica
>
> O sorvete viaja em uma **caixa térmica**. Você não abre a caixa no meio da rua: diz ao entregador "ponha calda no que estiver aí", e ele devolve a caixa fechada, com o sorvete coberto. E se a caixa estiver vazia? Ele olha, não faz nada e devolve a caixa vazia. Ninguém joga calda no chão. Só no fim, em casa, você abre.

```animacao
caixa-termica-talvez-js
```

## Você já usa um functor

```js array.js
console.log([8, 12].map((p) => p + 1))
console.log([].map((p) => p + 1))
```

O resultado:

```text saída
[ 9, 13 ]
[]
```

Entra uma lista, sai uma lista. A lista vazia não reclama: a função nem é chamada. Um array é um embrulho com zero, um ou vários valores.

## O problema do valor que falta

```js falta.js
const clientes = { leo: { endereco: { rua: 'Rua do Sol' } }, ana: {} }

const ruaDe = (id) => clientes[id].endereco.rua.toUpperCase()

console.log(ruaDe('leo'))
try {
  ruaDe('ana')
} catch (erro) {
  console.log(erro.message)
}
```

O resultado:

```text saída
RUA DO SOL
Cannot read properties of undefined (reading 'rua')
```

Ana não tem endereço, e a corrente arrebentou no meio.

## Construir um Talvez

```js talvez.js
export const Talvez = (valor) => ({
  map: (f) => (valor == null ? Talvez(null) : Talvez(f(valor))),
  ou: (reserva) => valor ?? reserva,
})
```

```js usar.js
import { Talvez } from './talvez.js'

const clientes = { leo: { endereco: { rua: 'Rua do Sol' } }, ana: {} }

const ruaDe = (id) =>
  Talvez(clientes[id])
    .map((c) => c.endereco)
    .map((e) => e.rua)
    .map((r) => r.toUpperCase())
    .ou('sem endereço')

console.log(ruaDe('leo'))
console.log(ruaDe('ana'))
console.log(ruaDe('zeca'))
```

```text saída
RUA DO SOL
sem endereço
sem endereço
```

São duas linhas de regra. Se há valor, aplique a função e embrulhe o resultado. Se não há, devolva um embrulho vazio. O `ou` é o momento de **abrir a caixa**, e ele obriga você a dizer o que fazer com a caixa vazia.

## E a tal da mônada?

Às vezes a função que você passa **já devolve** um embrulho. Com `map`, vira caixa dentro de caixa. O array tem o mesmo problema, e a mesma saída:

```js monada.js
const buscar = (id) => (id === 1 ? ['Léo'] : [])

console.log([1, 2].map(buscar))
console.log([1, 2].flatMap(buscar))
```

O resultado:

```text saída
[ [ 'Léo' ], [] ]
[ 'Léo' ]
```

`flatMap` aplica a função e **não embrulha de novo**. Um embrulho que tem `map` e também esse "aplique sem duplicar a caixa" é, em linguagem de gente, uma **mônada**. A Promise é uma prima: se o `then` devolve outra Promise, você recebe o valor, e não uma Promise dentro da outra.

| Nome | O que promete | No JavaScript |
| --- | --- | --- |
| Functor | Tem `map` | `Array`, iteradores |
| Mônada | Tem `map` e `flatMap` | `Array`, quase a Promise |
| Maybe ou Option | Zero ou um valor | Não vem pronto |

## O que usar no dia a dia

A linguagem ganhou uma escrita própria para o valor que falta:

```js opcional.js
const clientes = { leo: { endereco: { rua: 'Rua do Sol' } }, ana: {} }

const ruaDe = (id) => clientes[id]?.endereco?.rua?.toUpperCase() ?? 'sem endereço'

console.log(ruaDe('leo'), '|', ruaDe('ana'))
```

O resultado:

```text saída
RUA DO SOL | sem endereço
```

`?.` e `??` fazem o papel do Talvez na maioria dos programas, e todo mundo sabe ler. Vale entender o embrulho porque a mesma ideia aparece em outras linguagens, com os nomes `Option`, `Optional` ou `Maybe`.

> [!atencao] Não leve a caixa para casa fechada
>
> Um `Talvez` que passa de função em função sem nunca ser aberto só troca de lugar o problema. Abra perto de quem vai usar o valor, e decida ali o que fazer com o vazio.
