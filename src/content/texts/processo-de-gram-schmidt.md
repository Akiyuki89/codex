> [!definicao]
>
> O processo de **Gram-Schmidt** transforma uma base qualquer $\vec{a}_1, \vec{a}_2, \dots$ em uma base **ortogonal** do mesmo espaço:

$$
\vec{u}_1 = \vec{a}_1 \qquad \vec{u}_2 = \vec{a}_2 - \frac{\langle \vec{a}_2, \vec{u}_1 \rangle}{\langle \vec{u}_1, \vec{u}_1 \rangle}\vec{u}_1
$$

e assim por diante, tirando de cada vetor a sombra em **todos** os anteriores.

```conta
Por que o que sobra é perpendicular
t = \frac{\langle \vec{a}_2, \vec{u}_1 \rangle}{\langle \vec{u}_1, \vec{u}_1 \rangle} | dê nome à fração da sombra
\langle \vec{u}_2, \vec{u}_1 \rangle = \langle \vec{a}_2 - t\vec{u}_1, \; \vec{u}_1 \rangle | o encontro dos dois vetores prontos
= \langle \vec{a}_2, \vec{u}_1 \rangle - t\langle \vec{u}_1, \vec{u}_1 \rangle | linearidade
= \langle \vec{a}_2, \vec{u}_1 \rangle - \langle \vec{a}_2, \vec{u}_1 \rangle = 0 | o $t$ foi escolhido para isto: **zero**
```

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

---

```conta
A conta do segundo
\vec{a}_2 \cdot \vec{u}_1 = 1 + 0 + 0 = 1 \quad \vec{u}_1 \cdot \vec{u}_1 = 2 | a fração da sombra é $\frac{1}{2}$
\frac{1}{2}(1, 1, 0) = \left(\frac{1}{2}, \frac{1}{2}, 0\right) | a sombra
(1, 0, 1) - \left(\frac{1}{2}, \frac{1}{2}, 0\right) = \left(\frac{1}{2}, -\frac{1}{2}, 1\right) | tire a sombra
2\left(\frac{1}{2}, -\frac{1}{2}, 1\right) = (1, -1, 2) | o dobro tem a mesma direção, sem fração
```

```conta
A conta do terceiro
\vec{a}_3 \cdot \vec{u}_1 = 0 + 1 + 0 = 1 | fração: $\frac{1}{2}$
\vec{a}_3 \cdot \vec{u}_2 = 0 - 1 + 2 = 1 \quad \vec{u}_2 \cdot \vec{u}_2 = 6 | fração: $\frac{1}{6}$
0 - \frac{1}{2} - \frac{1}{6} = -\frac{4}{6} = -\frac{2}{3} | primeira casa: tire as duas sombras
1 - \frac{1}{2} + \frac{1}{6} = \frac{4}{6} = \frac{2}{3} | segunda casa
1 - 0 - \frac{2}{6} = \frac{4}{6} = \frac{2}{3} | terceira casa
\frac{3}{2}\left(-\frac{2}{3}, \frac{2}{3}, \frac{2}{3}\right) = (-1, 1, 1) | limpe a fração
```

Por fim, divida por $\sqrt{2}$, $\sqrt{6}$ e $\sqrt{3}$.

```conta
Os tamanhos e a base pronta
1 + 1 + 0 = 2 \quad 1 + 1 + 4 = 6 \quad 1 + 1 + 1 = 3 | cada vetor com ele mesmo
\vec{q}_1 = \frac{1}{\sqrt{2}}(1, 1, 0) | divida o primeiro
\vec{q}_2 = \frac{1}{\sqrt{6}}(1, -1, 2) | o segundo
\vec{q}_3 = \frac{1}{\sqrt{3}}(-1, 1, 1) | o terceiro: base **ortonormal**
```

> [!sim] Multiplicar para fugir de fração pode
>
> Esticar um vetor não muda a direção dele, e portanto não estraga o ângulo reto. Deixe as raízes para o **fim**.

> [!nao] Sombra nos endireitados, não nos originais
>
> No terceiro passo, projete em $\vec{u}_1$ e $\vec{u}_2$, e não em $\vec{a}_1$ e $\vec{a}_2$. Os originais são tortos entre si, e a soma das sombras sairia [errada](/conceitos/projecao-ortogonal).

## Se sobrar zero

