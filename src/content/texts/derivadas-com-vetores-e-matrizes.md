> [!definicao]
>
> Se $f$ recebe um vetor e devolve um número, a derivada $\frac{\partial f}{\partial \vec{x}}$ é o vetor das derivadas em cada letra: o [gradiente](/conceitos/gradiente-de-uma-funcao). Se $f$ recebe uma matriz, a derivada é uma **matriz do mesmo formato**.

> [!analogia] Mexer em todos os botões da mesa
>
> A mesa de som tem 40 botões e um só volume no final. A pergunta é: se eu mexer **um pouquinho** em cada um, quanto o volume muda? A resposta é uma lista de 40 números, arrumada do mesmo jeito que os botões. Derivar por uma matriz é ter os botões em uma grade.

```figura
titulo: O gradiente de uma tigela é 2Ax
plano: -3.4 3.4 -2.8 2.8
altura: igual
controle: x -2.4 2.4 1.4 0.1
controle: y -2 2 0.9 0.1
leitura: em ({x}, {y}): f = {2*x^2+2*x*y+2*y^2}, gradiente ({4*x+2*y}, {2*x+4*y})
nivel neutro: 2*x^2+2*x*y+2*y^2 1
nivel neutro: 2*x^2+2*x*y+2*y^2 4
nivel neutro: 2*x^2+2*x*y+2*y^2 9
ponto ambar: x y
seta verde: x y x+0.15*(4*x+2*y) y+0.15*(2*x+4*y)
```

## As fórmulas que valem decorar

| Função | Derivada |
| --- | --- |
| $\vec{a} \cdot \vec{x}$ | $\vec{a}$ |
| $\vec{x}^{\,T}A\vec{x}$ | $(A + A^T)\vec{x}$ |
| idem, $A$ simétrica | $2A\vec{x}$ |
| $\lVert \vec{x} \rVert^2$ | $2\vec{x}$ |
| $\lVert A\vec{x} - \vec{b} \rVert^2$ | $2A^T(A\vec{x} - \vec{b})$ |

Leia com $n = 1$: $ax \to a$, $ax^2 \to 2ax$, $(ax - b)^2 \to 2a(ax - b)$. São as [derivadas de sempre](/conceitos/propriedades-das-derivadas), com a transposta no lugar certo.

```conta
A primeira linha da tabela
\vec{a} \cdot \vec{x} = a_1x_1 + a_2x_2 | abra o produto escalar
\frac{\partial}{\partial x_1} = a_1, \quad \frac{\partial}{\partial x_2} = a_2 | em cada derivada, a outra parcela é constante e some
\nabla = (a_1, a_2) = \vec{a} | empilhe as duas
```

## De onde vem a segunda

```conta
A forma quadrática, com letras
A = \begin{pmatrix} a & b \\ c & d \end{pmatrix} | sem exigir simetria
\vec{x}^{\,T}A\vec{x} = ax^2 + (b + c)xy + dy^2 | as duas casas de fora se juntam no $xy$
\frac{\partial}{\partial x} = 2ax + (b + c)y | $y$ é constante
\frac{\partial}{\partial y} = (b + c)x + 2dy | $x$ é constante
\nabla = \begin{pmatrix} 2a & b + c \\ b + c & 2d \end{pmatrix}\begin{pmatrix} x \\ y \end{pmatrix} | arrume como matriz vezes vetor
= (A + A^T)\vec{x} | some $A$ com a transposta: é essa matriz; se $A$ é simétrica, dá $2A\vec{x}$
```

Agora com números.

**$f = 3x^2 + 4xy + 5y^2$.**

### 1. Derive letra por letra

$6x + 4y$ e $4x + 10y$

### 2. Como matriz

$\begin{pmatrix} 6 & 4 \\ 4 & 10 \end{pmatrix}\begin{pmatrix} x \\ y \end{pmatrix}$

### 3. Compare

é $2A$, com $A = \begin{pmatrix} 3 & 2 \\ 2 & 5 \end{pmatrix}$ ✓

## Mínimos quadrados em três linhas

Minimizar $\lVert A\vec{x} - \vec{b} \rVert^2$: derivada zero.

```conta
A derivada do erro ao quadrado
\lVert A\vec{x} - \vec{b}\rVert^2 = \vec{x}^{\,T}A^TA\vec{x} - 2(A^T\vec{b}) \cdot \vec{x} + \vec{b} \cdot \vec{b} | abra o quadrado, como $(p - q)^2$
\nabla(\vec{x}^{\,T}A^TA\vec{x}) = 2A^TA\vec{x} | segunda fórmula: $A^TA$ é sempre simétrica
\nabla(2(A^T\vec{b}) \cdot \vec{x}) = 2A^T\vec{b} | primeira fórmula, com $\vec{a} = 2A^T\vec{b}$
\nabla = 2A^TA\vec{x} - 2A^T\vec{b} | o $\vec{b} \cdot \vec{b}$ é constante: derivada zero
= 2A^T(A\vec{x} - \vec{b}) | ponha $2A^T$ em evidência
```

$$
2A^T(A\vec{x} - \vec{b}) = \vec{0} \;\Rightarrow\; A^TA\vec{x} = A^T\vec{b}
$$

