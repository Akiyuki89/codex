> [!definicao]
>
> **Backtracking** ("voltar atrás") é um jeito organizado de **tentar possibilidades**. Você faz uma escolha, segue em frente e, quando descobre que aquele caminho não leva a nada, **desfaz a última escolha** e tenta outra.

> [!analogia] O labirinto com giz
>
> Em cada bifurcação do labirinto você escolhe um corredor e o **marca com giz**. Deu em parede? Volta até a última bifurcação, apaga a marca e tenta o próximo. Nunca se perde nem repete um beco. E se logo na entrada do corredor há uma placa "**sem saída**", você nem entra: isso é **podar**.

```animacao
labirinto-com-giz-js
```

## O esqueleto

Todas as combinações de duas bolas, entre três sabores:

```js combinacoes.js
function combinar(sabores, quantas) {
  const prontas = []
  const atual = []

  function tentar(inicio) {
    if (atual.length === quantas) {
      prontas.push([...atual])
      return
    }
    for (let i = inicio; i < sabores.length; i++) {
      atual.push(sabores[i])
      tentar(i + 1)
      atual.pop()
    }
  }

  tentar(0)
  return prontas
}

console.log(combinar(['uva', 'coco', 'menta'], 2))
```

O resultado:

```text saída
[ [ 'uva', 'coco' ], [ 'uva', 'menta' ], [ 'coco', 'menta' ] ]
```

As três linhas do meio são a técnica inteira: **escolhe** (`push`), **avança** (`tentar`), **desfaz** (`pop`). Repare no `[...atual]`: sem a cópia, todas as respostas seriam a mesma lista, que termina vazia.

## Podar: as rainhas

Pôr quatro rainhas em um tabuleiro 4 × 4 sem que nenhuma ataque outra. Rainhas atacam em linha, coluna e diagonal:

```js rainhas.js
function rainhas(n) {
  const coluna = []
  let tentativas = 0

  const segura = (l, c) =>
    coluna.every((cc, ll) => cc !== c && Math.abs(cc - c) !== l - ll)

  function por(linha) {
    if (linha === n) return true
    for (let c = 0; c < n; c++) {
      tentativas++
      if (!segura(linha, c)) continue
      coluna.push(c)
      if (por(linha + 1)) return true
      coluna.pop()
    }
    return false
  }

  por(0)
  return { coluna, tentativas }
}

const { coluna, tentativas } = rainhas(4)
for (const c of coluna) console.log('. '.repeat(c) + 'R ' + '. '.repeat(3 - c))
console.log('tentativas:', tentativas, 'de', 4 ** 4, 'arrumações possíveis')
console.log('com 8 rainhas:', rainhas(8).tentativas, 'de', (8 ** 8).toLocaleString('pt-BR'))
```

O resultado:

```text saída
. R . . 
. . . R 
R . . . 
. . R . 
tentativas: 26 de 256 arrumações possíveis
com 8 rainhas: 876 de 16.777.216
```

O `continue` é a **poda**. Assim que uma rainha fica em perigo, todas as arrumações que começariam daquele jeito são descartadas **de uma vez**. Com oito rainhas, menos de mil tentativas no lugar de quase 17 milhões de arrumações.

## Mudar o esqueleto

| Problema | Escolha em cada passo | Poda |
| --- | --- | --- |
| Combinações | Entra este item? | Já tem o bastante |
| Ordens possíveis | Qual é o próximo? | Já foi usado |
| Sudoku | Que número nesta casa? | Repete na linha, coluna ou bloco |
| Labirinto | Para que lado? | Parede, ou já passei |
| Troco exato | Que moeda? | Passou do valor |

```ramos
Backtracking serve?
Preciso listar todas as possibilidades -> Sim
Preciso de uma que respeite regras -> Sim, com boa poda
Só quero a melhor pontuação, e os pedaços se repetem -> Programação dinâmica
A escolha óbvia de cada passo já dá certo -> Algoritmo guloso
```

O custo continua alto: O(2ⁿ) para combinações, O(n!) para ordens. Com trinta itens sem poda, não termina.

> [!atencao] Esqueceu de desfazer
>
> Se faltar o `atual.pop()`, as escolhas de um caminho **vazam** para o outro, e as respostas saem com itens demais. Toda mudança feita antes da chamada precisa ser desfeita depois dela, inclusive em marcas de "já visitei".