$\vec{u}_3 = \vec{0}$ significa que $\vec{a}_3$ já era [mistura](/conceitos/dependencia-linear) dos anteriores: todo ele era sombra. Descarte e siga. O processo serve também para **descobrir** dependências.

```conta
Trocando o terceiro por $(2, 1, 1)$
\vec{u}_1 = (1, 1, 0) \quad \vec{u}_2 = (1, -1, 2) | os dois primeiros, como antes
\frac{2 + 1 + 0}{2} = \frac{3}{2} \quad \frac{2 - 1 + 2}{6} = \frac{1}{2} | as duas frações
\frac{3}{2}(1, 1, 0) + \frac{1}{2}(1, -1, 2) = (2, 1, 1) | as sombras somadas dão o vetor inteiro
(2, 1, 1) - (2, 1, 1) = (0, 0, 0) | sobrou nada: $(2, 1, 1) = \vec{a}_1 + \vec{a}_2$, era mistura
```

## A ordem importa

Começar por $\vec{a}_3$ daria outra base, igualmente boa. O primeiro da fila mantém a direção, e os outros se adaptam a ele. E há uma garantia a cada etapa: os $k$ primeiros $\vec{u}$ geram **o mesmo** que os $k$ primeiros $\vec{a}$.

O motivo da garantia: $\vec{u}_2 = \vec{a}_2 - t\vec{a}_1$ é mistura dos $\vec{a}$, e $\vec{a}_2 = \vec{u}_2 + t\vec{u}_1$ é mistura dos $\vec{u}$. Cada lado alcança o outro.

## No computador

Com milhares de vetores e arredondamento, os últimos vão perdendo o ângulo reto. A versão **modificada** subtrai as sombras uma por uma, recalculando a cada vez, e erra bem menos. E, para trabalho sério, usam-se os [espelhos de Householder](/conceitos/reflexoes-de-householder).

## Em outros espaços

Só foram usados produtos internos, então funciona com [funções](/conceitos/produto-interno-de-funcoes). De $1, x, x^2, x^3, \dots$ em $[-1, 1]$ saem os polinômios de Legendre. Mude o peso ou o intervalo e saem outras famílias famosas: Hermite, Laguerre, Chebyshev.

```conta
O quarto polinômio de Legendre
\int_{-1}^{1} x^3 \cdot x\,dx = \frac{2}{5} \quad \int_{-1}^{1} x^2\,dx = \frac{2}{3} | a sombra de $x^3$ em $x$: as duas integrais
\frac{2/5}{2/3} = \frac{2}{5} \cdot \frac{3}{2} = \frac{3}{5} | a fração
\int_{-1}^{1} x^3\,dx = 0 \quad \int_{-1}^{1} x^3\left(x^2 - \frac{1}{3}\right)dx = 0 | em $1$ e em $x^2 - \frac{1}{3}$ não há sombra: são pares, e $x^3$ é ímpar
x^3 - \frac{3}{5}x | tire a única sombra
```

## Treine

**1.** Ortogonalize $(3, 4)$ e $(5, 0)$.

> [!resposta] Ver a resposta
>
> Fração: $\frac{5 \cdot 3 + 0 \cdot 4}{9 + 16} = \frac{15}{25} = 0,6$.
>
> $(5, 0) - 0,6(3, 4) = (5 - 1,8;\; 0 - 2,4) = (3,2;\; -2,4)$, na direção de $(4, -3)$.
>
> Confira: $3 \cdot 4 + 4 \cdot (-3) = 0$ ✓.

**2.** Ortogonalize $(1, 0, 0)$, $(5, 2, 0)$, $(7, 8, 9)$ de cabeça.

> [!resposta] Ver a resposta
>
> O primeiro fica: $(1, 0, 0)$.
>
> Do segundo, tire a sombra no eixo $x$: $(5, 2, 0) - (5, 0, 0) = (0, 2, 0)$.
>
> Do terceiro, tire as duas: $(7, 8, 9) - (7, 0, 0) - (0, 8, 0) = (0, 0, 9)$.

**3.** O que sai de $(1, 2)$ e $(3, 6)$?

> [!resposta] Ver a resposta
>
> Fração: $\frac{3 \cdot 1 + 6 \cdot 2}{1 + 4} = \frac{15}{5} = 3$.
>
> $(3, 6) - 3(1, 2) = (0, 0)$.
>
> O segundo vira **zero**: eram paralelos.
