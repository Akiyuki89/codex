> [!definicao]
>
> Se as colunas de $A$ são independentes, existe a **decomposição QR**:

$$
A = QR
$$

com $Q$ de colunas [ortonormais](/conceitos/bases-ortonormais) e $R$ **triangular superior**, com diagonal positiva.

> [!analogia] O prédio e a planta
>
> A mesma sala torta pode ser descrita assim: “eis um esquadro perfeito ($Q$), e eis as medidas de quanto andar em cada direção dele ($R$)”. A parte bonita e a parte das medidas ficam separadas.

```figura
titulo: As colunas de A nas setas de Q
plano: -1.6 5 -0.9 4.6
altura: igual
passo: As colunas de A.
seta verde: 0 0 3 4 | a₁ @ 2.5 4.3
seta lilas: 0 0 1 3.5 | a₂ @ 0.5 3.8
passo: Q: o esquadro. A primeira seta aponta para a₁.
seta neutro: 0 0 3 4
seta neutro: 0 0 1 3.5
seta ambar: 0 0 0.6 0.8 | q₁ @ 1.1 0.6
seta ambar: 0 0 -0.8 0.6 | q₂ @ -1.2 0.7
passo: R: quanto de cada. a₁ = 5·q₁. E a₂ = 3,4·q₁ + 1,3·q₂.
seta verde: 0 0 3 4 | 5 @ 2.6 3
seta lilas: 0 0 2.04 2.72
seta lilas: 2.04 2.72 1 3.5
seta neutro: 0 0 1 3.5
```

## Por que R é uma escada

$\vec{a}_1$ só usa $\vec{q}_1$. $\vec{a}_2$ usa $\vec{q}_1$ e $\vec{q}_2$. $\vec{a}_3$ usa os três. Cada coluna precisa de **um a mais** que a anterior, e o resto é zero. É o [Gram-Schmidt](/conceitos/processo-de-gram-schmidt) lido ao contrário.

```conta
O Gram-Schmidt, ao contrário
\vec{a}_1 = r_{11}\vec{q}_1 | $r_{11}$ é o tamanho de $\vec{a}_1$
r_{22}\vec{q}_2 = \vec{a}_2 - r_{12}\vec{q}_1 | o que sobra depois de tirar a sombra $r_{12} = \vec{a}_2 \cdot \vec{q}_1$
\vec{a}_2 = r_{12}\vec{q}_1 + r_{22}\vec{q}_2 | passe a sombra para o outro lado
A = (\vec{q}_1 \;\; \vec{q}_2)\begin{pmatrix} r_{11} & r_{12} \\ 0 & r_{22} \end{pmatrix} | cada coluna de $R$ é uma receita: por isso o **zero** embaixo
```

## Passo a passo

**$A = \begin{pmatrix} 3 & 7 \\ 4 & 1 \end{pmatrix}$.**

### 1. Primeira de Q

$(3, 4)$ mede 5: $\vec{q}_1 = (0,6;\; 0,8)$

### 2. Sombra da segunda

$(7, 1) \cdot \vec{q}_1 = 5$

### 3. O que sobra

$(7, 1) - 5(0,6;\; 0,8) = (4, -3)$, de tamanho 5

### 4. Segunda de Q

$\vec{q}_2 = (0,8;\; -0,6)$

---

$$
\begin{pmatrix} 3 & 7 \\ 4 & 1 \end{pmatrix} = \begin{pmatrix} 0,6 & 0,8 \\ 0,8 & -0,6 \end{pmatrix}\begin{pmatrix} 5 & 5 \\ 0 & 5 \end{pmatrix}
$$

```conta
As contas, uma a uma
\sqrt{3^2 + 4^2} = 5 | $r_{11}$: o tamanho da primeira coluna
7 \cdot 0,6 + 1 \cdot 0,8 = 4,2 + 0,8 = 5 | $r_{12}$: a sombra da segunda em $\vec{q}_1$
(7, 1) - (3, 4) = (4, -3) | tire $5\vec{q}_1 = (3, 4)$
\sqrt{4^2 + (-3)^2} = 5 | $r_{22}$: o tamanho do que sobrou
\frac{1}{5}(4, -3) = (0,8; \; -0,6) | $\vec{q}_2$
```

