> [!definicao]
>
> O **produto de Kronecker** troca cada casa $a_{ij}$ de $A$ pelo bloco $a_{ij}B$:

$$
A \otimes B = \begin{pmatrix} a_{11}B & a_{12}B \\ a_{21}B & a_{22}B \end{pmatrix}
$$

> [!analogia] O carimbo
>
> $B$ é o desenho do carimbo. $A$ é o mapa que diz onde bater e com quanta tinta. Onde $A$ tem 3, sai o desenho com força 3. Onde tem 0, fica em branco. O papel no fim é bem maior que o carimbo.

```figura
titulo: O desenho dentro do desenho
plano: -0.3 9.3 -0.3 9.3
altura: igual
eixos: nenhum
passo: O carimbo: um L de três quadradinhos.
retangulo neutro: 0 0 9 9
retangulo verde: 3 3 1.5 1.5
retangulo verde: 3 4.5 1.5 1.5
retangulo verde: 4.5 3 1.5 1.5
passo: Carimbe o L nas posições de um L: L ⊗ L.
retangulo neutro: 0 0 9 9
retangulo verde: 0 0 2.25 2.25
retangulo verde: 0 2.25 2.25 2.25
retangulo verde: 2.25 0 2.25 2.25
retangulo lilas: 0 4.5 2.25 2.25
retangulo lilas: 0 6.75 2.25 2.25
retangulo lilas: 2.25 4.5 2.25 2.25
retangulo ambar: 4.5 0 2.25 2.25
retangulo ambar: 4.5 2.25 2.25 2.25
retangulo ambar: 6.75 0 2.25 2.25
```

Repita mais algumas vezes e aparece o triângulo de Sierpinski, um [fractal](/conceitos/fractais).

## Um exemplo

$$
\begin{pmatrix} 1 & 2 \\ 0 & 3 \end{pmatrix} \otimes \begin{pmatrix} 5 & 6 \\ 7 & 8 \end{pmatrix} = \begin{pmatrix} 5 & 6 & 10 & 12 \\ 7 & 8 & 14 & 16 \\ 0 & 0 & 15 & 18 \\ 0 & 0 & 21 & 24 \end{pmatrix}
$$

Um $m \times n$ com um $p \times q$ dá $mp \times nq$.

> [!nao] Não comuta
>
> $B \otimes A$ tem os mesmos números, embaralhados de outro jeito.

## A regra que resolve tudo

$$
(A \otimes B)(C \otimes D) = (AC) \otimes (BD)
$$

Dela saem todas as outras:

| | |
| --- | --- |
| inversa | $A^{-1} \otimes B^{-1}$ |
| transposta | $A^T \otimes B^T$ |
| autovalores | todos os $\lambda_i\mu_j$ |
| traço | $\operatorname{tr}A \cdot \operatorname{tr}B$ |
| determinante | $(\det A)^{q}(\det B)^{p}$ |

(com $A$ de tamanho $p$ e $B$ de tamanho $q$).

**No exemplo:** autovalores de $A$ são $1, 3$; $\det B = -2$. $\det(A \otimes B) = 3^2 \cdot (-2)^2 = 36$.

## Desenrolar uma matriz

$\operatorname{vec}(X)$ empilha as **colunas** de $X$ em uma lista só. Então:

$$
\operatorname{vec}(AXB) = (B^T \otimes A)\operatorname{vec}(X)
$$

Uma [equação com matrizes](/conceitos/equacoes-com-matrizes) como $AX + XB = C$, que não se resolve isolando $X$, vira um sistema comum:

$$
(I \otimes A + B^T \otimes I)\operatorname{vec}(X) = \operatorname{vec}(C)
$$

### 1. Tamanho 1 para conferir

$2x + x \cdot 3 = 10$

### 2. Pela fórmula

$(2 + 3)x = 10$

### 3. Resposta

$x = 2$ ✓

A equação tem solução única quando nenhuma soma $\lambda_i(A) + \mu_j(B)$ é zero.

> [!sim] Grades
>
> A matriz de vizinhos em uma grade $n \times n$ (o calor em uma chapa) é $I \otimes T + T \otimes I$, com $T$ a da fila simples. Uma dimensão a mais, um Kronecker a mais. E nunca se monta a gigante: aplica-se $T$ nas linhas e depois nas colunas.

## Qubits

Um qubit é um vetor de 2 números. Dois juntos são $\vec{a} \otimes \vec{b}$, com 4. Dez, com 1.024. Cinquenta, com mais de um quatrilhão. É por isso que um computador comum não consegue imitar um quântico: a lista dobra a cada peça.

## Treine

**1.** $\begin{pmatrix} 1 & 0 \\ 0 & 1 \end{pmatrix} \otimes B$: como fica?

> [!resposta] Ver a resposta
>
> Duas cópias de $B$ na **diagonal**.

**2.** Tamanho de $(3 \times 2) \otimes (4 \times 5)$.

> [!resposta] Ver a resposta
>
> $12 \times 10$.

**3.** Autovalores $\{1, 2\}$ e $\{5, 7\}$. Os de $A \otimes B$?

> [!resposta] Ver a resposta
>
> $5, 7, 10, 14$.
