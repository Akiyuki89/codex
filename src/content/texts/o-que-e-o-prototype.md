> [!definicao]
>
> **Protótipo** é outro objeto, ligado ao seu por um fio invisível. Quando você pede uma propriedade que o objeto **não tem**, o JavaScript segue o fio e procura lá.

> [!analogia] Perguntar para a mãe
>
> Você pergunta ao Léo a receita do bolo. Ele não sabe, e **pergunta à mãe**. Ela sabe, e a resposta volta pela boca do Léo. Para você, foi o Léo que respondeu. O protótipo é a pessoa a quem o objeto pergunta.

```animacao
perguntar-para-a-mae-js
```

## De onde vem o map?

```js de-onde.js
const sabores = ['uva', 'coco']

console.log(Object.hasOwn(sabores, 'map'))
console.log(typeof sabores.map)

const apoio = Object.getPrototypeOf(sabores)
console.log(apoio === Array.prototype)
console.log(Object.hasOwn(apoio, 'map'))
```

O resultado:

```text saída
false
function
true
true
```

A lista **não tem** `map`. Quem tem é o apoio de todas as listas, `Array.prototype`. Há um `map` só, dividido por todas as listas do programa.

## Ligar o seu próprio fio

```js fio.js
const receitas = {
  bolo() {
    return `${this.nome} faz bolo`
  },
}

const leo = { nome: 'Léo' }
Object.setPrototypeOf(leo, receitas)

console.log(leo.bolo())
console.log(Object.keys(leo))
```

O resultado:

```text saída
Léo faz bolo
[ 'nome' ]
```

Repare no `this`: a função foi achada no apoio, e mesmo assim `this` é o **Léo**, porque foi ele que recebeu a chamada.

## Ler segue o fio; escrever, não

```js escrever.js
const base = { cor: 'rosa' }
const pote = Object.create(base)

console.log(pote.cor)
pote.cor = 'roxo'
console.log(pote.cor, base.cor)

delete pote.cor
console.log(pote.cor)
```

O resultado:

```text saída
rosa
roxo rosa
rosa
```

Ao escrever, o pote ganhou uma cor **dele**, que passou a tampar a do apoio. Apagando a dele, a do apoio reapareceu.

## Três nomes que confundem

| Nome | O que é |
| --- | --- |
| `Object.getPrototypeOf(obj)` | O apoio **deste** objeto |
| `obj.__proto__` | O mesmo, no jeito antigo. Evite |
| `Pote.prototype` | O objeto que **será** o apoio de quem for criado com `new Pote()` |

Só funções e classes têm a propriedade `prototype`. Todo objeto tem um protótipo.

> [!nao] E as classes?
>
> `class` usa exatamente este mecanismo. É uma escrita mais confortável por cima do mesmo fio.

> [!atencao] Não troque o apoio com o programa andando
>
> `setPrototypeOf` funciona, mas desfaz otimizações do motor e deixa o objeto lento. Escolha o apoio **na criação**, com `class` ou `Object.create`.
