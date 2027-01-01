> [!definicao]
>
> São os métodos de **olhar e recortar**. Nenhum deles mexe na lista original: devolvem um valor, um texto ou uma lista nova.

> [!analogia] A foto da vitrine
>
> A Bia quer mostrar só os três primeiros sabores em um folheto. Ela não arranca os potes da vitrine: tira uma **foto** daquele pedaço. `slice` é a foto. Não o confunda com `splice`, com **p**, que é a mão entrando na vitrine e **p**uxando os potes.

```animacao
foto-da-vitrine-js
```

## Recortar com slice

```js slice.js
const sabores = ['uva', 'coco', 'menta', 'figo', 'limão']

console.log(sabores.slice(0, 2))
console.log(sabores.slice(2))
console.log(sabores.slice(-2))
console.log(sabores.length)
```

O resultado:

```text saída
[ 'uva', 'coco' ]
[ 'menta', 'figo', 'limão' ]
[ 'figo', 'limão' ]
5
```

O começo entra, e o **fim não**. Assim `slice(0, 2)` dá exatamente 2 itens, e `slice(2, 4)` continua de onde parou. É a conta das páginas:

```js pagina.js
const sabores = ['uva', 'coco', 'menta', 'figo', 'limão']
const pagina = (n, tamanho) => sabores.slice((n - 1) * tamanho, n * tamanho)

console.log(pagina(1, 2), pagina(2, 2), pagina(3, 2))
```

O resultado:

```text saída
[ 'uva', 'coco' ] [ 'menta', 'figo' ] [ 'limão' ]
```

A última página veio com um item só, sem erro: `slice` respeita o fim da lista.

## Pegar o último

```js ultimo.js
const sabores = ['uva', 'coco', 'menta']

console.log(sabores[sabores.length - 1])
console.log(sabores.at(-1), sabores.at(-2))
console.log(sabores[-1])
```

O resultado:

```text saída
menta
menta coco
undefined
```

`lista[-1]` **não funciona**: procura uma propriedade chamada "-1". Quem conta de trás para frente é o `at`.

## Juntar

```js juntar.js
const frutas = ['uva', 'coco']
const cremes = ['baunilha']

console.log(frutas.concat(cremes))
console.log([...frutas, ...cremes])
console.log(frutas.concat(cremes).join(', '))
```

O resultado:

```text saída
[ 'uva', 'coco', 'baunilha' ]
[ 'uva', 'coco', 'baunilha' ]
uva, coco, baunilha
```

`concat` e os três pontos fazem o mesmo. `join` é a volta do `split`: lista vira texto.

## Achar a posição

```js posicao.js
const sabores = ['uva', 'coco', 'uva']

console.log(sabores.indexOf('uva'), sabores.lastIndexOf('uva'))
console.log(sabores.indexOf('pistache'))
console.log([{ id: 1 }].indexOf({ id: 1 }))
```

O resultado:

```text saída
0 2
-1
-1
```

O último deu `-1` porque `indexOf` usa `===`, e dois objetos escritos separados nunca são o mesmo. Para objetos, use `findIndex`.

| | Altera a lista? | Devolve |
| --- | --- | --- |
| `slice` | Não | Uma lista nova |
| `splice` | **Sim** | Os itens tirados |

> [!atencao] -1 vale como sim
>
> `if (lista.indexOf('x'))` está errado duas vezes: `-1` (não achou) conta como verdadeiro, e `0` (achou na primeira) conta como falso. Para saber se existe, use `includes`.
