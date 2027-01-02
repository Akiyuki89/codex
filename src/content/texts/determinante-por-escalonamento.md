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

A conta da figura:

```conta
Endireitar o paralelogramo
\begin{vmatrix} 4 & 2 \\ 1 & 3 \end{vmatrix} | o pivô é 4, e queremos zerar o 1
\begin{vmatrix} 4 & 2 \\ 0 & \frac{5}{2} \end{vmatrix} | $L_2 - \frac{1}{4}L_1$: $1 - 1$ e $3 - \frac{2}{4} = \frac{5}{2}$. O valor não muda
= 4 \cdot \frac{5}{2} = 10 | multiplique a diagonal
4 \cdot 3 - 2 \cdot 1 = 10 | confira pelo xis da matriz original
```

## Por que a diagonal basta

Em uma matriz triangular, abra por Laplace pela primeira coluna: só o primeiro número não é zero. Sobra uma triangular menor. Repita. No fim, só a diagonal foi multiplicada.

```conta
Abrir uma triangular
\begin{vmatrix} 2 & 7 & 9 \\ 0 & 3 & 5 \\ 0 & 0 & 4 \end{vmatrix} | três números na diagonal
= 2 \cdot \begin{vmatrix} 3 & 5 \\ 0 & 4 \end{vmatrix} | pela coluna 1: só o 2 trabalha
= 2 \cdot (3 \cdot 4 - 5 \cdot 0) | o xis do que sobrou
= 2 \cdot 3 \cdot 4 = 24 | o 7, o 9 e o 5 não participaram
```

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

---

A matriz inteira em cada passo:

```conta
Da matriz até a diagonal
\begin{pmatrix} 0 & 2 & 1 \\ 1 & 3 & 2 \\ 2 & 4 & 7 \end{pmatrix} | o primeiro pivô é zero
\begin{pmatrix} 1 & 3 & 2 \\ 0 & 2 & 1 \\ 2 & 4 & 7 \end{pmatrix} | $L_1 \leftrightarrow L_2$: uma troca, o sinal inverte
\begin{pmatrix} 1 & 3 & 2 \\ 0 & 2 & 1 \\ 0 & -2 & 3 \end{pmatrix} | $L_3 \to L_3 - 2L_1$: $2 - 2$, $4 - 6$ e $7 - 4$
\begin{pmatrix} 1 & 3 & 2 \\ 0 & 2 & 1 \\ 0 & 0 & 4 \end{pmatrix} | $L_3 \to L_3 + L_2$: $-2 + 2$ e $3 + 1$
-(1 \cdot 2 \cdot 4) = -8 | produto da diagonal, com o sinal da troca
```

Confira por Sarrus: descem $0 + 8 + 4 = 12$, sobem $6 + 0 + 14 = 20$, e $12 - 20 = -8$.

> [!nao] Multiplicar uma linha cobra o preço
>
> Se você fez $L_2 \to 3L_2$ para fugir de frações, o determinante ficou **3 vezes maior**. Divida por 3 no fim. O mesmo com $L_3 \to 2L_3 - 5L_1$: ali há um 2 escondido.

## Um 4 × 4 sem sofrer

$$
\begin{pmatrix} 1 & 2 & 0 & 1 \\ 2 & 5 & 1 & 2 \\ 0 & 1 & 3 & 1 \\ 1 & 2 & 2 & 4 \end{pmatrix}
$$

```conta
Três limpezas, e a escada está pronta
\begin{pmatrix} 1 & 2 & 0 & 1 \\ 2 & 5 & 1 & 2 \\ 0 & 1 & 3 & 1 \\ 1 & 2 & 2 & 4 \end{pmatrix} | o ponto de partida: pivô 1
\begin{pmatrix} 1 & 2 & 0 & 1 \\ 0 & 1 & 1 & 0 \\ 0 & 1 & 3 & 1 \\ 0 & 0 & 2 & 3 \end{pmatrix} | $L_2 \to L_2 - 2L_1$ e $L_4 \to L_4 - L_1$
\begin{pmatrix} 1 & 2 & 0 & 1 \\ 0 & 1 & 1 & 0 \\ 0 & 0 & 2 & 1 \\ 0 & 0 & 2 & 3 \end{pmatrix} | $L_3 \to L_3 - L_2$: $1 - 1$, $3 - 1$ e $1 - 0$
\begin{pmatrix} 1 & 2 & 0 & 1 \\ 0 & 1 & 1 & 0 \\ 0 & 0 & 2 & 1 \\ 0 & 0 & 0 & 2 \end{pmatrix} | $L_4 \to L_4 - L_3$: $2 - 2$ e $3 - 1$
1 \cdot 1 \cdot 2 \cdot 2 = 4 | multiplique a diagonal: nenhuma troca, sinal $+$
```

Por [Laplace](/conceitos/cofatores-e-teorema-de-laplace), seriam quatro determinantes $3 \times 3$.

## Quando dá zero

Se em algum momento não há pivô para a diagonal, um dos números dela é 0, e o produto todo também. Não precisa terminar: **pare e responda zero**.

```conta
Parar no meio
\begin{pmatrix} 1 & 2 & 3 \\ 2 & 4 & 7 \\ 3 & 6 & 8 \end{pmatrix} | a coluna 2 é o dobro da coluna 1
\begin{pmatrix} 1 & 2 & 3 \\ 0 & 0 & 1 \\ 0 & 0 & -1 \end{pmatrix} | $L_2 \to L_2 - 2L_1$ e $L_3 \to L_3 - 3L_1$
\text{sem pivô na coluna 2} | abaixo da linha 1 só há zeros: nem trocar resolve
\det = 0 | um dos números da diagonal é zero
```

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
> $L_2 \to L_2 - L_1$ dá $0\;1\;2$. $L_3 \to L_3 - L_1$ dá $0\;3\;8$.
>
> $L_3 \to L_3 - 3L_2$ dá $0\;0\;2$, porque $8 - 6 = 2$.
>
> $$
> \begin{pmatrix} 1 & 1 & 1 \\ 0 & 1 & 2 \\ 0 & 0 & 2 \end{pmatrix}
> $$
>
> Diagonal: $1 \cdot 1 \cdot 2 =$ **2**.

**2.** A escada tem diagonal $2, -1, 5$, com duas trocas.

> [!resposta] Ver a resposta
>
> Produto da diagonal: $2 \cdot (-1) \cdot 5 = -10$.
>
> Duas trocas: $(-1)^2 = 1$, e o sinal não muda.
>
> Resultado: **$-10$**.

**3.** Fiz $L_2 \to 4L_2$ e a diagonal deu 40. Qual é o determinante?

> [!resposta] Ver a resposta
>
> A jogada $L_2 \to 4L_2$ deixou o determinante 4 vezes maior.
>
> $4 \cdot \det A = 40$, então $\det A = 40 \div 4 =$ **10**.
