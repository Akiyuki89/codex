## Definição

> [!definicao]
>
> O **Quick Sort** é um algoritmo de ordenação eficiente e amplamente utilizado que segue a abordagem de **divisão e conquista**. Ele escolhe um elemento da lista como referência, chamado de **pivot** (pivô), e separa os outros em duas sublistas: os menores e os maiores que ele. Em seguida, ordena essas sublistas recursivamente, usando o mesmo processo.

```fluxo
Escolher o pivot
Separar menores à esquerda e maiores à direita
Repetir em cada sublista
Juntar menores, pivot e maiores
```

O **particionamento**, que é a separação em elementos menores e maiores, é fundamental para o Quick Sort. Existem várias estratégias para selecionar o pivot. Entre as mais comuns estão um elemento aleatório e a mediana de três valores. O exemplo desta página usa o elemento do meio.

Um bom pivot divide a lista em partes de tamanhos parecidos. Se ele for sempre o menor ou o maior valor, uma das partes fica vazia, e o desempenho cai.

O Quick Sort é um dos algoritmos de ordenação mais rápidos em média, com [complexidade de tempo](/conceitos/complexidade-big-o) O(n log n) no caso médio. No pior caso, ela chega a O(n²).

> [!sim] Quando é útil
>
> - Para ordenar grandes conjuntos de dados, quando a velocidade média é o mais importante.

> [!nao] Quais cuidados tomar
>
> - Usar o primeiro ou o último elemento como pivot leva ao pior caso quando a lista já está ordenada.
> - A versão clássica, que troca elementos dentro do próprio array, não é estável: a ordem relativa de elementos iguais pode ser alterada.

## Código de exemplo

```js quick-sort.js
function quickSort(arr) {
  if (arr.length <= 1) {
    return arr;
  }

  const pivot = arr[Math.floor(arr.length / 2)];
  const left = [];
  const equal = [];
  const right = [];

  for (let i = 0; i < arr.length; i++) {
    if (arr[i] < pivot) {
      left.push(arr[i]);
    } else if (arr[i] > pivot) {
      right.push(arr[i]);
    } else {
      equal.push(arr[i]);
    }
  }

  return [...quickSort(left), ...equal, ...quickSort(right)];
}

// Exemplo de uso:
const array = [12, 11, 13, 5, 6, 7];
console.log("Array não ordenado:", array);

const sortedArray = quickSort(array);
console.log("Array ordenado:", sortedArray);
```

Resultado:

```text
Array não ordenado: [12, 11, 13, 5, 6, 7]
Array ordenado: [5, 6, 7, 11, 12, 13]
```

Nesta implementação:

1. A função **`quickSort`** é recursiva e recebe um array como entrada. Se ele tiver 1 elemento ou menos, já está ordenado e é retornado imediatamente.
2. Caso contrário, o elemento do meio é escolhido como **`pivot`**. Ele é usado para separar o array em três listas: os menores que o pivot (**`left`**), os iguais a ele (**`equal`**) e os maiores (**`right`**).
3. As sublistas `left` e `right` são, então, ordenadas recursivamente com a própria `quickSort`.
4. Finalmente, as sublistas ordenadas são combinadas com o pivot, que está em `equal`, para formar a lista final.

> [!atencao] Para que serve a lista `equal`?
>
> Ela guarda o pivot e os valores repetidos iguais a ele. Sem ela, `[5, 3, 5, 1, 3]` voltaria como `[1, 3, 5]`: as repetições sumiriam da lista.

Esta versão cria novos arrays em vez de alterar o original. Isso facilita a leitura, mas usa mais memória do que a versão clássica, que ordena no próprio array.

## Representação visual

Acompanhe a lista `[5, 1, 4, 2, 3]`. Cada linha é um nível da recursão: os valores descem para o lado dos menores ou dos maiores, e o pivot já fica no lugar certo.

```demonstracao
quick-sort
```
