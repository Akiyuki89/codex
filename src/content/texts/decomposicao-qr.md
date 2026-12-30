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

$$
\begin{pmatrix} 3 & 7 \\ 4 & 1 \end{pmatrix} = \begin{pmatrix} 0,6 & 0,8 \\ 0,8 & -0,6 \end{pmatrix}\begin{pmatrix} 5 & 5 \\ 0 & 5 \end{pmatrix}
$$

> [!sim] R sem esforço
>
> Achada $Q$, basta $R = Q^TA$, porque $Q^TQ = I$. E é um bom teste: tem de sair com **zeros** embaixo da diagonal.

## Resolver um sistema

$A\vec{x} = \vec{b}$ vira $QR\vec{x} = \vec{b}$. Multiplique por $Q^T$:

$$
R\vec{x} = Q^T\vec{b}
$$

e suba a escada. **Para $\vec{b} = (10, 5)$:** $Q^T\vec{b} = (10, 5)$. Então $5y = 5$, $y = 1$, e $5x + 5 = 10$, $x = 1$. Confira: $3 + 7 = 10$, $4 + 1 = 5$ ✓.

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
> $\vec{q}_1 = (0, 1)$, $\vec{q}_2 = (1, 0)$, $R = \begin{pmatrix} 3 & 5 \\ 0 & 2 \end{pmatrix}$.

**2.** Se $A$ já é ortogonal, quem são $Q$ e $R$?

> [!resposta] Ver a resposta
>
> $Q = A$ e $R = I$.

**3.** A diagonal de $R$ é $2, 3, 0,5$. Quanto vale $|\det A|$?

> [!resposta] Ver a resposta
>
> $3$.
