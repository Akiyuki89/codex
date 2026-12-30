> [!definicao]
>
> A **norma** de uma matriz é o maior aumento de tamanho que ela causa:

$$
\lVert A \rVert = \max_{\vec{x} \neq \vec{0}} \frac{\lVert A\vec{x} \rVert}{\lVert \vec{x} \rVert}
$$

> [!analogia] O alto-falante
>
> A potência dele não é o som de agora: é o **máximo** que ele consegue. A matriz amplifica cada direção de um jeito, e a norma é o volume no pior caso. Se a norma é 3, nenhuma seta sai de lá mais que 3 vezes maior.

```figura
titulo: O maior esticão
plano: -4.4 4.4 -3.6 3.6
altura: igual
controle: g 0 180 100 1
leitura: direção {g}°: esticou {raiz((3*cos(g*pi/180)+sen(g*pi/180))^2+(cos(g*pi/180)+2*sen(g*pi/180))^2)} vezes. O máximo é 3,62
circulo neutro: 0 0 1
circulo erro: 0 0 3.618
parametrica verde: 3*cos(t)+sen(t) cos(t)+2*sen(t) 0 6.2832
seta lilas: 0 0 cos(g*pi/180) sen(g*pi/180)
seta ambar: 0 0 3*cos(g*pi/180)+sen(g*pi/180) cos(g*pi/180)+2*sen(g*pi/180)
```

## As quatro que se usam

| Norma | Como calcular |
| --- | --- |
| $\lVert A \rVert_1$ | maior soma de **coluna** (em módulo) |
| $\lVert A \rVert_\infty$ | maior soma de **linha** |
| $\lVert A \rVert_2$ | maior [valor singular](/conceitos/decomposicao-em-valores-singulares) |
| $\lVert A \rVert_F$ | $\sqrt{\text{soma dos quadrados}}$ |

## Calcular

**$A = \begin{pmatrix} 1 & -7 \\ 3 & 4 \end{pmatrix}$.**

### 1. Norma 1

colunas $4$ e $11$: **11**

### 2. Norma infinito

linhas $8$ e $7$: **8**

### 3. Frobenius

$\sqrt{1 + 49 + 9 + 16} = \sqrt{75} \approx 8,66$

### 4. Norma 2

$A^TA$ tem autovalores $65,5$ e $9,5$: $\sqrt{65,5} \approx 8,09$

> [!nao] 1 é coluna, infinito é linha
>
> Para lembrar: o $1$ está em pé, como uma coluna; o $\infty$ está deitado, como uma linha.

## O que elas garantem

$$
\lVert A\vec{x} \rVert \leq \lVert A \rVert\,\lVert \vec{x} \rVert \qquad \lVert AB \rVert \leq \lVert A \rVert\,\lVert B \rVert
$$

Da segunda sai a mais útil: $\lVert A^k \rVert \leq \lVert A \rVert^k$. Se **alguma** norma for menor que 1, as [potências](/conceitos/potencias-de-matrizes) vão a zero, e você soube disso somando linhas.

## Norma e autovalor

Todo autovalor cumpre $|\lambda| \leq \lVert A \rVert$, em qualquer norma. É um limite grátis, primo de [Gershgorin](/conceitos/circulos-de-gershgorin).

> [!nao] O contrário não vale
>
> $\begin{pmatrix} 0 & 100 \\ 0 & 0 \end{pmatrix}$ só tem autovalor 0 e norma 100. Autovalor pequeno **não** garante que a matriz não estique. No longo prazo some; no primeiro passo, explode.

## Frobenius: a régua do “quão diferentes”

Trata a tabela como uma lista comprida. $\lVert A - B \rVert_F$ mede a distância entre duas matrizes, casa por casa. É a régua usada em [aproximações](/conceitos/aproximacao-de-posto-baixo). E vale $\lVert A \rVert_F^2 = \sum\sigma_i^2$: por isso $\lVert A \rVert_2 \leq \lVert A \rVert_F$.

> [!sim] Giros não mudam nada
>
> Multiplicar por uma [ortogonal](/conceitos/matrizes-ortogonais), de qualquer lado, conserva a norma 2 e a de Frobenius. É a razão matemática da confiança que se tem nesses métodos.

## Inverter perto da identidade

Se $\lVert A \rVert < 1$, então $I - A$ tem inversa, e

$$
(I - A)^{-1} = I + A + A^2 + A^3 + \dots
$$

É a soma da [progressão geométrica](/conceitos/serie-geometrica), com matrizes. Na [economia de Leontief](/conceitos/modelo-de-leontief), cada parcela é uma rodada de compras.

## Treine

**1.** Normas 1 e infinito de $\begin{pmatrix} 2 & -1 \\ 0 & 5 \end{pmatrix}$.

> [!resposta] Ver a resposta
>
> $6$ e $5$.

**2.** Norma 2 de uma matriz diagonal com $-9, 4, 1$.

> [!resposta] Ver a resposta
>
> $9$.

**3.** Linhas somam no máximo $0,8$. $A^k$ vai para onde?

> [!resposta] Ver a resposta
>
> **Zero**: $\lVert A \rVert_\infty \leq 0,8$.
