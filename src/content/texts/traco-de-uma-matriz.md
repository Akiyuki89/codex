> [!definicao]
>
> O **traço** de uma matriz quadrada é a soma da diagonal:

$$
\operatorname{tr}(A) = a_{11} + a_{22} + \dots + a_{nn}
$$

> [!analogia] O placar do vestiário
>
> Um time com 11 jogadores, e uma tabela de quem passou a bola para quem. A diagonal é o quanto cada um segurou a bola **consigo**. O traço soma só isso. É pouca informação sobre o jogo, e mesmo assim ela sobrevive a qualquer mudança de numeração das camisas.

```figura
titulo: A área que começa a crescer
plano: -0.6 2.6 -0.6 2.2
altura: igual
controle: a -1 1 0.8 0.1
controle: d -1 1 0.4 0.1
controle: t 0 0.6 0.3 0.05
leitura: traço {a+d}. Área: {(1+a*t)*(1+d*t)}; pela regra do traço: {1+(a+d)*t}
poligono neutro: 0 0 1 0 1 1 0 1
poligono verde: 0 0 1+a*t 0 1+a*t 1+d*t 0 1+d*t
```

## Calcular

**$A = \begin{pmatrix} 5 & 9 & -1 \\ 2 & -3 & 7 \\ 4 & 0 & 6 \end{pmatrix}$:** $5 - 3 + 6 = 8$. Só isso.

## As regras

| Regra | |
| --- | --- |
| $\operatorname{tr}(A + B)$ | $\operatorname{tr}A + \operatorname{tr}B$ |
| $\operatorname{tr}(kA)$ | $k\operatorname{tr}A$ |
| $\operatorname{tr}(A^T)$ | $\operatorname{tr}A$ |
| $\operatorname{tr}(AB)$ | $\operatorname{tr}(BA)$ |

A última é a joia: $AB \neq BA$, e os traços são **iguais**.

### 1. Duas matrizes

$A = \begin{pmatrix} 1 & 2 \\ 3 & 4 \end{pmatrix}$, $B = \begin{pmatrix} 0 & 5 \\ 1 & -1 \end{pmatrix}$

### 2. AB

$\begin{pmatrix} 2 & 3 \\ 4 & 11 \end{pmatrix}$: traço $13$

### 3. BA

$\begin{pmatrix} 15 & 20 \\ -2 & -2 \end{pmatrix}$: traço $13$ ✓

> [!nao] Girar pode, embaralhar não
>
> $\operatorname{tr}(ABC) = \operatorname{tr}(CAB) = \operatorname{tr}(BCA)$: o último passa para a frente. Mas $\operatorname{tr}(ACB)$ é **outro** número.

> [!nao] O traço do produto não é o produto dos traços
>
> No exemplo, $5 \cdot (-1) = -5$, e não 13.

## Não muda com a base

De $\operatorname{tr}(P^{-1}AP) = \operatorname{tr}(APP^{-1}) = \operatorname{tr}(A)$: [matrizes semelhantes](/conceitos/matrizes-semelhantes) têm o mesmo traço. Na base dos autovetores, a diagonal são os [autovalores](/conceitos/propriedades-dos-autovalores). Logo, o traço é a **soma dos autovalores**.

## O que ele mede?

O [determinante](/conceitos/o-que-o-determinante-mede) é quanto a área muda **no total**. O traço é com que **velocidade** ela começa a mudar. Se cada ponto anda na direção $A\vec{x}$ por um tempo curto $t$:

$$
\det(I + tA) \approx 1 + t\operatorname{tr}(A)
$$

É a figura. No cálculo, isso se chama [divergente](/conceitos/divergente). E a versão exata é $\det(e^A) = e^{\operatorname{tr}A}$.

## Lê o tipo da transformação

- Giro de $\theta$ no plano: traço $2\cos\theta$.
- Giro de $\theta$ no **espaço**: traço $1 + 2\cos\theta$. Recebeu uma matriz de rotação cheia de números? O traço diz o ângulo.
- [Projeção](/conceitos/projecao-como-matriz): o traço é a **dimensão** de onde se projeta.

> [!sim] Uma impossibilidade em uma linha
>
> Existem $A$ e $B$ com $AB - BA = I$? O traço da esquerda é zero, e o da direita é $n$. **Não** existem. Na física quântica essa igualdade aparece, e o traço prova que lá as “matrizes” têm de ser infinitas.

## Treine

**1.** Traço da identidade $7 \times 7$.

> [!resposta] Ver a resposta
>
> $7$.

**2.** Um giro no espaço tem traço 0. Que ângulo?

> [!resposta] Ver a resposta
>
> $1 + 2\cos\theta = 0$: $120°$.

**3.** $\operatorname{tr}(A) = 5$. Quanto é $\operatorname{tr}(3A - 2I)$, em $4 \times 4$?

> [!resposta] Ver a resposta
>
> $15 - 8 = 7$.
