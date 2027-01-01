> [!definicao]
>
> **`memoize`** recebe uma função e devolve **outra igual, com memória**. A parte difícil não é guardar: é escolher a **chave** que identifica cada entrada.

> [!analogia] O caderninho do atendente
>
> Ele anota "para **este pedido**, cobrei tanto". Se a anotação for só "pedido da Ana", o segundo pedido da Ana sai com o preço do primeiro. A anotação precisa ter **tudo o que muda o preço**, e nada mais.

```animacao
caderninho-do-atendente-js
```

## A máquina

```js memoize.js
function memoize(f, chave = (...args) => JSON.stringify(args)) {
  const guardado = new Map()
  return (...args) => {
    const k = chave(...args)
    if (!guardado.has(k)) guardado.set(k, f(...args))
    return guardado.get(k)
  }
}

const preco = memoize((bolas, calda) => {
  console.log('  (calculando', bolas, calda + ')')
  return bolas * 8 + (calda ? 2 : 0)
})

console.log(preco(2, true))
console.log(preco(2, true))
console.log(preco(2, false))
```

O resultado:

```text saída
  (calculando 2 true)
18
18
  (calculando 2 false)
16
```

`has` antes de `get`, porque o resultado pode ser `undefined`, e isso também vale a pena lembrar.

## A chave que engana

```js chave.js
console.log(JSON.stringify([1, undefined]), JSON.stringify([1, null]))
console.log(JSON.stringify([new Map([['uva', 8]])]))
console.log(JSON.stringify([{ a: 1, b: 2 }]) === JSON.stringify([{ b: 2, a: 1 }]))
```

O resultado:

```text saída
[1,null] [1,null]
[{}]
false
```

`undefined` vira `null`; um `Map` vira `{}`, seja qual for; e a ordem das propriedades cria chaves diferentes. Para textos e números, serve. Para o resto, passe a sua: `memoize(f, (p) => p.id)`.

## Objetos: a identidade

```js objeto.js
function memoizeObjeto(f) {
  const guardado = new WeakMap()
  return (obj) => {
    if (!guardado.has(obj)) guardado.set(obj, f(obj))
    return guardado.get(obj)
  }
}

const resumo = memoizeObjeto((pedido) => {
  console.log('  (resumindo)')
  return pedido.itens.join(', ')
})

const p = { itens: ['uva', 'coco'] }
console.log(resumo(p))
console.log(resumo(p))
console.log(resumo({ ...p, itens: [...p.itens, 'menta'] }))
```

O resultado:

```text saída
  (resumindo)
uva, coco
uva, coco
  (resumindo)
uva, coco, menta
```

O `WeakMap` solta a anotação quando o pedido some. E combina com **não mutar**: mudou, é outro objeto, e a conta se refaz.

## Com Promises

```js async.js
function memoizeAsync(f) {
  const guardado = new Map()
  return (k) => {
    if (!guardado.has(k)) {
      const p = f(k).catch((e) => { guardado.delete(k); throw e })   // erro não fica
      guardado.set(k, p)
    }
    return guardado.get(k)
  }
}

let pedidos = 0
const buscar = memoizeAsync(async (id) => { pedidos++; return { id } })

await Promise.all([buscar(7), buscar(7), buscar(7)])
console.log('pedidos ao servidor:', pedidos)
```

```text saída
pedidos ao servidor: 1
```

Guarda-se a **Promise**, e não o valor. Assim, três pedidos simultâneos viram um só.

> [!atencao] O resultado é compartilhado
>
> Quem recebe o objeto guardado e faz `resultado.push(...)` **estraga a anotação** para todos. Devolva cópias, congele com `Object.freeze` ou combine de não mudar.
