> [!definicao]
>
> [Escalone](/conceitos/escalonamento) a matriz só com trocas e somas de múltiplos. Então

$$
\det A = (-1)^{\text{trocas}} \cdot (\text{produto da diagonal da escada})
$$

> [!analogia] Endireitar antes de medir
>
> Um monte de tijolos tortos é difícil de contar. Empilhe direito, sem tirar nenhum, e a conta vira comprimento vezes largura vezes altura. O escalonamento endireita a caixa **sem mudar o volume**. Depois, é multiplicar os três números da diagonal.

```figura
titulo: Empurrar até ficar reto
plano: -0.8 6 -0.8 4
altura: igual
passo: Um paralelogramo torto, de colunas (4, 1) e (2, 3).
poligono verde: 0 0 4 1 6 4 2 3
passo: Uma soma de linhas empurra: a base deita. A área é a mesma.
poligono neutro: 0 0 4 1 6 4 2 3
poligono lilas: 0 0 4 0 6 2.5 2 2.5
passo: Mais uma, e vira retângulo: 4 × 2,5 = 10.
poligono neutro: 0 0 4 1 6 4 2 3
poligono ambar: 0 0 4 0 4 2.5 0 2.5
```

## Por que a diagonal basta

Em uma matriz triangular, abra por Laplace pela primeira coluna: só o primeiro número não é zero. Sobra uma triangular menor. Repita. No fim, só a diagonal foi multiplicada.

## Passo a passo

$$
\begin{pmatrix} 0 & 2 & 1 \\ 1 & 3 & 2 \\ 2 & 4 & 7 \end{pmatrix}
$$

### 1. O pivô é zero: troque

$L_1 \leftrightarrow L_2$. **Uma** troca

### 2. Limpe a coluna 1

$L_3 - 2L_1$: $0\;{-2}\;3$

### 3. Limpe a coluna 2

$L_3 + L_2$: $0\;0\;4$

### 4. Diagonal e sinal

$-(1 \cdot 2 \cdot 4) = -8$

> [!nao] Multiplicar uma linha cobra o preço
>
> Se você fez $L_2 \to 3L_2$ para fugir de frações, o determinante ficou **3 vezes maior**. Divida por 3 no fim. O mesmo com $L_3 \to 2L_3 - 5L_1$: ali há um 2 escondido.

## Um 4 × 4 sem sofrer

$$
\begin{pmatrix} 1 & 2 & 0 & 1 \\ 2 & 5 & 1 & 2 \\ 0 & 1 & 3 & 1 \\ 1 & 2 & 2 & 4 \end{pmatrix}
$$

1. $L_2 - 2L_1$: $0\;1\;1\;0$. E $L_4 - L_1$: $0\;0\;2\;3$.
2. $L_3 - L_2$: $0\;0\;2\;1$.
3. $L_4 - L_3$: $0\;0\;0\;2$.

Diagonal: $1 \cdot 1 \cdot 2 \cdot 2 = \mathbf{4}$. Nenhuma troca.

Por [Laplace](/conceitos/cofatores-e-teorema-de-laplace), seriam quatro determinantes $3 \times 3$.

## Quando dá zero

Se em algum momento não há pivô para a diagonal, um dos números dela é 0, e o produto todo também. Não precisa terminar: **pare e responda zero**.

## Qual método?

| Situação | Use |
| --- | --- |
| $2 \times 2$, $3 \times 3$ | [xis e Sarrus](/conceitos/calcular-determinantes) |
| muitos zeros em uma fila | Laplace |
| $4 \times 4$ ou mais | **escalonamento** |
| com letras | Laplace |

> [!atencao] O número pode explodir
>
> Em uma matriz $100 \times 100$ comum, o determinante pode ter mais de 100 algarismos, ou ser minúsculo sem que a matriz tenha problema. $0,1 \cdot I$ de tamanho 100 tem $\det = 10^{-100}$, e é perfeitamente inversível. Para saber se uma matriz está **perto** de não ter inversa, o que serve é o [número de condição](/conceitos/numero-de-condicao).

## Treine

**1.** $\begin{vmatrix} 1 & 1 & 1 \\ 1 & 2 & 3 \\ 1 & 4 & 9 \end{vmatrix}$ por escada.

> [!resposta] Ver a resposta
>
> $L_2$: $0\;1\;2$. $L_3$: $0\;3\;8$, depois $0\;0\;2$. Dá **2**.

**2.** A escada tem diagonal $2, -1, 5$, com duas trocas.

> [!resposta] Ver a resposta
>
> $-10$: duas trocas se anulam.

**3.** Fiz $L_2 \to 4L_2$ e a diagonal deu 40. Qual é o determinante?

> [!resposta] Ver a resposta
>
> $10$.
