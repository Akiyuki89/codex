> [!definicao]
>
> Uma ordenação é **estável** quando dois itens que **empatam** saem na mesma ordem em que entraram. Se a Ana estava antes do Rui e os dois têm a mesma nota, a Ana continua antes.

> [!analogia] A fila por altura
>
> A professora pede: "façam fila por altura". Ana e Eva têm a mesma altura, e a Ana chegou primeiro. Em uma fila **estável**, a Ana fica na frente: o empate respeita a chegada. Em uma **instável**, alguém as troca sem motivo. Ninguém está fora de ordem, e mesmo assim a Ana tem razão em reclamar.

```animacao
fila-por-altura-js
```

## O sort respeita a chegada

```js estavel.js
const pedidos = [
  { cliente: 'Ana', bolas: 2 },
  { cliente: 'Rui', bolas: 1 },
  { cliente: 'Eva', bolas: 2 },
  { cliente: 'Léo', bolas: 1 },
]

const porBolas = pedidos.toSorted((a, b) => a.bolas - b.bolas)
console.log(porBolas.map((p) => `${p.cliente} ${p.bolas}`))
```

O resultado:

```text saída
[ 'Rui 1', 'Léo 1', 'Ana 2', 'Eva 2' ]
```

Rui antes do Léo, Ana antes da Eva: como na lista original.

## Um algoritmo que não respeita

O [Selection Sort](/conceitos/selection-sort) troca itens distantes, e um deles pode pular por cima de um igual:

```js instavel.js
function selectionSort(lista, chave) {
  const l = [...lista]
  for (let i = 0; i < l.length; i++) {
    let menor = i
    for (let j = i + 1; j < l.length; j++) if (chave(l[j]) < chave(l[menor])) menor = j
    ;[l[i], l[menor]] = [l[menor], l[i]]
    console.log(l.join(' '))
  }
  return l
}

selectionSort(['2a', '2b', '1c'], (x) => Number(x[0]))
```

O resultado:

```text saída
1c 2b 2a
1c 2b 2a
1c 2b 2a
```

Na primeira troca, o `1c` foi para a frente e o `2a` foi parar **no fim**, depois do `2b`. Os números estão em ordem, e os empates, trocados.

## Para que serve

Com uma ordenação estável, dá para aplicar um critério **por cima** do outro. Comece pelo **menos** importante:

```js dois.js
const sabores = [
  { nome: 'uva', preco: 9 },
  { nome: 'coco', preco: 8 },
  { nome: 'amora', preco: 9 },
  { nome: 'menta', preco: 8 },
]

const porNome = sabores.toSorted((a, b) => a.nome.localeCompare(b.nome))
const porPreco = porNome.toSorted((a, b) => a.preco - b.preco)

console.log(porPreco.map((s) => `${s.preco} ${s.nome}`))
```

O resultado:

```text saída
[ '8 coco', '8 menta', '9 amora', '9 uva' ]
```

Ficou por preço e, dentro de cada preço, em ordem alfabética. A segunda ordenação **não desmanchou** a primeira. É o que acontece em uma planilha quando você clica em uma coluna e depois em outra.

Em uma passada só, o mesmo resultado sai com `a.preco - b.preco || a.nome.localeCompare(b.nome)`.

| Algoritmo | Estável? |
| --- | --- |
| [Bubble](/conceitos/bubble-sort), [Insertion](/conceitos/insertion-sort), [Merge](/conceitos/merge-sort) | Sim |
| Counting, Radix | Sim, quando bem escritos |
| [Selection](/conceitos/selection-sort), [Shell](/conceitos/shell-sort), [Quick](/conceitos/quick-sort), [Heap](/conceitos/heap-sort) | Não, nas versões comuns |
| `sort` e `toSorted` do JavaScript | Sim, exigido pelo padrão desde 2019 |

> [!nao] Tornar qualquer uma estável
>
> Guarde a posição original junto do item e use-a como último desempate. Ninguém mais empata, e a ordem de chegada fica garantida.

> [!atencao] Instável não quer dizer errado
>
> Para uma lista de números, dois `7` são idênticos: trocá-los não muda nada. A estabilidade só importa quando os itens têm **algo a mais** do que o valor comparado.
