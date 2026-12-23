## Definição

> [!definicao]
>
> O **Merge Sort** é um algoritmo de ordenação que segue a abordagem de **divisão e conquista**. Ele divide repetidamente a lista em sublistas menores, até que cada uma contenha apenas um elemento, e depois combina essas sublistas, já em ordem, até formar uma lista final totalmente ordenada.

A divisão e conquista consiste em dividir um problema maior em problemas menores, resolvê-los e combinar suas soluções:

```fluxo
Dividir a lista ao meio
Repetir até cada sublista ter um elemento
Combinar as sublistas em ordem
Voltar a ter uma lista só, ordenada
```

Uma lista de um elemento já é considerada ordenada. É por isso que a divisão pode parar ali.

O Merge Sort é conhecido por sua eficiência e estabilidade: ele mantém a ordem relativa dos elementos iguais e funciona bem em conjuntos de dados de diferentes tamanhos. Sua complexidade de tempo é [O(n log n)](/conceitos/complexidade-big-o) em todos os casos, mas ele requer espaço adicional para armazenar as sublistas temporárias durante a mesclagem.

> [!sim] Quando é útil
>
> - Para ordenar grandes conjuntos de dados.
> - Quando a estabilidade e o desempenho são mais importantes do que o uso de memória.

> [!nao] Quando evitar
>
> - Quando há pouca memória disponível, por causa das sublistas temporárias.

## Código de exemplo

```js merge-sort.js
function mergeSort(arr) {
  if (arr.length <= 1) {
    return arr;
  }

  const middle = Math.floor(arr.length / 2);
  const left = arr.slice(0, middle);
  const right = arr.slice(middle);

  return merge(mergeSort(left), mergeSort(right));
}

function merge(left, right) {
  const result = [];
  let leftIndex = 0;
  let rightIndex = 0;

  while (leftIndex < left.length && rightIndex < right.length) {
    // Em caso de empate, o da esquerda vem primeiro
    if (left[leftIndex] <= right[rightIndex]) {
      result.push(left[leftIndex]);
      leftIndex++;
    } else {
      result.push(right[rightIndex]);
      rightIndex++;
    }
  }

  return result.concat(left.slice(leftIndex)).concat(right.slice(rightIndex));
}

// Exemplo de uso:
const array = [12, 11, 13, 5, 6, 7];
console.log("Array não ordenado:", array);

const sortedArray = mergeSort(array);
console.log("Array ordenado:", sortedArray);
```

Resultado:

```text
Array não ordenado: [12, 11, 13, 5, 6, 7]
Array ordenado: [5, 6, 7, 11, 12, 13]
```

Nesta implementação:

1. A função **`mergeSort`** é recursiva e recebe um array como entrada. Se ele tiver 1 elemento ou menos, já está ordenado e é retornado imediatamente. Caso contrário, é dividido em duas metades: **`left`** e **`right`**.
2. A função **`merge`** combina duas listas ordenadas (`left` e `right`) em uma única lista ordenada. Ela compara os elementos das duas, um por um, e os insere no resultado na ordem correta.
3. A recursão divide o array original até que cada sublista contenha apenas um elemento. Em seguida, essas sublistas são mescladas em sublistas maiores, mantendo a ordem correta.
4. O resultado final é um novo array, completamente ordenado, retornado por `mergeSort`. O array original não é alterado.

> [!atencao] Por que `<=` e não `<`?
>
> É o `<=` que torna o algoritmo estável. Quando os dois valores são iguais, o da esquerda, que veio antes, entra primeiro. Com `<`, os elementos iguais trocariam de ordem entre si.

## Representação visual

Acompanhe a lista `[5, 1, 4, 2, 3]`. Cada linha é um nível da recursão: os valores descem quando a lista se divide e sobem, em ordem, quando as sublistas se juntam.

```demonstracao
merge-sort
```
