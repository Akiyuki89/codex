> [!definicao]
>
> Uma **matriz** é uma tabela de **linhas e colunas**. O JavaScript não tem um tipo próprio para isso: usa-se uma lista em que cada item é outra lista, uma **linha**.

> [!analogia] A vitrine da sorveteria
>
> A vitrine tem três prateleiras, com quatro potes em cada uma. Para pedir, você diz primeiro a **prateleira** e depois a **posição**: "segunda prateleira, terceiro pote". Inverter a ordem leva a outro sabor. E, para contar os potes, a Bia passa prateleira por prateleira, da esquerda para a direita.

```animacao
prateleiras-da-vitrine-js
```

## Criar e acessar

```js criar.js
const vitrine = [
  ['uva', 'coco', 'menta'],
  ['figo', 'nata', 'amora'],
]
console.log(vitrine[1][2], vitrine.length, 'x', vitrine[0].length)

const vazia = Array.from({ length: 2 }, () => Array(3).fill(0))
vazia[0][1] = 9
console.log(vazia)
```

O resultado:

```text saída
amora 2 x 3
[ [ 0, 9, 0 ], [ 0, 0, 0 ] ]
```

`Array(2).fill(Array(3).fill(0))` parece igual e é uma armadilha: as duas linhas seriam **a mesma lista**, e o 9 apareceria nas duas.

## Percorrer

```js percorrer.js
const vendas = [
  [3, 5, 2],
  [4, 1, 6],
]

const porLinha = vendas.map((linha) => linha.reduce((a, b) => a + b))
const porColuna = vendas[0].map((_, c) => vendas.reduce((soma, linha) => soma + linha[c], 0))

console.log('por linha:', porLinha, '| por coluna:', porColuna)
console.log('total:', vendas.flat().reduce((a, b) => a + b))
```

O resultado:

```text saída
por linha: [ 10, 11 ] | por coluna: [ 7, 6, 8 ]
total: 21
```

Para somar por **coluna**, a linha varia e a coluna fica parada.

## Virar e girar

**Transpor** troca linhas por colunas. Girar 90 graus é transpor e inverter cada linha:

```js girar.js
const m = [
  [1, 2, 3],
  [4, 5, 6],
]
const mostrar = (titulo, x) => console.log(titulo + '\n' + x.map((l) => '  ' + l.join(' ')).join('\n'))

const transpor = (m) => m[0].map((_, c) => m.map((linha) => linha[c]))
const girar = (m) => transpor(m).map((linha) => linha.toReversed())

mostrar('original', m)
mostrar('transposta', transpor(m))
mostrar('girada para a direita', girar(m))
```

O resultado:

```text saída
original
  1 2 3
  4 5 6
transposta
  1 4
  2 5
  3 6
girada para a direita
  4 1
  5 2
  6 3
```

## Achar os vizinhos

Jogos, mapas e editores de imagem perguntam "quem está ao lado?" o tempo todo. O jeito limpo é uma lista de **deslocamentos**:

```js vizinhos.js
const campo = [
  ['.', '*', '.'],
  ['.', '.', '*'],
  ['.', '.', '.'],
]
const AO_REDOR = [-1, 0, 1].flatMap((l) => [-1, 0, 1].map((c) => [l, c])).filter(([l, c]) => l || c)

const minasEmVolta = (l, c) =>
  AO_REDOR.filter(([dl, dc]) => campo[l + dl]?.[c + dc] === '*').length

const pronto = campo.map((linha, l) =>
  linha.map((casa, c) => (casa === '*' ? '*' : minasEmVolta(l, c))).join(' '),
)
console.log(pronto.join('\n'))
```

O resultado:

```text saída
1 * 2
1 2 *
0 1 1
```

É o Campo Minado. O `?.` cuida da borda: acima da primeira linha, `campo[-1]` é `undefined`, e a pergunta termina ali, sem erro.

| Operação | Custo, com L linhas e C colunas |
| --- | --- |
| Ler uma casa | O(1) |
| Percorrer tudo, transpor, girar | O(L × C) |
| Ver os oito vizinhos de uma casa | O(1) |

> [!nao] Uma lista só
>
> Programas que lidam com imagens guardam tudo em **uma** lista corrida, e a casa está em `linha * colunas + coluna`. Ocupa menos memória e percorre mais rápido. É assim que o `canvas` entrega os pontos de uma imagem.

> [!atencao] x e y estão trocados
>
> Em telas, fala-se "x, y": primeiro a horizontal. Na matriz é `m[linha][coluna]`, ou seja, `m[y][x]`. Escolha `linha` e `coluna` como nomes e evite uma tarde de confusão.
