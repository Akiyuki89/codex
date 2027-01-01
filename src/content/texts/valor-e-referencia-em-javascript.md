> [!definicao]
>
> Uma variável com um **primitivo** guarda o próprio valor. Uma variável com um **objeto** ou uma **lista** guarda o **endereço** de onde ele está. Copiar a variável copia o endereço, não o conteúdo.

> [!analogia] O papelzinho e a geladeira
>
> Você anota um preço, "8", e entrega a cópia ao ajudante. Ele risca a dele, e a sua continua "8". Agora você anota "**está na geladeira 3**" e entrega a cópia. Os dois papéis levam à **mesma geladeira**. Se ele comer o sorvete, o seu sumiu também.

```animacao
papel-e-geladeira-js
```

## Primitivo: cada um com o seu

```js valor.js
let precoA = 8
let precoB = precoA
precoB = 10

console.log(precoA, precoB)
```

O resultado:

```text saída
8 10
```

## Objeto: a mesma geladeira

```js referencia.js
const cardapio = ['uva', 'coco']
const copia = cardapio
copia.push('menta')

console.log(cardapio)
console.log(copia === cardapio)
```

O resultado:

```text saída
[ 'uva', 'coco', 'menta' ]
true
```

Mexemos em `copia`, e o `cardapio` mudou. Não são duas listas: são **dois nomes para uma só**.

## Dentro de funções acontece igual

```js funcao.js
function promocao(pedido) {
  pedido.preco = 5
  return pedido
}

const original = { sabor: 'uva', preco: 8 }
const barato = promocao(original)

console.log(original.preco, barato.preco)
```

O resultado:

```text saída
5 5
```

A função recebeu o endereço e mexeu no original. Quem a chamou talvez nem desconfie. É uma das fontes de defeito mais difíceis de achar.

## A cópia de verdade

Os três pontos despejam o conteúdo em um recipiente **novo**:

```js copia.js
const cardapio = ['uva', 'coco']
const nova = [...cardapio, 'menta']

const pedido = { sabor: 'uva', preco: 8 }
const barato = { ...pedido, preco: 5 }

console.log(cardapio, nova)
console.log(pedido.preco, barato.preco)
```

O resultado:

```text saída
[ 'uva', 'coco' ] [ 'uva', 'coco', 'menta' ]
8 5
```

O original ficou em paz. Guarde o hábito: **em vez de mudar, crie outro com a mudança**.

| | Primitivo | Objeto ou lista |
| --- | --- | --- |
| A variável guarda | O valor | O endereço |
| `b = a` cria | Outro valor | Outro caminho para o mesmo |
| Mudar `b` afeta `a`? | Não | **Sim** |
| `===` compara | O conteúdo | Se é o mesmo endereço |

> [!nao] E o const?
>
> `const lista = []` impede trocar o **endereço**. A geladeira continua aberta para quem quiser pôr ou tirar.

> [!atencao] A cópia com três pontos é rasa
>
> Se houver uma lista **dentro** do objeto, ela continua compartilhada. Para copiar tudo, até o fundo, use `structuredClone(objeto)`.
