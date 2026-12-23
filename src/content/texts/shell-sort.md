## Definição

> [!definicao]
>
> O **Shell Sort**, também conhecido como ordenação por incrementos, é uma melhoria do [Insertion Sort](/conceitos/insertion-sort). A ideia principal é comparar primeiro elementos distantes, para reduzir a quantidade de deslocamentos necessários até que cada um chegue à sua posição correta.

O Insertion Sort move os elementos uma casa por vez. O Shell Sort divide a lista em vários grupos menores e ordena cada grupo com o Insertion Sort, o que permite saltos maiores. A chave para o desempenho está na escolha dos **incrementos**, que são os espaços entre os elementos comparados.

Ele funciona da seguinte maneira:

1. Escolhe-se uma sequência de incrementos (por exemplo, a sequência de Ciura ou a sequência de Knuth).
2. Divide-se a lista em grupos, onde cada grupo consiste nos elementos que estão separados pelo incremento atual.
3. Aplica-se o Insertion Sort para ordenar os elementos dentro de cada grupo.
4. Reduz-se o incremento e repetem-se os passos anteriores.
5. O último passo usa o incremento 1, que é efetivamente um Insertion Sort tradicional, mas com a lista já quase ordenada.

A [complexidade de tempo](/conceitos/complexidade-big-o) depende da sequência escolhida. Com a de Knuth, usada no exemplo, o pior caso é `O(n^1.5)`, e medições sugerem um crescimento médio próximo de `n^1.25`. Em listas grandes, isso o torna mais rápido do que o Insertion Sort, mas não tão rápido quanto algoritmos mais avançados, como o [Quick Sort](/conceitos/quick-sort) ou o [Merge Sort](/conceitos/merge-sort).

> [!sim] Quando é útil
>
> - Quando se deseja um compromisso entre simplicidade e desempenho.
> - Em conjuntos de dados de tamanho moderado.

> [!nao] Quando evitar
>
> - Em conjuntos de dados muito grandes.
> - Quando a ordem original dos elementos iguais precisa ser mantida: ele não é estável.

## Código de exemplo

```js shell-sort.js
function shellSort(arr) {
  const n = arr.length;
  let interval = 1;

  // Define o maior incremento da sequência de Knuth: 1, 4, 13, 40...
  while (interval < n / 3) {
    interval = interval * 3 + 1;
  }

  while (interval > 0) {
    for (let i = interval; i < n; i++) {
      const key = arr[i];
      let j = i;

      while (j >= interval && arr[j - interval] > key) {
        arr[j] = arr[j - interval];
        j -= interval;
      }

      arr[j] = key;
    }

    interval = (interval - 1) / 3;
  }
}

// Exemplo de uso:
const array = [12, 11, 13, 5, 6];
console.log("Array não ordenado:", array);

shellSort(array);
console.log("Array ordenado:", array);
```

Resultado:

```text
Array não ordenado: [12, 11, 13, 5, 6]
Array ordenado: [5, 6, 11, 12, 13]
```

Nesta implementação:

1. Começamos definindo o valor inicial do incremento (**`interval`**) como 1.
2. O primeiro loop **`while`** aumenta esse valor seguindo a sequência de Knuth (1, 4, 13, 40...), até encontrar o maior incremento adequado ao tamanho do array.
3. O segundo loop **`while`** percorre os incrementos, do maior para o menor, enquanto `interval` for maior que zero.
4. Dentro dele, um loop **`for`** percorre os elementos do array. Para cada elemento, aplicamos uma inserção modificada (baseada no Insertion Sort), que o compara apenas com os elementos separados pelo incremento.
5. Ao fim de cada passagem, reduzimos `interval` para o valor anterior da sequência. Depois do incremento 1, ele chega a 0 e o loop termina, com o array ordenado.

## Representação visual

Acompanhe a lista `[7, 3, 6, 4, 1, 2, 5]`, primeiro com incremento 4 e depois com incremento 1. Nela, são 8 deslocamentos, contra 14 do Insertion Sort.

```demonstracao
shell-sort
```
