## Definição

> [!definicao]
>
> O **Bubble Sort** é um algoritmo de ordenação simples e elementar. Ele percorre repetidamente a lista, compara pares de elementos adjacentes e, se eles estiverem na ordem errada (de acordo com o critério de ordenação, por exemplo, ordem crescente), troca-os. Esse processo é repetido até que nenhum elemento precise ser trocado, o que indica que a lista está ordenada.

> [!analogia] De onde vem o nome?
>
> “Bubble” é bolha, em inglês. O nome vem da ideia de que os elementos “flutuam” para suas posições corretas, como bolhas na água: a cada volta, o maior valor que ainda está fora do lugar sobe até o topo, que é o fim da lista.

---

O Bubble Sort é um dos algoritmos de ordenação mais simples de entender e implementar, mas tem uma eficiência relativamente baixa em termos de tempo de execução, especialmente para listas grandes. Sua complexidade é [O(n²)](/conceitos/complexidade-big-o) no caso médio e no pior caso.

> [!sim] Quando é útil
>
> - Para fins educacionais.
> - Em situações em que a simplicidade é mais importante do que a eficiência.

> [!nao] Quando evitar
>
> - Em grandes conjuntos de dados, nos quais o custo O(n²) o torna impraticável.

## Código de exemplo

```js bubble-sort.js
function bubbleSort(arr) {
  const n = arr.length;
  let swapped;

  do {
    swapped = false;

    for (let i = 0; i < n - 1; i++) {
      if (arr[i] > arr[i + 1]) {
        // Troca os elementos se estiverem fora de ordem
        const temp = arr[i];
        arr[i] = arr[i + 1];
        arr[i + 1] = temp;
        swapped = true;
      }
    }
  } while (swapped);

  return arr;
}

// Exemplo de uso:
const array = [64, 34, 25, 12, 22, 11, 90];
console.log("Array não ordenado:", array);

bubbleSort(array);
console.log("Array ordenado:", array);
```

Resultado:

```text
Array não ordenado: [64, 34, 25, 12, 22, 11, 90]
Array ordenado: [11, 12, 22, 25, 34, 64, 90]
```

Neste código:

1. **`bubbleSort`** é a função que implementa o Bubble Sort.
2. A variável **`n`** armazena o comprimento do array para evitar repetidos acessos a `arr.length`.
3. O loop **`do-while`** continua até que nenhum swap (troca) seja realizado em uma passagem completa pelos elementos da lista.
4. Dentro dele, percorremos o array com um loop **`for`**, comparando pares de elementos adjacentes.
5. Se um par de elementos estiver fora de ordem (o elemento atual é maior que o próximo), trocamos os elementos.
6. A variável **`swapped`** indica se alguma troca foi feita durante a passagem. Se nenhuma troca ocorrer, o loop `do-while` é encerrado, porque o array está ordenado.
7. O array é retornado no final. É o mesmo array recebido, agora ordenado, e não uma cópia.

> [!sim] Para que serve a variável `swapped`?
>
> Ela é uma flag (ou sinalizador) que acompanha se ocorreu uma troca (swap) de elementos durante a passagem atual. Sua função é determinar se é necessário continuar: o Bubble Sort só pode parar quando não há mais trocas a serem feitas, o que indica que o array já está ordenado.

## Representação visual

Acompanhe a lista `[5, 1, 4, 2, 3]`. Quanto maior o número, mais alta a barra.

```demonstracao
bubble-sort
```
