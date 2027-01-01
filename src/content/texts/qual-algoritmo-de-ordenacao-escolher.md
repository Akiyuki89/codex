> [!definicao]
>
> Não existe "o melhor algoritmo de ordenação". Existe o melhor para **aquela** lista: o tamanho, se já está quase em ordem, quanta memória há, se os empates importam.

> [!analogia] Arrumar a estante
>
> Com cinco livros, você pega um por um e encaixa no lugar: **Insertion**. Com uma biblioteca inteira, divide entre amigos, cada um arruma uma parte, e depois vocês juntam: **Merge**. Se são revistas numeradas de 1 a 50, faz cinquenta pilhas: **Counting**. E, se há uma bibliotecária profissional na porta, você **pede a ela**: é o `sort`.

```animacao
arrumar-a-estante-js
```

## Lado a lado

| Algoritmo | Melhor | Médio | Pior | Memória | Estável |
| --- | --- | --- | --- | --- | --- |
| [Bubble](/conceitos/bubble-sort) | O(n) | O(n²) | O(n²) | O(1) | Sim |
| [Selection](/conceitos/selection-sort) | O(n²) | O(n²) | O(n²) | O(1) | Não |
| [Insertion](/conceitos/insertion-sort) | O(n) | O(n²) | O(n²) | O(1) | Sim |
| [Merge](/conceitos/merge-sort) | O(n log n) | O(n log n) | O(n log n) | O(n) | Sim |
| [Quick](/conceitos/quick-sort) | O(n log n) | O(n log n) | O(n²) | O(log n) | Não |
| [Heap](/conceitos/heap-sort) | O(n log n) | O(n log n) | O(n log n) | O(1) | Não |
| [Counting](/conceitos/counting-sort-e-radix-sort) | O(n + k) | O(n + k) | O(n + k) | O(n + k) | Sim |
| [Radix](/conceitos/counting-sort-e-radix-sort) | O(d × n) | O(d × n) | O(d × n) | O(n) | Sim |

O [Shell Sort](/conceitos/shell-sort) fica fora da tabela porque o custo dele depende da sequência de saltos escolhida. Na prática, fica entre os de O(n²) e os de O(n log n).

## Contar as comparações

```js contar.js
const contar = (ordenar, lista) => {
  let n = 0
  ordenar([...lista], (a, b) => (n++, a - b))
  return n
}

function insertion(l, comparar) {
  for (let i = 1; i < l.length; i++) {
    const x = l[i]
    let j = i - 1
    while (j >= 0 && comparar(l[j], x) > 0) l[j + 1] = l[j--]
    l[j + 1] = x
  }
}
const nativo = (l, comparar) => l.sort(comparar)

const n = 1000
const emOrdem = Array.from({ length: n }, (_, i) => i)
const aoContrario = emOrdem.toReversed()
const misturada = emOrdem.map((i) => (i * 7919) % n)

for (const [nome, lista] of Object.entries({ emOrdem, aoContrario, misturada })) {
  console.log(nome.padEnd(12), 'insertion:', contar(insertion, lista), '| sort:', contar(nativo, lista))
}
```

O resultado:

```text saída
emOrdem      insertion: 999 | sort: 999
aoContrario  insertion: 499500 | sort: 999
misturada    insertion: 251100 | sort: 8525
```

Com a lista já em ordem, os dois fazem 999 comparações: uma para cada vizinho. Ao contrário, o Insertion Sort compara **todos com todos**, e o `sort` percebe que era só virar.

## O que há dentro do sort

O padrão da linguagem não escolhe o algoritmo: só exige que seja estável. O V8, do Chrome e do Node.js, usa o **TimSort**. Ele procura trechos que **já estão em ordem**, completa os curtos com Insertion Sort e junta tudo como no Merge Sort. Foi criado em 2002, por Tim Peters, para o Python, pensando em dados de verdade, que raramente estão embaralhados por completo.

```ramos
Qual eu uso?
Em um programa de verdade -> sort ou toSorted
Inteiros em faixa curta, aos milhões -> Counting Sort
Só os k primeiros -> heap ou Quickselect
Itens chegando um a um em lista curta -> encaixe no lugar, como o Insertion
Não cabe na memória -> ordene pedaços e junte, como o Merge
Em uma entrevista -> saiba explicar Merge e Quick
```

> [!atencao] Ordenar para achar o menor
>
> `lista.toSorted((a, b) => a - b)[0]` faz O(n log n) para responder algo que se resolve em uma passada. Use `Math.min(...lista)`, ou um `reduce` se a lista tiver centenas de milhares de itens, porque o spread passa cada um como argumento e isso tem limite.
