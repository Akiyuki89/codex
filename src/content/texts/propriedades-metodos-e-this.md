> [!definicao]
>
> **Propriedade** é um dado guardado no objeto. **Método** é uma propriedade que é função. E **`this`**, dentro do método, quer dizer "**este objeto aqui**, o que recebeu a chamada".

> [!analogia] "Meu", dito por cada um
>
> Se o Léo diz "meu boné", é o do Léo. Se a Ana diz "meu boné", é o da Ana. A palavra é a mesma; **quem fala** muda o dono. `this` é a palavra "meu".

```animacao
meu-bone-js
```

## this é quem está antes do ponto

```js dono.js
function mostrar() {
  return `O pote de ${this.sabor} tem ${this.bolas}`
}

const uva = { sabor: 'uva', bolas: 4, mostrar }
const coco = { sabor: 'coco', bolas: 9, mostrar }

console.log(uva.mostrar())
console.log(coco.mostrar())
```

O resultado:

```text saída
O pote de uva tem 4
O pote de coco tem 9
```

Uma função só, dois donos. Em `uva.mostrar()`, quem está antes do ponto é `uva`.

## Ponto ou colchetes

```js acesso.js
const pote = { sabor: 'uva', 'data de validade': '10/01' }
const campo = 'sabor'

console.log(pote.sabor, pote[campo])
console.log(pote['data de validade'])
console.log(pote.campo)
```

O resultado:

```text saída
uva uva
10/01
undefined
```

A última procurou uma propriedade **chamada** "campo", que não existe.

## Pôr, mudar, tirar, perguntar

```js mexer.js
const pote = { sabor: 'uva' }

pote.bolas = 5
pote.sabor = 'uva verde'
delete pote.bolas

console.log(pote, 'bolas' in pote, pote.bolas)
```

O resultado:

```text saída
{ sabor: 'uva verde' } false undefined
```

Ler algo que não existe dá `undefined`, sem erro. O erro vem no degrau **seguinte**:

```js degrau.js
const pote = { sabor: 'uva' }
console.log(pote.fornecedor)
console.log(pote.fornecedor.nome)
```

O resultado:

```text saída
undefined
TypeError: Cannot read properties of undefined (reading 'nome')
```

É a mensagem mais comum do JavaScript. Leia assim: "tentei ler `nome` de algo que é `undefined`". O culpado é `fornecedor`, e não `nome`.

## O método que esquece o dono

```js perde.js
'use strict'
const pote = {
  sabor: 'uva',
  mostrar() {
    return this.sabor
  },
}

const f = pote.mostrar
try {
  f()
} catch (erro) {
  console.log(erro.message)
}

console.log(pote.mostrar.bind(pote)())
console.log((() => pote.mostrar())())
```

O resultado:

```text saída
Cannot read properties of undefined (reading 'sabor')
uva
uva
```

`f()` não tem ninguém antes do ponto, e `this` fica `undefined`. Isso acontece sempre que você **entrega** um método a alguém: `botao.onclick = pote.mostrar`, `setTimeout(pote.mostrar, 1000)`. Entregue uma seta: `() => pote.mostrar()`.

> [!atencao] Não use seta como método
>
> `mostrar: () => this.sabor` não funciona: a seta não tem `this` próprio, e pega o de fora. Em métodos de objeto literal, use a forma curta, `mostrar() { }`.
