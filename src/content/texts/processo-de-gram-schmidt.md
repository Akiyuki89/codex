> [!definicao]
>
> O processo de **Gram-Schmidt** transforma uma base qualquer $\vec{a}_1, \vec{a}_2, \dots$ em uma base **ortogonal** do mesmo espaço:

$$
\vec{u}_1 = \vec{a}_1 \qquad \vec{u}_2 = \vec{a}_2 - \frac{\langle \vec{a}_2, \vec{u}_1 \rangle}{\langle \vec{u}_1, \vec{u}_1 \rangle}\vec{u}_1
$$

e assim por diante, tirando de cada vetor a sombra em **todos** os anteriores.

> [!analogia] A estante torta
>
> A primeira tábua está pregada. A segunda foi encostada meio inclinada. O marceneiro não a joga fora: ele a **endireita** em relação à primeira. Depois pega a terceira e a põe no esquadro com as **duas**. Nenhuma tábua nova, só o esquadro.

```figura
titulo: Tire a sombra, sobra o ângulo reto
plano: -1 6 -1 4.4
altura: igual
passo: Dois vetores tortos.
seta verde: 0 0 4 0 | a₁ @ 3.6 -0.5
seta lilas: 0 0 3 3 | a₂ @ 3.3 3.4
passo: A sombra do segundo no primeiro.
seta verde: 0 0 4 0
seta lilas: 0 0 3 3 | a₂ @ 3.3 3.4
tracejado neutro: 3 3 3 0
seta erro: 0 0 3 0 | sombra @ 1.6 -0.5
passo: Tirando a sombra, sobra a parte perpendicular.
seta verde: 0 0 4 0 | u₁ @ 3.6 -0.5
seta neutro: 0 0 3 3
seta ambar: 0 0 0 3 | u₂ @ 0.5 2.6
passo: Divida pelo tamanho: base ortonormal.
seta verde: 0 0 1 0 | q₁ @ 1 -0.5
seta ambar: 0 0 0 1 | q₂ @ 0.5 1.2
```

## Com três vetores

**$\vec{a}_1 = (1, 1, 0)$, $\vec{a}_2 = (1, 0, 1)$, $\vec{a}_3 = (0, 1, 1)$.**

### 1. O primeiro

$\vec{u}_1 = (1, 1, 0)$

### 2. O segundo

$(1, 0, 1) - \frac{1}{2}(1, 1, 0) = \left(\frac{1}{2}, -\frac{1}{2}, 1\right)$

### 3. Limpe a fração

Use $\vec{u}_2 = (1, -1, 2)$

### 4. O terceiro

$(0, 1, 1) - \frac{1}{2}(1, 1, 0) - \frac{1}{6}(1, -1, 2) = \left(-\frac{2}{3}, \frac{2}{3}, \frac{2}{3}\right)$

Use $\vec{u}_3 = (-1, 1, 1)$. Confira os três pares: $1 - 1 = 0$, $-1 + 1 = 0$, $-1 - 1 + 2 = 0$ ✓.

Por fim, divida por $\sqrt{2}$, $\sqrt{6}$ e $\sqrt{3}$.

> [!sim] Multiplicar para fugir de fração pode
>
> Esticar um vetor não muda a direção dele, e portanto não estraga o ângulo reto. Deixe as raízes para o **fim**.

> [!nao] Sombra nos endireitados, não nos originais
>
> No terceiro passo, projete em $\vec{u}_1$ e $\vec{u}_2$, e não em $\vec{a}_1$ e $\vec{a}_2$. Os originais são tortos entre si, e a soma das sombras sairia [errada](/conceitos/projecao-ortogonal).

## Se sobrar zero

$\vec{u}_3 = \vec{0}$ significa que $\vec{a}_3$ já era [mistura](/conceitos/dependencia-linear) dos anteriores: toda ele era sombra. Descarte e siga. O processo serve também para **descobrir** dependências.

## A ordem importa

Começar por $\vec{a}_3$ daria outra base, igualmente boa. O primeiro da fila mantém a direção, e os outros se adaptam a ele. E há uma garantia a cada etapa: os $k$ primeiros $\vec{u}$ geram **o mesmo** que os $k$ primeiros $\vec{a}$.

## No computador

Com milhares de vetores e arredondamento, os últimos vão perdendo o ângulo reto. A versão **modificada** subtrai as sombras uma por uma, recalculando a cada vez, e erra bem menos. E, para trabalho sério, usam-se os [espelhos de Householder](/conceitos/reflexoes-de-householder).

## Em outros espaços

Só foram usados produtos internos, então funciona com [funções](/conceitos/produto-interno-de-funcoes). De $1, x, x^2, x^3, \dots$ em $[-1, 1]$ saem os polinômios de Legendre. Mude o peso ou o intervalo e saem outras famílias famosas: Hermite, Laguerre, Chebyshev.

## Treine

**1.** Ortogonalize $(3, 4)$ e $(5, 0)$.

> [!resposta] Ver a resposta
>
> $(5, 0) - \frac{15}{25}(3, 4) = (3,2;\; -2,4)$, na direção de $(4, -3)$.

**2.** Ortogonalize $(1, 0, 0)$, $(5, 2, 0)$, $(7, 8, 9)$ de cabeça.

> [!resposta] Ver a resposta
>
> $(1, 0, 0)$, $(0, 2, 0)$, $(0, 0, 9)$.

**3.** O que sai de $(1, 2)$ e $(3, 6)$?

> [!resposta] Ver a resposta
>
> O segundo vira **zero**: eram paralelos.
