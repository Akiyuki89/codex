> [!definicao]
>
> Objetos não têm `map` nem `filter`. Estas quatro funções fazem a **ponte**: três abrem o objeto em uma lista, e a quarta **fecha** a lista de volta em objeto.

> [!analogia] O quadro e as plaquinhas
>
> O quadro de preços tem plaquinhas em pares: sabor e preço. Para reajustar tudo, a Bia **tira as plaquinhas** e as espalha na mesa (`entries`). Com elas em fila, muda uma por uma. Depois **prega de volta** (`fromEntries`), e o quadro está atualizado.

```animacao
quadro-e-plaquinhas-js
```

## Abrir

```js abrir.js
const precos = { uva: 8, coco: 9, menta: 7 }

console.log(Object.keys(precos))
console.log(Object.values(precos))
console.log(Object.entries(precos))
console.log('quantos:', Object.keys(precos).length)
```

O resultado:

```text saída
[ 'uva', 'coco', 'menta' ]
[ 8, 9, 7 ]
[ [ 'uva', 8 ], [ 'coco', 9 ], [ 'menta', 7 ] ]
quantos: 3
```

`entries` devolve uma lista de **pares**: cada item é `[chave, valor]`.

## Somar os valores

```js somar.js
const vendas = { segunda: 120, terça: 95, quarta: 140 }
const total = Object.values(vendas).reduce((a, b) => a + b, 0)
console.log(total)
```

O resultado:

```text saída
355
```

## Abrir, mudar e fechar

```js mudar.js
const precos = { uva: 8, coco: 9, menta: 7 }

const reajustado = Object.fromEntries(
  Object.entries(precos).map(([sabor, preco]) => [sabor, preco + 1]),
)
console.log(reajustado)

const baratos = Object.fromEntries(Object.entries(precos).filter(([, preco]) => preco < 9))
console.log(baratos)
```

O resultado:

```text saída
{ uva: 9, coco: 10, menta: 8 }
{ uva: 8, menta: 7 }
```

O `[sabor, preco]` nos parênteses abre cada par. A vírgula solta em `[, preco]` diz "a chave não me interessa".

## Outros pares que fromEntries entende

```js outros.js
const busca = new URLSearchParams('sabor=uva&bolas=2')
console.log(Object.fromEntries(busca))

const lista = [{ id: 7, nome: 'Léo' }, { id: 9, nome: 'Ana' }]
const porId = Object.fromEntries(lista.map((c) => [c.id, c]))
console.log(porId[9].nome)
```

O resultado:

```text saída
{ sabor: 'uva', bolas: '2' }
Ana
```

O segundo é um truque valioso: transformar uma lista em um objeto **indexado**. Achar o cliente 9 deixa de exigir uma busca.

| Quero | Uso |
| --- | --- |
| Só os nomes | `Object.keys(o)` |
| Só os valores | `Object.values(o)` |
| Os dois | `Object.entries(o)` |
| Saber se está vazio | `Object.keys(o).length === 0` |
| Voltar a ser objeto | `Object.fromEntries(pares)` |

> [!atencao] A ordem é quase a de escrita
>
> Chaves que parecem números inteiros, como `"2"` e `"10"`, vêm **primeiro**, em ordem crescente. Se a ordem importa de verdade, use uma lista ou um `Map`.