```conta
Confira com uma letra só: $x = 1$ e $2x = 3$
f = (x - 1)^2 + (2x - 3)^2 | a soma dos erros ao quadrado
f' = 2(x - 1) + 4(2x - 3) | regra da cadeia em cada um
= 10x - 14 = 0 \Rightarrow x = 1,4 | derivada zero
A^TA = 1 + 4 = 5, \quad A^T\vec{b} = 1 + 6 = 7 | pela fórmula, com $A = (1, 2)$ em pé e $\vec{b} = (1, 3)$
5x = 7 \Rightarrow x = 1,4 | o mesmo resultado
```

As [equações normais](/conceitos/minimos-quadrados), agora sem desenho. Com a multa $\lambda\lVert \vec{x} \rVert^2$, soma-se $2\lambda\vec{x}$, e sai a [ridge](/conceitos/regularizacao-de-minimos-quadrados).

> [!sim] O truque do formato
>
> Não lembra se é $A$ ou $A^T$, de que lado? Escreva os tamanhos. $\vec{x}$ é $n \times 1$, então a derivada é $n \times 1$. Com $A$ de $m \times n$ e o erro de $m \times 1$, só $A^T(\dots)$ encaixa.

## Derivar por uma matriz

| Função | Derivada em $X$ |
| --- | --- |
| $\operatorname{tr}(AX)$ | $A^T$ |
| $\vec{a}^{\,T}X\vec{b}$ | $\vec{a}\,\vec{b}^{\,T}$ |
| $\operatorname{tr}(X^TX)$ | $2X$ |
| $\ln\det X$ | $(X^{-1})^T$ |

```conta
A primeira e a terceira
\operatorname{tr}(AX) = \sum a_{ij}x_{ji} | o traço, aberto
\frac{\partial}{\partial x_{ji}} = a_{ij} | só uma parcela tem essa letra
\text{casa } (j, i) \text{ vale } a_{ij} | índices trocados: a resposta é $A^T$
\operatorname{tr}(X^TX) = \sum x_{ij}^2 | o traço soma os quadrados de todas as casas
\frac{\partial}{\partial x_{ij}} = 2x_{ij} | derivada de um quadrado: a resposta é $2X$
```

A segunda é a mais usada em inteligência artificial. **Confira em uma casa:** $\vec{a}^{\,T}X\vec{b} = \sum a_ix_{ij}b_j$. A derivada por $x_{23}$ é $a_2b_3$, que é a casa $(2, 3)$ de $\vec{a}\,\vec{b}^{\,T}$ ✓.

A última: perto da identidade, $\det(I + tE) \approx 1 + t\operatorname{tr}(E)$. A derivada do determinante é o [traço](/conceitos/traco-de-uma-matriz).

```conta
A última, em 2×2
X = \begin{pmatrix} x & y \\ z & w \end{pmatrix}, \quad \det X = xw - yz | uma letra para cada casa
\frac{\partial \ln\det X}{\partial x} = \frac{w}{\det X} | derivada do logaritmo: a de dentro sobre ela mesma
\frac{\partial \ln\det X}{\partial y} = \frac{-z}{\det X} | agora em $y$: o $xw$ é constante
\frac{1}{\det X}\begin{pmatrix} w & -z \\ -y & x \end{pmatrix} | as quatro derivadas, cada uma no lugar da sua letra
= (X^{-1})^T | a inversa é $\frac{1}{\det X}\begin{pmatrix} w & -y \\ -z & x \end{pmatrix}$: falta transpor
```

> [!nao] Dois costumes de arrumação
>
> Alguns livros escrevem a derivada como linha, outros como coluna. As fórmulas saem transpostas de um para o outro. Antes de copiar uma fórmula, veja qual costume o livro usa. Aqui, o gradiente é **coluna**.

## Vetor por vetor

Se a saída também é um vetor, a derivada é a [matriz jacobiana](/conceitos/jacobiano), com $\frac{\partial y_i}{\partial x_j}$ na casa $(i, j)$. Para $\vec{y} = A\vec{x}$, é a própria $A$. Claro: a melhor aproximação linear de algo linear é ele mesmo.

## Conferir no computador

Mexa uma letra em $h = 0,00001$, calcule $\frac{f(\vec{x} + h\vec{e}_i) - f(\vec{x} - h\vec{e}_i)}{2h}$ e compare com a sua fórmula. Quem treina modelos faz isso sempre que inventa uma peça nova.

## Treine

**1.** Gradiente de $5x - 2y + 7z$.

> [!resposta] Ver a resposta
>
> A derivada em cada letra é o coeficiente dela: $5$, $-2$ e $7$.
>
> Gradiente: **$(5, -2, 7)$**.

**2.** Gradiente de $\vec{x}^{\,T}\begin{pmatrix} 1 & 0 \\ 0 & 4 \end{pmatrix}\vec{x}$ em $(3, 1)$.

> [!resposta] Ver a resposta
>
> A matriz é simétrica: use $2A\vec{x}$.
>
> $A(3, 1) = (3, 4)$.
>
> $2(3, 4) =$ **$(6, 8)$**.
>
> Confira: $f = x^2 + 4y^2$, com derivadas $2x = 6$ e $8y = 8$.

**3.** Mínimo de $\frac{1}{2}\vec{x}^{\,T}A\vec{x} - \vec{b} \cdot \vec{x}$, com $A$ positiva definida.

> [!resposta] Ver a resposta
>
> A derivada de $\frac{1}{2}\vec{x}^{\,T}A\vec{x}$ é $A\vec{x}$, e a de $\vec{b} \cdot \vec{x}$ é $\vec{b}$.
>
> $A\vec{x} - \vec{b} = \vec{0}$: o mínimo está na solução de **$A\vec{x} = \vec{b}$**.