```conta
Multiplicar de volta
0,6 \cdot 5 + 0,8 \cdot 0 = 3 | linha 1 com coluna 1
0,6 \cdot 5 + 0,8 \cdot 5 = 7 | linha 1 com coluna 2
0,8 \cdot 5 - 0,6 \cdot 0 = 4 | linha 2 com coluna 1
0,8 \cdot 5 - 0,6 \cdot 5 = 1 | linha 2 com coluna 2: é a matriz $A$
```

> [!sim] R sem esforço
>
> Achada $Q$, faça $R = Q^TA$: de $A = QR$ vem $Q^TA = Q^TQR = R$. E é um bom teste: tem de sair com **zeros** embaixo da diagonal. Aqui, $0,8 \cdot 3 - 0,6 \cdot 4 = 2,4 - 2,4 = 0$ ✓.

## Resolver um sistema

$A\vec{x} = \vec{b}$ vira $QR\vec{x} = \vec{b}$. Multiplique por $Q^T$:

$$
R\vec{x} = Q^T\vec{b}
$$

e suba a escada.

```conta
Resolver $A\vec{x} = (10, 5)$
0,6 \cdot 10 + 0,8 \cdot 5 = 10 | primeira casa de $Q^T\vec{b}$: a coluna 1 de $Q$ com $\vec{b}$
0,8 \cdot 10 - 0,6 \cdot 5 = 5 | segunda casa
5x + 5y = 10 \quad 5y = 5 | o sistema $R\vec{x} = Q^T\vec{b}$: já é uma escada
y = 1 | a linha de baixo
5x + 5 = 10 \;\Rightarrow\; x = 1 | suba para a de cima
3 + 7 = 10 \quad 4 + 1 = 5 | confira no sistema original
```

## LU ou QR?

| | [LU](/conceitos/decomposicao-lu) | QR |
| --- | --- | --- |
| Contas | menos | o dobro |
| Erros | pode crescer | quase não cresce |
| Matriz | quadrada | pode ser alta |

A alta, com mais linhas que colunas, é o caso dos [mínimos quadrados](/conceitos/minimos-quadrados). Lá, a QR brilha: evita montar $A^TA$, que piora os erros de arredondamento.

> [!nao] Q pode não ser quadrada
>
> Se $A$ é $100 \times 3$, a versão econômica tem $Q$ de $100 \times 3$ e $R$ de $3 \times 3$. Vale $Q^TQ = I$, mas não $QQ^T = I$.

## O determinante, de graça

$|\det A| = |\det Q|\,|\det R| = $ produto da diagonal de $R$. No exemplo, 25. E de fato $3 - 28 = -25$ ✓. A diagonal de $R$ são as **alturas** da caixa, uma por dimensão.

## Treine

**1.** QR de $\begin{pmatrix} 0 & 2 \\ 3 & 5 \end{pmatrix}$.

> [!resposta] Ver a resposta
>
> A coluna 1, $(0, 3)$, mede 3: $\vec{q}_1 = (0, 1)$.
>
> Sombra da coluna 2: $(2, 5) \cdot (0, 1) = 5$. Sobra $(2, 5) - 5(0, 1) = (2, 0)$, de tamanho 2: $\vec{q}_2 = (1, 0)$.
>
> $$
> R = \begin{pmatrix} 3 & 5 \\ 0 & 2 \end{pmatrix}
> $$

**2.** Se $A$ já é ortogonal, quem são $Q$ e $R$?

> [!resposta] Ver a resposta
>
> As colunas já medem 1 e já são perpendiculares: $Q = A$.
>
> Então $R = Q^TA = A^TA = I$.

**3.** A diagonal de $R$ é $2, 3, 0,5$. Quanto vale $|\det A|$?

> [!resposta] Ver a resposta
>
> $|\det Q| = 1$, e sobra o produto da diagonal de $R$: $2 \cdot 3 \cdot 0,5 = 3$.
