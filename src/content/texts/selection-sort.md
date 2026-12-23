## Definição

> [!definicao]
>
> O **Selection Sort** é um algoritmo de ordenação simples que divide a lista em duas partes: a parte já ordenada e a parte não ordenada. Ele encontra o menor elemento da parte não ordenada e o move para o final da parte já ordenada. Esse processo é repetido até que toda a lista esteja ordenada.

```fluxo
Procurar o menor valor na parte não ordenada
Trocá-lo com o primeiro valor dessa parte
A parte ordenada cresce uma posição
Repetir até o fim da lista
```

No início, a parte já ordenada está vazia, e toda a lista é considerada não ordenada.

O Selection Sort é um algoritmo **in-place**, o que significa que a ordenação é realizada diretamente no array de entrada, economizando espaço de memória. No entanto, seu desempenho é relativamente lento, com uma complexidade de tempo de [O(n²)](/conceitos/complexidade-big-o), mesmo quando a lista já está ordenada: ele sempre procura o menor valor até o fim.

> [!sim] Quando é útil
>
> - Para fins educacionais, porque é fácil de entender e implementar.
> - Em situações em que a eficiência não é a principal preocupação.

> [!nao] Quando evitar
>
> - Em grandes conjuntos de dados. Nesses casos, algoritmos como o [Quick Sort](/conceitos/quick-sort) e o [Merge Sort](/conceitos/merge-sort) são mais eficientes.

## Código de exemplo

Esta implementação ordena um array de números em ordem crescente:

```js selection-sort.js
function selectionSort(arr) {
  const n = arr.length;

  for (let i = 0; i < n - 1; i++) {
    let minIndex = i;

    // Encontra o índice do menor elemento na parte não ordenada
    for (let j = i + 1; j < n; j++) {
      if (arr[j] < arr[minIndex]) {
        minIndex = j;
      }
    }

    // Troca o elemento mínimo com o elemento na posição i
    if (minIndex !== i) {
      const temp = arr[i];
      arr[i] = arr[minIndex];
      arr[minIndex] = temp;
    }
  }
}

// Exemplo de uso:
const array = [64, 25, 12, 22, 11];
console.log("Array não ordenado:", array);

selectionSort(array);
console.log("Array ordenado:", array);
```

Resultado:

```text
Array não ordenado: [64, 25, 12, 22, 11]
Array ordenado: [11, 12, 22, 25, 64]
```

Nesta implementação:

1. Usamos um loop **`for`** para percorrer o array, onde **`i`** representa a posição que vai receber o próximo elemento da parte já ordenada.
2. Dentro desse loop, usamos outro loop **`for`** para encontrar o índice do menor elemento na parte não ordenada, a partir da posição `i`.
3. Quando encontramos o índice do menor elemento (**`minIndex`**), trocamos o elemento da posição `i` com ele. Se o menor já estiver na posição `i`, não há troca.
4. O processo de encontrar o elemento mínimo e trocar é repetido até que toda a lista esteja ordenada.

## Representação visual

Acompanhe a lista `[5, 1, 4, 2, 3]`. O roxo cheio marca o menor valor encontrado até o momento.

```demonstracao
selection-sort
```
