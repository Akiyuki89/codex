## Definição

> [!definicao]
>
> O **Insertion Sort** é um algoritmo de ordenação simples que constrói a lista ordenada um elemento de cada vez. Ele mantém uma parte da lista ordenada e uma parte não ordenada, seleciona um elemento da parte não ordenada e o insere na posição correta dentro da parte ordenada. Esse processo é repetido até que toda a lista esteja ordenada.

```fluxo
Pegar o próximo valor da parte não ordenada
Mover os maiores que ele para a direita
Inserir o valor no espaço que abriu
Repetir até o fim da lista
```

No início, a parte já ordenada contém apenas o primeiro elemento da lista, e o restante é considerado não ordenado.

O Insertion Sort é eficiente para listas pequenas, especialmente quando a lista já está parcialmente ordenada: quanto menos valores fora do lugar, menos deslocamentos ele faz. Com a lista já ordenada, o custo é O(n). No caso médio e no pior caso, a complexidade de tempo é [O(n²)](/conceitos/complexidade-big-o), onde “n” é o número de elementos na lista.

> [!sim] Quando é útil
>
> - Em listas pequenas ou quase ordenadas.
> - Quando a simplicidade e a estabilidade da ordenação são mais importantes do que o desempenho. Um algoritmo **estável** mantém a ordem original dos elementos iguais.

> [!nao] Quando evitar
>
> - Em listas grandes e fora de ordem, por causa do custo O(n²).

## Código de exemplo

Esta implementação ordena um array de números em ordem crescente:

```js insertion-sort.js
function insertionSort(arr) {
  const n = arr.length;

  for (let i = 1; i < n; i++) {
    const key = arr[i];
    let j = i - 1;

    // Move os elementos maiores que key para a direita
    while (j >= 0 && arr[j] > key) {
      arr[j + 1] = arr[j];
      j--;
    }

    // Insere key na posição correta
    arr[j + 1] = key;
  }
}

// Exemplo de uso:
const array = [12, 11, 13, 5, 6];
console.log("Array não ordenado:", array);

insertionSort(array);
console.log("Array ordenado:", array);
```

Resultado:

```text
Array não ordenado: [12, 11, 13, 5, 6]
Array ordenado: [5, 6, 11, 12, 13]
```

Nesta implementação:

1. Usamos um loop **`for`** que começa no segundo elemento (índice 1) e vai até o último elemento do array.
2. Para cada elemento no índice **`i`**, salvamos o valor em **`key`**.
3. Em seguida, usamos um loop **`while`** para mover os elementos maiores que `key` uma posição para a direita.
4. Finalmente, inserimos `key` na posição correta: logo depois do primeiro elemento, da direita para a esquerda, que não é maior que ele. Se todos forem maiores, `key` vai para o começo da lista.

## Representação visual

Acompanhe a lista `[5, 1, 4, 2, 3]`. A barra levantada é o valor guardado em `key`, à espera de um lugar.

```demonstracao
insertion-sort
```
