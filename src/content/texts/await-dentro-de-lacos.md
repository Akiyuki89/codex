> [!definicao]
>
> Dentro de um **`for...of`**, o `await` espera cada volta. Dentro de um **`forEach`**, não: ele chama a sua função para cada item e **ignora** a Promise que ela devolve.

> [!analogia] O chefe que não olha para trás
>
> O `forEach` é o chefe que grita "você, lave este; você, aquele" e **vai embora** dizendo "tudo pronto!". O `for...of` entrega um prato, **espera** voltar limpo, e entrega o próximo.

```animacao
chefe-apressado-js
```

## Ver acontecer

```js lacos.mjs
const lavar = (prato) =>
  new Promise((ok) => setTimeout(() => { console.log('  lavou', prato); ok() }, 10))

console.log('forEach')
;[1, 2].forEach(async (p) => { await lavar(p) })
console.log('  "tudo pronto!"')

await new Promise((ok) => setTimeout(ok, 30))

console.log('for...of')
for (const p of [1, 2]) await lavar(p)
console.log('  tudo pronto!')
```

O resultado:

```text saída
forEach
  "tudo pronto!"
  lavou 1
  lavou 2
for...of
  lavou 1
  lavou 2
  tudo pronto!
```

## Três jeitos certos

```js jeitos.mjs
const preco = async (sabor) => ({ uva: 8, coco: 9 })[sabor]
const sabores = ['uva', 'coco']

// 1. um de cada vez
const lista = []
for (const s of sabores) lista.push(await preco(s))
console.log(lista)

// 2. todos juntos
console.log(await Promise.all(sabores.map(preco)))

// 3. juntar tudo em uma lista, um de cada vez
console.log(await Array.fromAsync(sabores, preco))
```

O resultado:

```text saída
[ 8, 9 ]
[ 8, 9 ]
[ 8, 9 ]
```

| Quero | Escreva |
| --- | --- |
| Ordem garantida, um por vez | `for...of` com `await` |
| Rapidez, poucos itens | `Promise.all(lista.map(f))` |
| Rapidez, muitos itens | Um limite de simultâneos |
| Parar no primeiro que servir | `for...of` com `break` |

## filter, some e every também não esperam

```js filtro.mjs
const temEstoque = async (s) => s === 'uva'
const sabores = ['uva', 'coco', 'menta']

console.log(sabores.filter(temEstoque))

const respostas = await Promise.all(sabores.map(temEstoque))
console.log(sabores.filter((_, i) => respostas[i]))
```

O resultado:

```text saída
[ 'uva', 'coco', 'menta' ]
[ 'uva' ]
```

O primeiro deixou passar **tudo**, porque toda Promise é verdadeira. Pergunte antes, filtre depois.

> [!nao] O lint reclama do await no laço. Está errado?
>
> A regra `no-await-in-loop` avisa que **talvez** você esteja perdendo tempo. Se a ordem importa, ou se o servidor não aguenta todos de uma vez, um por vez é o certo.

> [!atencao] O erro dentro do forEach some
>
> Se um `async` dentro de `forEach` falhar, o `try/catch` em volta **não pega**: ninguém guardou aquela Promise. Troque por `for...of`, e o erro volta a ter dono.
