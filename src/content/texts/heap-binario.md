> [!definicao]
>
> Um **heap binário** é uma pirâmide de itens com uma regra: cada um é **menor ou igual** aos dois que estão logo abaixo. Por isso o menor está no **topo**. Ele se chama **min-heap**. Com a regra invertida, é um **max-heap**, com o maior no topo.

> [!analogia] A pirâmide de caixas de ovos
>
> Na entrega, as caixas formam uma pirâmide, e a regra da Bia é: a data de validade de cada caixa vence **antes** das duas que ela pisa. Ninguém sabe a ordem completa. Não importa se a caixa da esquerda vence antes da direita. Mas a do **topo** é, com certeza, a próxima que vence, e é a única que se pega.

```animacao
piramide-de-caixas-js
```

## Uma pirâmide em uma lista

Numere as caixas de cima para baixo, da esquerda para a direita:

```text
            2 (0)
          /       \
       5 (1)      3 (2)
      /     \     /
   9 (3)  6 (4)  8 (5)

posição:  0  1  2  3  4  5
lista:    2  5  3  9  6  8
```

Não é preciso guardar quem está embaixo de quem. Uma conta responde:

```js contas.js
const heap = [2, 5, 3, 9, 6, 8]

const filhos = (i) => [2 * i + 1, 2 * i + 2].filter((f) => f < heap.length)
const pai = (i) => Math.floor((i - 1) / 2)

for (const i of heap.keys()) {
  const f = filhos(i).map((j) => heap[j])
  console.log(`${heap[i]} na posição ${i}: pisa em`, f.length ? f.join(' e ') : 'nada', i ? `| embaixo de ${heap[pai(i)]}` : '| topo')
}
```

O resultado:

```text saída
2 na posição 0: pisa em 5 e 3 | topo
5 na posição 1: pisa em 9 e 6 | embaixo de 2
3 na posição 2: pisa em 8 | embaixo de 2
9 na posição 3: pisa em nada | embaixo de 5
6 na posição 4: pisa em nada | embaixo de 5
8 na posição 5: pisa em nada | embaixo de 3
```

Funciona porque a pirâmide é preenchida **sem buracos**: um andar só começa quando o de cima está completo.

## Conferir a regra

```js conferir.js
const ehHeap = (l) => l.every((x, i) => i === 0 || l[Math.floor((i - 1) / 2)] <= x)

console.log(ehHeap([2, 5, 3, 9, 6, 8]))
console.log(ehHeap([1, 2, 3, 4, 5]))
console.log(ehHeap([2, 5, 3, 4, 6, 8]))
```

O resultado:

```text saída
true
true
false
```

Compara-se cada um só com quem está **em cima** dele. A segunda mostra que uma lista em ordem já é um heap. A terceira falha: o 4 está embaixo do 5.

## O que o heap sabe, e o que não sabe

| Pergunta | Custo |
| --- | --- |
| Qual é o menor? | O(1): posição zero |
| Inserir um item | O(log n) |
| Tirar o menor | O(log n) |
| Montar a partir de uma lista | O(n) |
| Qual é o maior? | O(n): está em algum lugar lá embaixo |
| O 6 está aí? | O(n) |
| Me dê em ordem | O(n log n): tire um por um |

Por que `log n`: a pirâmide dobra de largura a cada andar. Com 1.000 itens, são 10 andares; com um milhão, 20. Inserir e tirar percorrem **um caminho** de cima a baixo, e não a pirâmide toda. O passo a passo está em [inserir e remover do heap](/conceitos/inserir-e-remover-do-heap).

| | Heap | [Árvore de busca](/conceitos/arvores-binarias-de-busca) |
| --- | --- | --- |
| Regra | Pai menor que os filhos | Esquerda menor, direita maior |
| Acha o menor | O(1) | O(log n) |
| Acha qualquer um | O(n) | O(log n) |
| Guarda em | Uma lista, sem setas | Nós ligados por setas |

> [!atencao] Heap tem dois sentidos
>
> A memória em que o JavaScript guarda os objetos também se chama **heap**. É só coincidência de nome: uma coisa não usa a outra. Pelo assunto em volta se sabe de qual se fala.
