> [!definicao]
>
> O **Quickselect** encontra o item que estaria na posição **k** se a lista fosse ordenada, **sem ordená-la**. Ele separa os itens em "menores" e "maiores" que um escolhido, o **pivô**, e descarta o lado em que a resposta não pode estar.

> [!analogia] O terceiro mais baixo da turma
>
> A professora quer o **terceiro** mais baixo. Não precisa pôr todos em fila. Ela escolhe o Léo e diz: "quem é mais baixo que o Léo, para a esquerda; mais alto, para a direita". Foram **cinco** para a esquerda. Então o terceiro está entre eles, e a turma da direita **pode ir para o recreio**. Ela repete com os cinco.

```animacao
terceiro-mais-baixo-js
```

## O código

```js quickselect.js
function quickselect(lista, k) {
  let itens = [...lista]
  while (true) {
    const pivo = itens[Math.floor(itens.length / 2)]
    const menores = itens.filter((x) => x < pivo)
    const iguais = itens.filter((x) => x === pivo)
    const maiores = itens.filter((x) => x > pivo)
    console.log(`k=${k} pivô ${pivo}:`, menores, iguais, maiores)

    if (k < menores.length) itens = menores
    else if (k < menores.length + iguais.length) return pivo
    else {
      k -= menores.length + iguais.length
      itens = maiores
    }
  }
}

const alturas = [150, 132, 160, 147, 155, 138, 141]
console.log('terceiro menor:', quickselect(alturas, 2))
```

O resultado:

```text saída
k=2 pivô 147: [ 132, 138, 141 ] [ 147 ] [ 150, 160, 155 ]
k=2 pivô 138: [ 132 ] [ 138 ] [ 141 ]
k=0 pivô 141: [] [ 141 ] []
terceiro menor: 141
```

`k` conta a partir do zero, e por isso o **terceiro** é `k = 2`.

Acompanhe. O primeiro pivô, 147, deixou três itens de cada lado. A resposta está entre os menores, e os maiores nunca mais foram olhados.

No segundo passo, ela estava do lado **direito**. Dois itens ficaram para trás, o 132 e o 138, e por isso `k` desceu de 2 para 0: "o terceiro de todos" virou "o primeiro dos que sobraram".

## Por que é mais barato

O Quick Sort continua com os **dois** lados. O Quickselect, com **um**:

```text
Quick Sort:   n  +  n  +  n  + ...   (log n andares)  =  n log n
Quickselect:  n  + n/2 + n/4 + ...                    =  menos de 2n
```

Somar metades não passa do dobro do primeiro. Em média, O(n).

## A mediana

A **mediana** é o valor do meio. Ela conta melhor do que a média quando há um valor muito fora:

```js mediana.js
function kesimo(lista, k) {
  const pivo = lista[Math.floor(Math.random() * lista.length)]
  const menores = lista.filter((x) => x < pivo)
  const iguais = lista.filter((x) => x === pivo).length
  if (k < menores.length) return kesimo(menores, k)
  if (k < menores.length + iguais) return pivo
  return kesimo(lista.filter((x) => x > pivo), k - menores.length - iguais)
}

const esperas = [3, 4, 5, 4, 90]
const media = esperas.reduce((a, b) => a + b) / esperas.length
console.log('média:', media, '| mediana:', kesimo(esperas, Math.floor(esperas.length / 2)))
```

O resultado:

```text saída
média: 21.2 | mediana: 4
```

Um cliente esperou 90 minutos, e a média diz que "em geral" se espera 21. A mediana diz a verdade: 4.

| Quero | Use |
| --- | --- |
| A lista toda em ordem | `sort` |
| Um item só, ou a mediana, em lista grande | Quickselect |
| Os k maiores de algo que não para de chegar | Um [heap](/conceitos/heap-binario) |
| Em lista pequena | `toSorted` e pegue a posição |

> [!atencao] O pivô azarado
>
> Se o pivô for sempre o menor de todos, cada volta descarta **um** item, e o custo vira O(n²). Pegar o primeiro item de uma lista já ordenada causa isso. Sorteie o pivô, como no segundo exemplo.
