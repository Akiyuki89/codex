> [!definicao]
>
> A **soma de prefixos** é uma lista com os **totais acumulados**. Na posição `i` está a soma dos `i` primeiros itens. Com ela, a soma de **qualquer** trecho sai com uma subtração.

> [!analogia] O hodômetro do carro
>
> O painel mostra quantos quilômetros o carro rodou **desde sempre**. Para saber quanto durou a viagem, você não mede a estrada de novo. Anota o número na saída e na chegada, e **subtrai**. Se houver o número anotado em cada cidade, a distância entre quaisquer duas é uma conta de cabeça.

```animacao
hodometro-da-viagem-js
```

## Montar e perguntar

```js prefixos.js
const vendas = [10, 40, 20, 50, 30, 5]

const acumulado = [0]
for (const v of vendas) acumulado.push(acumulado.at(-1) + v)
console.log(acumulado)

const somaEntre = (de, ate) => acumulado[ate + 1] - acumulado[de]

console.log('dias 1 a 3:', somaEntre(1, 3))
console.log('dias 0 a 5:', somaEntre(0, 5))
console.log('só o dia 4:', somaEntre(4, 4))
```

O resultado:

```text saída
[
    0,  10,  50, 70,
  120, 150, 155
]
dias 1 a 3: 110
dias 0 a 5: 155
só o dia 4: 30
```

Do dia 1 ao 3: 120 acumulados até ali, menos os 10 do dia 0. Dá 110, que é 40 + 20 + 50.

```text
vendas:          10   40   20   50   30    5
acumulado:   0   10   50   70  120  150  155
                 ↑              ↑
                 10             120       120 − 10 = 110
```

O `0` no começo não é enfeite: sem ele, o trecho que parte do primeiro dia precisaria de um `if`.

## Quanto se ganha

| | Somar a cada pergunta | Com prefixos |
| --- | --- | --- |
| Preparar | Nada | O(n), uma vez |
| Cada pergunta | O(n) | O(1) |
| Mil perguntas em cem mil itens | Até cem milhões de passos | Cento e um mil |
| Memória extra | O(1) | O(n) |

## Trechos que somam um alvo

Quantos trechos seguidos somam exatamente 60? Junte os prefixos com um `Map`:

```js alvo.js
function trechosQueSomam(lista, alvo) {
  const jaVi = new Map([[0, 1]])
  let acumulado = 0
  let quantos = 0
  for (const v of lista) {
    acumulado += v
    quantos += jaVi.get(acumulado - alvo) ?? 0
    jaVi.set(acumulado, (jaVi.get(acumulado) ?? 0) + 1)
  }
  return quantos
}

console.log(trechosQueSomam([10, 40, 20, 50, 30, 5], 60))
console.log(trechosQueSomam([3, -3, 5, -2, 2], 5))
```

O resultado:

```text saída
1
4
```

O raciocínio: se o acumulado agora é 70, e em algum momento foi **10**, então o que aconteceu entre os dois soma 60. O `Map` lembra quantas vezes cada acumulado apareceu. Funciona até com negativos, o que a janela deslizante não faz.

## Em duas dimensões

A mesma ideia responde "quanto soma este retângulo da tabela?". Cada casa guarda a soma de tudo que está acima e à esquerda:

```js tabela.js
const t = [
  [1, 2, 3],
  [4, 5, 6],
  [7, 8, 9],
]
const p = Array.from({ length: 4 }, () => Array(4).fill(0))
for (let l = 0; l < 3; l++)
  for (let c = 0; c < 3; c++) p[l + 1][c + 1] = t[l][c] + p[l][c + 1] + p[l + 1][c] - p[l][c]

const retangulo = (l1, c1, l2, c2) => p[l2 + 1][c2 + 1] - p[l1][c2 + 1] - p[l2 + 1][c1] + p[l1][c1]
console.log(retangulo(1, 1, 2, 2), '=', 5 + 6 + 8 + 9)
```

O resultado:

```text saída
28 = 28
```

Tira-se a faixa de cima e a da esquerda. O canto foi tirado duas vezes, e por isso volta uma.

> [!atencao] Mudou um, mudaram todos os seguintes
>
> Corrigir a venda do dia 0 obriga a refazer o acumulado inteiro. Se os valores mudam entre uma pergunta e outra, use uma [árvore de segmentos](/conceitos/arvore-de-segmentos), que faz as duas coisas em O(log n).
