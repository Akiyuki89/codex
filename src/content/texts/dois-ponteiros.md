> [!definicao]
>
> A técnica dos **dois ponteiros** usa **duas posições** na mesma lista, que andam conforme uma regra. "Ponteiro", aqui, é só uma variável com um índice. Como cada uma só anda para um lado, o total de passos não passa do tamanho da lista.

> [!analogia] Dois ajudantes na prateleira
>
> Os potes estão em ordem de preço. Ana começa na ponta **barata**, e Rui, na **cara**. Querem dois potes que somem 20 reais. Somou demais? O Rui dá um passo para o lado barato. Somou de menos? A Ana dá um para o caro. Eles só andam um **em direção ao outro**. Quando se encontram, acabou: todas as combinações que importavam foram vistas.

```animacao
ajudantes-nas-pontas-js
```

## Das pontas para o meio

```js par.js
function parQueSoma(precos, alvo) {
  let a = 0
  let b = precos.length - 1
  while (a < b) {
    const soma = precos[a] + precos[b]
    console.log(`${precos[a]} + ${precos[b]} = ${soma}`)
    if (soma === alvo) return [precos[a], precos[b]]
    if (soma < alvo) a++
    else b--
  }
  return null
}

console.log(parQueSoma([4, 6, 8, 11, 13, 17], 19))
```

O resultado:

```text saída
4 + 17 = 21
4 + 13 = 17
6 + 13 = 19
[ 6, 13 ]
```

Por que pode descartar o 17? Ele somado ao **menor** de todos já passou de 19. Com qualquer outro, passaria mais ainda. Um passo elimina todas as combinações dele de uma vez.

Isso só vale porque a lista está **em ordem**.

## Um lê, o outro escreve

Tirar os repetidos de uma lista ordenada, sem criar outra:

```js repetidos.js
function tirarRepetidos(lista) {
  let escrever = 1
  for (let ler = 1; ler < lista.length; ler++) {
    if (lista[ler] !== lista[escrever - 1]) lista[escrever++] = lista[ler]
  }
  lista.length = escrever
  return lista
}

console.log(tirarRepetidos([4, 4, 6, 6, 6, 8, 11, 11]))
```

O resultado:

```text saída
[ 4, 6, 8, 11 ]
```

`ler` passa por todos. `escrever` só anda quando aparece um valor novo. O mesmo desenho serve para empurrar os zeros para o fim ou apagar itens no lugar.

## Um em cada lista

Juntar duas listas já ordenadas é o passo central do [Merge Sort](/conceitos/merge-sort):

```js juntar.js
function juntar(a, b) {
  const pronta = []
  let i = 0
  let j = 0
  while (i < a.length || j < b.length) {
    if (j >= b.length || a[i] <= b[j]) pronta.push(a[i++])
    else pronta.push(b[j++])
  }
  return pronta
}

console.log(juntar([4, 8, 13], [6, 7, 20, 30]))
```

O resultado:

```text saída
[
   4,  6,  7, 8,
  13, 20, 30
]
```

| Desenho | Quando |
| --- | --- |
| Das pontas para o meio | Pares em lista ordenada, palíndromos, inverter |
| Lê e escreve | Filtrar ou compactar no lugar |
| Um em cada lista | Juntar, comparar ou cruzar listas ordenadas |
| Um rápido e um lento | Achar o meio ou um ciclo em lista encadeada |

Todos são O(n) de tempo e, tirando o que junta, O(1) de espaço.

```ramos
Dois ponteiros servem?
A lista está ordenada e procuro pares -> Sim, das pontas
Não está ordenada, e preciso só de um par -> Use um Map
Quero um trecho seguido da lista -> Janela deslizante
```

> [!atencao] Lista fora de ordem dá resposta errada, sem erro
>
> `parQueSoma([8, 4, 11], 15)` compara 8 e 11, recua, compara 8 e 4, avança e desiste. O par 4 e 11 existia. Ordene antes, ou use outro método.
