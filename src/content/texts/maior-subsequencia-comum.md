> [!definicao]
>
> Uma **subsequência** é o que sobra de uma lista ao **riscar** alguns itens, sem mudar a ordem dos outros. A **maior subsequência comum** de duas listas é a mais longa que sai das duas.

> [!analogia] Duas listas de compras
>
> A Bia tem a lista de ontem e a de hoje, as duas escritas às pressas. Ela passa o dedo nas duas **ao mesmo tempo**, marcando o que aparece em ambas, **sem voltar para cima**. O que ficou sem marca na de ontem foi **tirado**. O que ficou sem marca na de hoje foi **acrescentado**. É exatamente o que o Git mostra com `-` e `+`.

```animacao
duas-listas-de-compras-js
```

## A tabela

```js lcs.js
function lcs(a, b, mostrar = false) {
  const t = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(0))
  for (let l = 1; l <= a.length; l++) {
    for (let c = 1; c <= b.length; c++) {
      t[l][c] = a[l - 1] === b[c - 1] ? t[l - 1][c - 1] + 1 : Math.max(t[l - 1][c], t[l][c - 1])
    }
  }
  if (mostrar) {
    console.log('    ' + [...b].join(' '))
    t.forEach((linha, l) => console.log((a[l - 1] ?? ' ') + ' ' + linha.join(' ')))
  }

  const comum = []
  for (let l = a.length, c = b.length; l > 0 && c > 0; ) {
    if (a[l - 1] === b[c - 1]) {
      comum.unshift(a[l - 1])
      l--
      c--
    } else if (t[l - 1][c] >= t[l][c - 1]) l--
    else c--
  }
  return comum
}

console.log(lcs('casquinha', 'caixinha', true).join(''))
```

O resultado:

```text saída
    c a i x i n h a
  0 0 0 0 0 0 0 0 0
c 0 1 1 1 1 1 1 1 1
a 0 1 2 2 2 2 2 2 2
s 0 1 2 2 2 2 2 2 2
q 0 1 2 2 2 2 2 2 2
u 0 1 2 2 2 2 2 2 2
i 0 1 2 3 3 3 3 3 3
n 0 1 2 3 3 3 4 4 4
h 0 1 2 3 3 3 4 5 5
a 0 1 2 3 3 3 4 5 6
cainha
```

A regra de cada casa:

- **Iguais:** a diagonal mais 1. Acrescentou-se um item em comum.
- **Diferentes:** o maior entre a de cima e a da esquerda. Um dos dois é riscado.

A resposta tem o tamanho do canto de baixo. Para saber **quais** letras, volta-se dali para o começo: quando as letras batem, anota-se e anda-se na diagonal.

## Um diff em vinte linhas

```js diff.js
function diff(antes, depois) {
  const t = Array.from({ length: antes.length + 1 }, () => Array(depois.length + 1).fill(0))
  for (let l = antes.length - 1; l >= 0; l--)
    for (let c = depois.length - 1; c >= 0; c--)
      t[l][c] = antes[l] === depois[c] ? t[l + 1][c + 1] + 1 : Math.max(t[l + 1][c], t[l][c + 1])

  let l = 0
  let c = 0
  while (l < antes.length || c < depois.length) {
    if (l < antes.length && antes[l] === depois[c]) {
      console.log('  ' + antes[l])
      l++
      c++
    } else if (c >= depois.length || (l < antes.length && t[l + 1][c] >= t[l][c + 1])) console.log('- ' + antes[l++])
    else console.log('+ ' + depois[c++])
  }
}

diff(
  ['uva', 'coco', 'leite', 'gelo'],
  ['uva', 'leite', 'açúcar', 'gelo', 'copos'],
)
```

O resultado:

```text saída
  uva
- coco
  leite
+ açúcar
  gelo
+ copos
```

Aqui a tabela foi preenchida **de trás para frente**, para o diff sair na ordem de leitura.

Ferramentas como o Git usam um método mais rápido, criado por Eugene Myers, que chega ao mesmo tipo de resposta gastando pouco quando os arquivos são quase iguais.

| | Subsequência | Trecho seguido |
| --- | --- | --- |
| Pode pular itens | Sim | Não |
| De "sorvete", serve "svt"? | Sim | Não |
| Ao errar, a casa da tabela | Herda da vizinha | Volta a zero |

Trocando só essa última regra, você resolve também o "maior trecho comum".

O custo é O(n × m) de tempo e de espaço.

> [!atencao] Compare linhas, e não letras
>
> Dois arquivos de mil linhas dão uma tabela de um milhão de casas: tudo bem. Comparados **letra a letra**, com quarenta mil letras cada, seriam mais de um bilhão. Escolha a unidade antes de escolher o algoritmo.
