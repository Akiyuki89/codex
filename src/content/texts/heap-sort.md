> [!definicao]
>
> O **Heap Sort** ordena em duas fases. Na primeira, arruma a lista em um **heap**: uma organização em que cada item é maior ou igual aos dois "filhos" dele, e por isso o **maior de todos** fica no topo. Na segunda, tira o topo, guarda-o no fim da lista, conserta o heap e repete.

> [!analogia] O torneio de pesos
>
> A Bia quer pôr os potes em ordem de peso. Monta um torneio em pirâmide: cada pote ganhou dos dois que estão embaixo dele. O do **topo** é o mais pesado. Ela o tira e o põe no **fim da prateleira**. Um pote lá de baixo sobe para a vaga, perde para quem for mais pesado e desce até o seu lugar. O novo campeão está no topo. De novo.

```animacao
torneio-de-pesos-js
```

## A pirâmide dentro da lista

Não é preciso criar uma estrutura nova. A própria lista vira pirâmide com uma conta: os filhos da posição `i` ficam em `2i + 1` e `2i + 2`.

```text
posição:  0  1  2  3  4
lista:    9  7  8  3  5

              9 (0)
            /       \
         7 (1)     8 (2)
        /    \
     3 (3)  5 (4)
```

## O código

```js heapsort.js
function afundar(lista, i, tamanho) {
  while (true) {
    const esq = 2 * i + 1
    const dir = esq + 1
    let maior = i
    if (esq < tamanho && lista[esq] > lista[maior]) maior = esq
    if (dir < tamanho && lista[dir] > lista[maior]) maior = dir
    if (maior === i) return
    ;[lista[i], lista[maior]] = [lista[maior], lista[i]]
    i = maior
  }
}

function heapSort(lista) {
  const n = lista.length
  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) afundar(lista, i, n)
  console.log('heap pronto:', lista.join(' '))

  for (let fim = n - 1; fim > 0; fim--) {
    ;[lista[0], lista[fim]] = [lista[fim], lista[0]]
    afundar(lista, 0, fim)
    console.log(lista.slice(0, fim).join(' ').padEnd(10), '|', lista.slice(fim).join(' '))
  }
  return lista
}

heapSort([5, 3, 8, 9, 7])
```

O resultado:

```text saída
heap pronto: 9 7 8 3 5
8 7 5 3    | 9
7 3 5      | 8 9
5 3        | 7 8 9
3          | 5 7 8 9
```

À esquerda da barra está o que ainda é heap. À direita, o que já está no lugar definitivo. Em cada linha, o **primeiro número** da esquerda é o maior dos que sobraram.

`afundar` é o coração: compara o item com os dois filhos, troca com o maior e desce. Para quando ele vence os dois.

## Quanto custa

| | Heap Sort | [Quick Sort](/conceitos/quick-sort) | [Merge Sort](/conceitos/merge-sort) |
| --- | --- | --- | --- |
| Caso comum | O(n log n) | O(n log n) | O(n log n) |
| Pior caso | O(n log n) | O(n²) | O(n log n) |
| Memória extra | O(1) | O(log n) | O(n) |
| Estável | Não | Não | Sim |

Cada um dos n itens desce a pirâmide, que tem cerca de log n andares. Montar o heap no começo custa só O(n), porque quase todos os itens já estão perto do chão.

## Na vida real

Sozinho, ele costuma perder para o Quick Sort: salta de uma posição a outra muito distante, e a memória do computador prefere vizinhos. Onde ele brilha:

- Como **plano B**: várias linguagens começam com uma versão do Quick Sort e mudam para Heap Sort quando percebem que o pior caso está chegando.
- Quando a memória é contada e o pior caso **não pode** acontecer.
- Quando só interessam os primeiros: pare depois de tirar dez.

> [!atencao] Com sort pronto, use o sort
>
> Em JavaScript, `lista.sort((a, b) => a - b)` é mais rápido e mais testado do que qualquer versão sua. Este algoritmo vale pelo **heap**, que você vai reencontrar nas filas de prioridade.
