> [!definicao]
>
> São dois padrões de **criação**. **Factory** é uma função que decide **qual** objeto criar. **Builder** é um ajudante que monta **um** objeto com muitas partes, aos poucos.

> [!analogia] O balcão e o sundae
>
> No balcão você diz "**um picolé**", e alguém sabe de qual freezer tirar: é a factory. Já no sundae você vai dizendo: "duas bolas… calda de uva… **com** castanha… pronto, pode fechar". É o builder. O "pronto" importa: só ali o sundae existe.

```animacao
picole-ou-sundae-js
```

## Factory: uma tabela resolve

```js factory.js
const tipos = {
  casquinha: ({ bolas = 1 }) => ({ tipo: 'casquinha', preco: bolas * 8 }),
  pote: ({ gramas }) => ({ tipo: 'pote', preco: gramas * 0.05 }),
}

function criarProduto(tipo, opcoes = {}) {
  const criar = tipos[tipo]
  if (!criar) throw new Error(`Tipo desconhecido: ${tipo}`)
  return criar(opcoes)
}

console.log(criarProduto('casquinha', { bolas: 2 }))
console.log(criarProduto('pote', { gramas: 300 }))

try {
  criarProduto('bolo')
} catch (erro) {
  console.log(erro.message)
}
```

O resultado:

```text saída
{ tipo: 'casquinha', preco: 16 }
{ tipo: 'pote', preco: 15 }
Tipo desconhecido: bolo
```

É útil quando o tipo chega como **texto**, vindo de um arquivo ou de um formulário. Quem chama não precisa conhecer as classes.

## Builder: passo a passo

```js builder.js
class MontadorDeSundae {
  #bolas = []
  #calda = null

  bola(sabor) {
    this.#bolas.push(sabor)
    return this
  }
  calda(sabor) {
    this.#calda = sabor
    return this
  }
  fechar() {
    if (this.#bolas.length === 0) throw new Error('Sundae sem sorvete?')
    return { bolas: this.#bolas, calda: this.#calda, preco: 6 + this.#bolas.length * 5 }
  }
}

const s = new MontadorDeSundae().bola('uva').bola('coco').calda('chocolate').fechar()
console.log(s)
```

O resultado:

```text saída
{ bolas: [ 'uva', 'coco' ], calda: 'chocolate', preco: 16 }
```

O segredo do encadeamento é o **`return this`**: cada método devolve o próprio montador.

## Muitas vezes, um objeto de opções

```js opcoes.js
const criarSundae = ({ bolas, calda = null, castanha = false }) => ({
  bolas,
  calda,
  castanha,
  preco: 6 + bolas.length * 5,
})

console.log(criarSundae({ bolas: ['uva', 'coco'], calda: 'chocolate' }))
```

O resultado:

```text saída
{
  bolas: [ 'uva', 'coco' ],
  calda: 'chocolate',
  castanha: false,
  preco: 16
}
```

Em linguagens sem objetos literais, o builder resolve construtores de dez parâmetros. Aqui, os nomes já vêm de graça.

| Use | Quando |
| --- | --- |
| Opções em um objeto | Você tem tudo na mão de uma vez |
| Builder | As partes chegam aos poucos, ou a ordem importa |
| Factory | O tipo só é conhecido com o programa rodando |

Você encontra builders em ferramentas de consulta a banco (`select().where().limit()`) e em `zod`.

> [!atencao] Montador usado duas vezes
>
> Se alguém chamar `fechar()` e continuar pondo bolas no mesmo montador, o primeiro sundae muda junto, porque a lista é a mesma. Devolva uma cópia: `bolas: [...this.#bolas]`.
