> [!definicao]
>
> Um objeto vira **iterável** quando tem um método cuja chave é **`Symbol.iterator`** e que devolve um iterador. A partir daí, tudo o que percorre coisas na linguagem passa a aceitá-lo.

> [!analogia] A maçaneta padrão
>
> Cada porta pode ter uma fechadura inventada, e só o dono sabe abrir. Se a Bia instalar a **maçaneta padrão**, qualquer pessoa entra sem perguntar como. `Symbol.iterator` é essa maçaneta. Atrás da porta pode haver um armário, um corredor ou um depósito: quem abre não precisa saber.

```animacao
macaneta-padrao-js
```

## Uma faixa de números

O JavaScript não tem um "de 1 a 5". Vamos criar:

```js faixa.js
const faixa = (inicio, fim) => ({
  [Symbol.iterator]() {
    let atual = inicio
    return {
      next() {
        return atual <= fim
          ? { value: atual++, done: false }
          : { value: undefined, done: true }
      },
    }
  },
})

for (const n of faixa(1, 3)) console.log(n)
console.log([...faixa(5, 9)])
console.log(Math.max(...faixa(1, 4)))
const [a, b] = faixa(10, 1_000_000_000)
console.log(a, b)
```

O resultado:

```text saída
1
2
3
[ 5, 6, 7, 8, 9 ]
4
10 11
```

Leia de dentro para fora. `next` entrega o número atual e anda um passo. O método de fora cria a variável `atual` e devolve a máquina.

Veja a última linha: a faixa vai até **um bilhão**, e a resposta saiu na hora. Nenhuma lista foi montada. A desestruturação apertou o botão duas vezes e foi embora.

## Com generator, três linhas

Escrever `next` e `done` à mão cansa. A função com asterisco, um [generator](/conceitos/generators-e-yield), monta o iterador:

```js generator.js
const faixa = (inicio, fim) => ({
  *[Symbol.iterator]() {
    for (let n = inicio; n <= fim; n++) yield n
  },
})

console.log([...faixa(1, 5)])
```

O resultado:

```text saída
[ 1, 2, 3, 4, 5 ]
```

Na vida real, é esta a forma que você vai usar.

## Uma classe que se deixa percorrer

```js cardapio.js
class Cardapio {
  #sabores = new Map()

  por(nome, preco) {
    this.#sabores.set(nome, preco)
    return this
  }

  *[Symbol.iterator]() {
    for (const [nome, preco] of this.#sabores) yield { nome, preco }
  }
}

const c = new Cardapio().por('uva', 8).por('coco', 9)

for (const { nome, preco } of c) console.log(nome, preco)
console.log([...c].filter((s) => s.preco > 8))
```

O resultado:

```text saída
uva 8
coco 9
[ { nome: 'coco', preco: 9 } ]
```

Quem usa a classe não sabe que há um `Map` lá dentro, e nem consegue mexer nele. Se amanhã a Bia trocar o `Map` por uma lista, nenhum `for...of` precisa mudar.

## Duas voltas ao mesmo tempo

A posição deve nascer **dentro** do método. Se ela morar no objeto, a segunda volta começa onde a primeira parou:

```js posicao.js
const errado = {
  atual: 1,
  [Symbol.iterator]() {
    return this
  },
  next() {
    return this.atual <= 3 ? { value: this.atual++, done: false } : { value: undefined, done: true }
  },
}

console.log([...errado])
console.log([...errado])
```

O resultado:

```text saída
[ 1, 2, 3 ]
[]
```

| | Posição no objeto | Posição no método |
| --- | --- | --- |
| Percorrer duas vezes | A segunda sai vazia | Funciona |
| Laço dentro de laço | Os dois se atrapalham | Cada um anda sozinho |

## Mais de um jeito de percorrer

Um objeto só tem uma maçaneta principal. Para outras ordens, crie métodos que devolvem iteráveis, como o `Map` faz com `keys()` e `values()`:

```js jeitos.js
class Fila {
  #itens = ['Ana', 'Rui', 'Eva'];

  *[Symbol.iterator]() {
    yield* this.#itens
  }
  *deTrasParaFrente() {
    for (let i = this.#itens.length - 1; i >= 0; i--) yield this.#itens[i]
  }
}

const fila = new Fila()
console.log([...fila], [...fila.deTrasParaFrente()])
```

O resultado:

```text saída
[ 'Ana', 'Rui', 'Eva' ] [ 'Eva', 'Rui', 'Ana' ]
```

> [!nao] O ponto e vírgula depois da lista
>
> Ali ele é obrigatório. Sem ele, o asterisco da linha de baixo é lido como uma **multiplicação**, e a classe nem carrega. É um dos poucos lugares em que o ponto e vírgula automático não socorre.

> [!atencao] O spread de algo sem fim não termina
>
> Se o seu iterável é infinito, `[...meu]` enche a memória até o programa cair. Com esses, use `for...of` com `break`, desestruturação ou o método `take`.
