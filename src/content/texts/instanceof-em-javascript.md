> [!definicao]
>
> **`obj instanceof Classe`** responde se o objeto tem aquela classe em algum degrau da sua **cadeia de protótipos**.

> [!analogia] A árvore da família
>
> "O Léo é da família Silva?" Você sobe a árvore: pai, avó, bisavó. Achou um Silva em algum degrau? É da família. Ninguém olha o **rosto** do Léo, só a linhagem.

```animacao
arvore-da-familia-js
```

## Como responde

```js basico.js
class Produto {}
class Picole extends Produto {}

const p = new Picole()

console.log(p instanceof Picole, p instanceof Produto, p instanceof Object)
console.log(new Produto() instanceof Picole)
console.log([] instanceof Array, [] instanceof Object)
console.log('uva' instanceof String, 5 instanceof Number)
```

O resultado:

```text saída
true true true
false
true true
false false
```

Todo picolé é produto; nem todo produto é picolé. E textos e números escritos direto **não são** objetos, por isso a última linha é falsa.

## typeof ou instanceof?

| Quero saber se é | Use |
| --- | --- |
| Texto, número, função | `typeof x === 'string'` |
| Lista | `Array.isArray(x)` |
| Erro | `Error.isError(x)` ou `instanceof Error` |
| Data válida | `x instanceof Date && !Number.isNaN(x.getTime())` |
| Uma classe sua | `x instanceof Classe` |
| `null` | `x === null` |

## O uso que compensa: erros

```js erros.js
class EstoqueInsuficiente extends Error {}

function vender(qtd) {
  if (qtd > 5) throw new EstoqueInsuficiente('Só há 5')
  return desconhecida
}

for (const q of [9, 1]) {
  try {
    vender(q)
  } catch (erro) {
    if (erro instanceof EstoqueInsuficiente) console.log('avise o cliente:', erro.message)
    else console.log('defeito no programa:', erro.name)
  }
}
```

O resultado:

```text saída
avise o cliente: Só há 5
defeito no programa: ReferenceError
```

## Quando engana

Cada janela e cada `iframe` tem o **seu** `Array`. Uma lista que veio de outra janela não descende do `Array` desta:

```js outra.js
import vm from 'node:vm'

const deFora = vm.runInNewContext('[1, 2]')
console.log(deFora instanceof Array, Array.isArray(deFora))

const erroDeFora = vm.runInNewContext('new Error("x")')
console.log(erroDeFora instanceof Error, Error.isError(erroDeFora))
```

```text saída
false true
false true
```

O mesmo acontece quando a biblioteca está instalada **duas vezes**, em versões diferentes: são duas classes com o mesmo nome.

> [!nao] Personalizar a resposta
>
> Uma classe pode definir `static [Symbol.hasInstance](x)` e decidir ela mesma. É raro, e costuma confundir quem lê.

> [!atencao] Muitos instanceof em sequência
>
> `if (x instanceof A) … else if (x instanceof B) …` é o lugar clássico do polimorfismo: dê a A e a B um método com o mesmo nome e chame sem perguntar.
