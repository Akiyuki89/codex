> [!definicao]
>
> **`this`** é uma palavra que quer dizer "**o dono desta chamada**". Ela não tem um valor fixo: a cada chamada, a linguagem decide quem é. Para descobrir, olhe **como** a função foi chamada.

> [!analogia] A palavra "minha"
>
> "Lave a **minha** colher." De quem? Depende de **quem falou**. A frase é a mesma na boca da Bia e na do Léo, mas a colher muda. `this` é a palavra "minha". E se a frase aparece escrita em um bilhete **sem assinatura**, ninguém sabe de quem é a colher: `undefined`.

```animacao
de-quem-e-a-colher-js
```

## A regra do ponto

```js ponto.js
function apresentar() {
  return `Aqui é a loja de ${this.nome}`
}

const bia = { nome: 'Bia', apresentar }
const leo = { nome: 'Léo', apresentar }

console.log(bia.apresentar())
console.log(leo.apresentar())
```

O resultado:

```text saída
Aqui é a loja de Bia
Aqui é a loja de Léo
```

É a **mesma função** nos dois objetos. O que mudou foi o que está **à esquerda do ponto**.

## Perder o dono

```js perder.mjs
const bia = {
  nome: 'Bia',
  apresentar() {
    return this.nome
  },
}

const solta = bia.apresentar
try {
  solta()
} catch (erro) {
  console.log(erro.message)
}
```

O resultado:

```text saída
Cannot read properties of undefined (reading 'nome')
```

`solta()` foi chamada **sem ponto**. Não há dono, então `this` é `undefined`. É o que acontece quando você entrega um método a outro: `setTimeout(bia.apresentar, 1000)`, `botao.addEventListener('click', bia.apresentar)`.

Três consertos:

```js consertos.js
const bia = {
  nome: 'Bia',
  apresentar() {
    return this.nome
  },
}

const comSeta = () => bia.apresentar()
const amarrada = bia.apresentar.bind(bia)

console.log(comSeta(), amarrada())
```

O resultado:

```text saída
Bia Bia
```

O terceiro é fazer o método não depender de `this`. Muitas vezes é o melhor.

## As cinco situações

| Como foi chamada | `this` é |
| --- | --- |
| `obj.metodo()` | `obj` |
| `funcao()` | `undefined` (modo estrito) ou o objeto global |
| `new Classe()` | O objeto que está nascendo |
| `f.call(x)`, `f.bind(x)` | `x`, você escolheu |
| Arrow function | O `this` de onde ela foi escrita |

Em um ouvinte de evento feito com `function`, `this` é o elemento em que o ouvinte foi posto.

```ramos
Como descobrir o this
É uma arrow function? -> Olhe a função em volta dela
Foi chamada com new? -> O objeto novo
Usou call, apply ou bind? -> O que você passou
Há algo à esquerda do ponto? -> É ele
Nada disso -> undefined
```

> [!atencao] this não é "este arquivo" nem "esta função"
>
> A palavra engana porque parece fixa. Ela é uma **vaga** que só é preenchida na chamada. Se a função não precisa de dono, receba tudo por parâmetro e esqueça o `this`.
