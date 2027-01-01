> [!definicao]
>
> **Dividir e conquistar** é resolver um problema grande em três passos: **dividir** em partes menores do mesmo tipo, **conquistar** cada parte, em geral por recursão, e **combinar** as respostas.

> [!analogia] Contar o público do show
>
> Um funcionário sozinho levaria horas para contar mil pessoas. Ele chama dois ajudantes e dá **metade** para cada um. Cada ajudante chama outros dois. Quando a parte é de dez pessoas, conta-se no olho. Depois os números **sobem**, e cada um só precisa fazer **uma soma**.

```animacao
contar-o-publico-js
```

## Os três passos em código

O maior preço de uma lista, só para ver a forma:

```js maior.js
function maior(l, a = 0, b = l.length - 1, nivel = 0) {
  const trecho = `${'  '.repeat(nivel)}[${l.slice(a, b + 1)}]`
  if (a === b) return l[a]
  const meio = Math.floor((a + b) / 2)
  const esq = maior(l, a, meio, nivel + 1)
  const dir = maior(l, meio + 1, b, nivel + 1)
  console.log(`${trecho} → ${esq} ou ${dir}`)
  return Math.max(esq, dir)
}

console.log(maior([8, 12, 5, 9]))
```

O resultado:

```text saída
  [8,12] → 8 ou 12
  [5,9] → 5 ou 9
[8,12,5,9] → 12 ou 9
12
```

Aqui não houve ganho: comparar em um laço também é O(n). A divisão compensa quando **economiza trabalho** ou quando as partes podem rodar ao mesmo tempo.

## Quando economiza: a potência

`2³⁰` com um laço são 30 multiplicações. Mas `2³⁰` é `2¹⁵ × 2¹⁵`, e só é preciso calcular `2¹⁵` **uma** vez:

```js potencia.js
let contas = 0
function potencia(base, n) {
  if (n === 0) return 1
  const metade = potencia(base, Math.floor(n / 2))
  contas++
  const quadrado = metade * metade
  if (n % 2 === 0) return quadrado
  contas++
  return quadrado * base
}

console.log(potencia(2, 30), 'com', contas, 'multiplicações')
contas = 0
potencia(1.0001, 1_000_000)
console.log('expoente um milhão:', contas, 'multiplicações')
```

O resultado:

```text saída
1073741824 com 9 multiplicações
expoente um milhão: 27 multiplicações
```

De um milhão para menos de trinta. Cortar ao meio a cada passo dá O(log n).

## Quanto custa

Desenhe os andares e some o trabalho de cada um:

```text
Merge Sort com 8 itens
andar 0:  [        8        ]     8 passos para juntar
andar 1:  [   4   ][   4   ]      4 + 4 = 8
andar 2:  [ 2 ][ 2 ][ 2 ][ 2 ]    2+2+2+2 = 8
                                  3 andares × 8 = 24, ou n × log n
```

| Algoritmo | Divide em | Combina com | Total |
| --- | --- | --- | --- |
| [Busca binária](/conceitos/busca-binaria) | 2, e usa **1** | Nada | O(log n) |
| [Merge Sort](/conceitos/merge-sort) | 2 | O(n) | O(n log n) |
| [Quick Sort](/conceitos/quick-sort) | 2, pelo pivô | Nada | O(n log n) em média |
| Maior da lista | 2 | O(1) | O(n) |

## Parecido, e diferente

| | Dividir e conquistar | [Programação dinâmica](/conceitos/programacao-dinamica) |
| --- | --- | --- |
| Os pedaços | Independentes | Se **repetem** |
| Guarda resultados | Não precisa | É a ideia central |
| Exemplo | Merge Sort | Troco, mochila |

> [!nao] Trabalho em paralelo
>
> Como as partes não dependem umas das outras, cada uma pode ir para um Web Worker, um processo ou uma máquina. É a ideia dos sistemas que processam dados enormes: dividir, calcular em mil computadores, juntar.

> [!atencao] Dividir custa
>
> Criar pedaços com `slice` copia dados. E, para partes muito pequenas, a chamada de função custa mais que o trabalho. Por isso os bons algoritmos de ordenação **param de dividir** em algumas dezenas de itens e terminam com o Insertion Sort.
