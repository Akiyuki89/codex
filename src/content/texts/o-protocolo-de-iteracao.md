> [!definicao]
>
> O **protocolo de iteração** é um **combinado** entre quem tem itens e quem quer percorrê-los. Quem tem, o **iterável**, sabe entregar um **iterador**. O iterador tem um método `next()` que devolve um item por vez, no formato `{ value, done }`.

> [!analogia] A máquina de senhas
>
> Na porta do banco há uma máquina de senhas. Você aperta o botão e sai **uma** senha. Aperta de novo, sai a seguinte. Quando o rolo acaba, ela avisa: "**acabou**". Você não precisa saber como o papel está enrolado lá dentro. Qualquer máquina com o mesmo botão serve. O banco é o **iterável**, a máquina é o **iterador**, o botão é o `next`.

```animacao
maquina-de-senhas-js
```

## Apertar o botão à mão

```js mao.js
const sabores = ['uva', 'coco']
const maquina = sabores[Symbol.iterator]()

console.log(maquina.next())
console.log(maquina.next())
console.log(maquina.next())
console.log(maquina.next())
```

O resultado:

```text saída
{ value: 'uva', done: false }
{ value: 'coco', done: false }
{ value: undefined, done: true }
{ value: undefined, done: true }
```

`Symbol.iterator` é o nome combinado do método que entrega a máquina. Os colchetes estão ali porque esse nome é um **Symbol**, e não um texto.

Olhe o fim: `done: true` só aparece **depois** do último item. E continuar apertando não dá erro.

## O que o for...of faz

O laço que você conhece é uma abreviação disto:

```js traducao.js
const sabores = ['uva', 'coco']

for (const s of sabores) console.log('for...of', s)

const maquina = sabores[Symbol.iterator]()
let r = maquina.next()
while (!r.done) {
  console.log('à mão   ', r.value)
  r = maquina.next()
}
```

O resultado:

```text saída
for...of uva
for...of coco
à mão    uva
à mão    coco
```

## Quem mais aperta esse botão

```js quem.js
const sabores = new Set(['uva', 'coco', 'menta'])

console.log([...sabores])
const [primeiro, segundo] = sabores
console.log(primeiro, segundo)
console.log(Math.max(...[3, 9, 4]))
console.log(Array.from('Bia'))
console.log(new Map([['uva', 8]]))
```

O resultado:

```text saída
[ 'uva', 'coco', 'menta' ]
uva coco
9
[ 'B', 'i', 'a' ]
Map(1) { 'uva' => 8 }
```

Nenhum deles conhece `Set`, `Map` ou texto em particular. Todos pedem a máquina e apertam o botão. `Promise.all`, `new Set(...)` e `Object.fromEntries` também.

| Já é iterável | Não é |
| --- | --- |
| Array, texto, `Map`, `Set` | Objeto comum `{}` |
| `arguments`, `NodeList` | Número |
| Generators | `WeakMap`, `WeakSet` |

## "is not iterable"

```js erro.js
const precos = { uva: 8, coco: 9 }

try {
  for (const p of precos) console.log(p)
} catch (erro) {
  console.log(erro.message)
}

for (const [sabor, preco] of Object.entries(precos)) console.log(sabor, preco)
```

O resultado:

```text saída
precos is not iterable
uva 8
coco 9
```

A mensagem quer dizer: "procurei o método `Symbol.iterator` nisto e não achei". Com objetos, use `Object.entries`. Se a variável devia ser uma lista, quase sempre ela chegou como `undefined`.

## Cada máquina tem a sua posição

```js posicao.js
const fila = ['Ana', 'Rui', 'Eva']
const a = fila[Symbol.iterator]()
const b = fila[Symbol.iterator]()

a.next()
a.next()
console.log('a:', a.next().value, '| b:', b.next().value)
```

O resultado:

```text saída
a: Eva | b: Ana
```

A lista é uma só. As duas máquinas andam separadas, e é por isso que você pode pôr um laço dentro de outro sobre a mesma lista.

## Sair antes do fim

Um iterador pode ter um método `return`. O `for...of` o chama quando você sai no meio, para a máquina guardar as suas coisas:

```js sair.js
const contador = {
  n: 0,
  next() {
    return { value: ++this.n, done: false }
  },
  return() {
    console.log('(máquina desligada)')
    return { done: true }
  },
  [Symbol.iterator]() {
    return this
  },
}

for (const n of contador) {
  console.log(n)
  if (n === 2) break
}
```

O resultado:

```text saída
1
2
(máquina desligada)
```

É assim que um arquivo lido linha a linha se fecha sozinho quando você dá `break`.

> [!atencao] Um iterador se gasta
>
> Depois de percorrido até o fim, ele não volta ao começo. `const m = mapa.values()` seguido de dois `[...m]` dá a lista na primeira vez e uma lista **vazia** na segunda. Guarde o iterável e peça uma máquina nova a cada uso.
