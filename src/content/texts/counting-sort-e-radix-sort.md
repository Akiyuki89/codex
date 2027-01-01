> [!definicao]
>
> Ordenar **comparando** itens não fica melhor que O(n log n). Estes dois não comparam. O **Counting Sort** conta quantos itens há de cada valor. O **Radix Sort** separa os números por **algarismo**, uma casa por vez.

> [!analogia] Notas da prova e cartas do correio
>
> A professora tem duzentas provas com notas de 0 a 10. Ela não compara uma com a outra: faz **onze pilhas** e junta as pilhas em ordem. Isso é Counting Sort. No correio, as cartas são muitas e os códigos, longos. O carteiro separa pelo **último** algarismo, junta, separa pelo **penúltimo**, junta de novo. Depois do primeiro, estão todas em ordem. Isso é Radix Sort.

```animacao
pilhas-de-provas-js
```

## Counting Sort

```js counting.js
function countingSort(notas, maximo) {
  const quantos = new Array(maximo + 1).fill(0)
  for (const n of notas) quantos[n]++
  console.log('contagem:', quantos.join(' '))

  const ordenadas = []
  for (let valor = 0; valor <= maximo; valor++) {
    for (let i = 0; i < quantos[valor]; i++) ordenadas.push(valor)
  }
  return ordenadas
}

console.log('ordenado:', countingSort([3, 1, 4, 1, 5, 3, 1], 5).join(' '))
```

O resultado:

```text saída
contagem: 0 3 0 2 1 1
ordenado: 1 1 1 3 3 4 5
```

Leia a contagem pela posição: nenhum 0, **três** 1, nenhum 2, dois 3, um 4, um 5. Escrever a resposta é copiar cada valor tantas vezes quantas ele apareceu.

O custo é O(n + k), em que `k` é o tamanho da faixa. Para notas, `k` é 11. Para CPFs, seriam cem bilhões de contadores: impossível.

## Radix Sort

```js radix.js
function radixSort(numeros) {
  let lista = [...numeros]
  const maior = Math.max(...lista)

  for (let casa = 1; casa <= maior; casa *= 10) {
    const baldes = Array.from({ length: 10 }, () => [])
    for (const n of lista) baldes[Math.floor(n / casa) % 10].push(n)
    lista = baldes.flat()
    console.log(`casa ${String(casa).padStart(3)}:`, lista.join(' '))
  }
  return lista
}

radixSort([170, 45, 75, 90, 802, 24, 2, 66])
```

O resultado:

```text saída
casa   1: 170 90 802 2 24 45 75 66
casa  10: 802 2 24 45 66 170 75 90
casa 100: 2 24 45 66 75 90 170 802
```

Na primeira linha, olhe só as **unidades**: 0 0 2 2 4 5 5 6. Na segunda, só as **dezenas**. Na terceira, acabou.

Parece mágica começar pelo algarismo menos importante. Funciona porque quem entra primeiro no balde sai primeiro: os que empatam nas dezenas **mantêm a ordem** que já tinham das unidades. É a chamada [ordenação estável](/conceitos/ordenacao-estavel), e sem ela o método falha.

O custo é O(d × n), em que `d` é a quantidade de algarismos.

## Quando usar

| | Counting Sort | Radix Sort | `sort` |
| --- | --- | --- | --- |
| Serve para | Inteiros em faixa curta | Inteiros, textos de tamanho fixo | Qualquer coisa |
| Tempo | O(n + k) | O(d × n) | O(n log n) |
| Memória extra | O(n + k) | O(n) | O(n) |
| Exemplos | Idades, notas, letras | Códigos postais, datas em número | Todo o resto |

```ramos
Vale a pena fugir do sort?
Poucos itens -> Não, use sort
Milhões de inteiros pequenos -> Counting Sort
Milhões de números com poucos algarismos -> Radix Sort
Objetos, nomes, números com vírgula -> sort
```

> [!nao] Um truque para objetos
>
> Dá para usar a mesma ideia com objetos: um balde para cada status, um para cada mês. É o que `Object.groupBy` faz. Depois, leia os baldes na ordem que quiser.

> [!atencao] Negativos e quebrados
>
> As versões acima só aceitam inteiros de zero para cima. Com `-3`, `quantos[-3]++` cria uma propriedade estranha no array, sem erro, e o número **some** do resultado.
