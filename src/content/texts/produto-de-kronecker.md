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

```conta
Os quatro blocos do exemplo
1 \cdot B = \begin{pmatrix} 5 & 6 \\ 7 & 8 \end{pmatrix} | em cima, à esquerda: o $a_{11} = 1$
2 \cdot B = \begin{pmatrix} 10 & 12 \\ 14 & 16 \end{pmatrix} | em cima, à direita: o $a_{12} = 2$
0 \cdot B = \begin{pmatrix} 0 & 0 \\ 0 & 0 \end{pmatrix} | embaixo, à esquerda: o $a_{21} = 0$
3 \cdot B = \begin{pmatrix} 15 & 18 \\ 21 & 24 \end{pmatrix} | embaixo, à direita: o $a_{22} = 3$
```

Um $m \times n$ com um $p \times q$ dá $mp \times nq$.

> [!nao] Não comuta
>
> $B \otimes A$ tem os mesmos números, embaralhados de outro jeito.

## A regra que resolve tudo

$$
(A \otimes B)(C \otimes D) = (AC) \otimes (BD)
$$

```conta
De onde vem a regra
\text{linha de blocos } i:\; (a_{i1}B \;\; a_{i2}B) | os blocos de $A \otimes B$
\text{coluna de blocos } k:\; (c_{1k}D,\; c_{2k}D) | os blocos de $C \otimes D$
a_{i1}B \cdot c_{1k}D + a_{i2}B \cdot c_{2k}D | multiplique em blocos, linha por coluna
= (a_{i1}c_{1k} + a_{i2}c_{2k})\,BD | os números saem para a frente
= (AC)_{ik}\,BD | o parêntese é a casa $(i, k)$ de $AC$: é o bloco de $AC \otimes BD$
```

Dela saem todas as outras:

| | |
| --- | --- |
| inversa | $A^{-1} \otimes B^{-1}$ |
| transposta | $A^T \otimes B^T$ |
| autovalores | todos os $\lambda_i\mu_j$ |
| traço | $\operatorname{tr}A \cdot \operatorname{tr}B$ |
| determinante | $(\det A)^{q}(\det B)^{p}$ |

(com $A$ de tamanho $p$ e $B$ de tamanho $q$).

```conta
As três principais, em uma linha cada
(A \otimes B)(A^{-1} \otimes B^{-1}) = I \otimes I = I | inversa: a regra junta $AA^{-1}$ e $BB^{-1}$
(A \otimes B)(\vec{v} \otimes \vec{w}) = A\vec{v} \otimes B\vec{w} | autovalores: use a regra com dois autovetores
= \lambda\vec{v} \otimes \mu\vec{w} = \lambda\mu\,(\vec{v} \otimes \vec{w}) | os números saem: o autovalor é o **produto**
\det = \prod \lambda_i\mu_j = (\det A)^{q}(\det B)^{p} | cada $\lambda_i$ aparece $q$ vezes, uma por $\mu_j$; cada $\mu_j$, $p$ vezes
```

**No exemplo:** $A$ é triangular, com autovalores $1$ e $3$, e $\det B = 5 \cdot 8 - 6 \cdot 7 = -2$. Então $\det(A \otimes B) = 3^2 \cdot (-2)^2 = 9 \cdot 4 = 36$. O traço também confere: $(1 + 3)(5 + 8) = 52$, e a diagonal da matriz grande soma $5 + 8 + 15 + 24 = 52$ ✓.

## Desenrolar uma matriz

$\operatorname{vec}(X)$ empilha as **colunas** de $X$ em uma lista só. Então:

$$
\operatorname{vec}(AXB) = (B^T \otimes A)\operatorname{vec}(X)
$$

```conta
Por que $B^T$ aparece
\text{coluna } j \text{ de } AXB = AX\,\vec{b}_j | a coluna $j$ do produto só usa a coluna $j$ de $B$
= A(b_{1j}\vec{x}_1 + b_{2j}\vec{x}_2) | $X$ vezes um vetor é uma mistura das colunas de $X$
= (b_{1j}A)\,\vec{x}_1 + (b_{2j}A)\,\vec{x}_2 | um bloco para cada coluna de $X$
\text{bloco } (j, k) = b_{kj}A | os índices de $b$ saem trocados: é $B^T \otimes A$
```

```conta
Com números
A = \begin{pmatrix} 1 & 1 \\ 0 & 1 \end{pmatrix}, \quad X = \begin{pmatrix} 1 & 2 \\ 3 & 4 \end{pmatrix}, \quad B = \begin{pmatrix} 1 & 0 \\ 2 & 1 \end{pmatrix} | as três matrizes
AX = \begin{pmatrix} 4 & 6 \\ 3 & 4 \end{pmatrix}, \quad AXB = \begin{pmatrix} 16 & 6 \\ 11 & 4 \end{pmatrix} | pelo caminho comum
B^T \otimes A = \begin{pmatrix} A & 2A \\ 0 & A \end{pmatrix} | porque $B^T$ tem linhas $(1, 2)$ e $(0, 1)$
A(1, 3) + 2A(2, 4) = (4, 3) + (12, 8) = (16, 11) | os blocos de cima, nas colunas de $X$: $(1, 3)$ e $(2, 4)$
A(2, 4) = (6, 4) | o bloco de baixo
(16, 11, 6, 4) = \operatorname{vec}(AXB) | as colunas de $AXB$, empilhadas: bateu
```

Uma [equação com matrizes](/conceitos/equacoes-com-matrizes) como $AX + XB = C$, que não se resolve isolando $X$, vira um sistema comum:

$$
(I \otimes A + B^T \otimes I)\operatorname{vec}(X) = \operatorname{vec}(C)
$$

Cada parcela é um caso da fórmula: $AX = AXI$ dá $I \otimes A$, e $XB = IXB$ dá $B^T \otimes I$.

### 1. Tamanho 1 para conferir

$2x + x \cdot 3 = 10$

### 2. Pela fórmula

$(2 + 3)x = 10$

### 3. Resposta

$x = 10 \div 5 = 2$ ✓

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
> $1 \cdot B$ nas duas casas da diagonal, e $0 \cdot B$ nas outras.
>
> $$
> \begin{pmatrix} B & 0 \\ 0 & B \end{pmatrix}
> $$
>
> Duas cópias de $B$ na **diagonal**.

**2.** Tamanho de $(3 \times 2) \otimes (4 \times 5)$.

> [!resposta] Ver a resposta
>
> Linhas: $3 \cdot 4 = 12$. Colunas: $2 \cdot 5 = 10$.
>
> Resultado: **$12 \times 10$**.

**3.** Autovalores $\{1, 2\}$ e $\{5, 7\}$. Os de $A \otimes B$?

> [!resposta] Ver a resposta
>
> Todos os produtos: $1 \cdot 5 = 5$, $1 \cdot 7 = 7$, $2 \cdot 5 = 10$, $2 \cdot 7 = 14$.
>
> São **$5, 7, 10, 14$**.
