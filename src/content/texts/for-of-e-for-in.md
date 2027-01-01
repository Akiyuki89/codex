> [!definicao]
>
> Os dois repetem uma ação para cada item. **`for...of`** entrega **o que está dentro**: cada valor. **`for...in`** entrega **o nome da gaveta**: cada chave.

> [!analogia] Potes e etiquetas
>
> O **of** passa pelo freezer tirando a tampa: "uva, coco, menta". O **in** passa lendo os números das prateleiras: "0, 1, 2". Se você queria saber os sabores e pediu os números, não vai sair sorvete nenhum.

```animacao
potes-ou-etiquetas-js
```

## Lado a lado

```js lado.js
const sabores = ['uva', 'coco', 'menta']

for (const sabor of sabores) console.log('of:', sabor)
for (const i in sabores) console.log('in:', i, typeof i)
```

O resultado:

```text saída
of: uva
of: coco
of: menta
in: 0 string
in: 1 string
in: 2 string
```

Os índices do `in` vêm como **texto**. `i + 1` daria `"01"`, e não 1.

## Listas: for...of

```js lista.js
const sabores = ['uva', 'coco', 'menta']

for (const [i, sabor] of sabores.entries()) {
  console.log(`${i + 1}. ${sabor}`)
}
```

O resultado:

```text saída
1. uva
2. coco
3. menta
```

Quando precisar da posição, peça com `.entries()`. Aí ela é um número de verdade.

O `for...of` percorre tudo que é **percorrível**: listas, textos, `Map`, `Set` e o que se busca no DOM.

## Objetos: as entradas

```js objeto.js
const precos = { uva: 8, coco: 9 }

for (const [sabor, preco] of Object.entries(precos)) {
  console.log(sabor, '→', preco)
}
```

O resultado:

```text saída
uva → 8
coco → 9
```

Sozinho, o objeto **não** é percorrível com `of`:

```js erro.js
for (const x of { uva: 8 }) console.log(x)
```

O resultado:

```text saída
TypeError: {(intermediate value)} is not iterable
```

"is not iterable" quer dizer: não sei passar por isso de um em um.

## O susto do for...in

Ele visita também o que foi **herdado**:

```js herdado.js
const base = { taxa: 1 }
const precos = Object.create(base)
precos.uva = 8

for (const k in precos) console.log(k)
console.log(Object.keys(precos))
```

O resultado:

```text saída
uva
taxa
[ 'uva' ]
```

| Quero percorrer | Uso |
| --- | --- |
| Lista | `for (const x of lista)` |
| Lista com posição | `for (const [i, x] of lista.entries())` |
| Objeto | `for (const [k, v] of Object.entries(obj))` |
| Map | `for (const [k, v] of mapa)` |
| Texto, letra por letra | `for (const letra of texto)` |

> [!atencao] Não tire itens da lista enquanto passa por ela
>
> Ao remover o atual, todos os de trás andam uma casa, e o próximo é **pulado**. Crie uma lista nova com `filter` no lugar.
