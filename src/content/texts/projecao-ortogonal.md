> [!definicao]
>
> A **projeção ortogonal** de $\vec{b}$ em um subespaço $U$ é o vetor $\vec{p}$ de $U$ tal que o **erro** $\vec{b} - \vec{p}$ é perpendicular a $U$. É também o ponto de $U$ **mais próximo** de $\vec{b}$.

> [!analogia] O helicóptero e o campo
>
> O helicóptero está no ar e quer pousar no campo pelo caminho mais curto. Desce **a prumo**. Qualquer outro ponto do campo fica mais longe: o caminho até ele seria a hipotenusa. O ponto do pouso é a projeção, e a altura é o erro.

```figura
titulo: A prumo é o mais curto
plano: -3.8 4 -2.4 3.6
altura: igual
eixos: nenhum
controle: a -1.5 1.8 -1 0.1
controle: c -1.5 1.8 1.6 0.1
leitura: distância até o ponto escolhido = {raiz((a-0.4)^2+(c-0.8)^2+4)}   a menor é 2, em (0.4, 0.8)
superficie3 neutro: u v 0 -2.3 2.3 -2.3 2.3
ponto3 lilas: 0.4 0.8 2
tracejado3 neutro: 0.4 0.8 2 0.4 0.8 0
ponto3 verde: 0.4 0.8 0
segmento3 ambar: 0.4 0.8 2 a c 0
ponto3 ambar: a c 0
```

## Com base ortogonal: some as sombras

$$
\vec{p} = \frac{\langle \vec{b}, \vec{u}_1 \rangle}{\langle \vec{u}_1, \vec{u}_1 \rangle}\vec{u}_1 + \frac{\langle \vec{b}, \vec{u}_2 \rangle}{\langle \vec{u}_2, \vec{u}_2 \rangle}\vec{u}_2
$$

**$\vec{b} = (3, 4, 5)$ no plano de $\vec{u}_1 = (1, 1, 0)$ e $\vec{u}_2 = (1, -1, 1)$.**

### 1. São ortogonais?

$1 - 1 + 0 = 0$ ✓

### 2. Primeira

$\frac{7}{2}(1, 1, 0)$

### 3. Segunda

$\frac{4}{3}(1, -1, 1)$

### 4. Some

$\left(\frac{29}{6}, \frac{13}{6}, \frac{4}{3}\right)$

Confira o erro: ele é perpendicular aos dois.

> [!nao] Só some se forem ortogonais
>
> Com $\vec{u}_1 = (1, 0)$ e $\vec{u}_2 = (1, 1)$, a projeção de $(2, 1)$ no plano inteiro é ela mesma. Somando as sombras sairia $(2, 0) + (1,5;\; 1,5) = (3,5;\; 1,5)$. Errado: a parte comum foi contada duas vezes.

## Sem base ortogonal: equações normais

Ponha a base nas colunas de $A$. Então $\vec{p} = A\hat{x}$, e o erro é perpendicular a todas as colunas:

$$
A^T(\vec{b} - A\hat{x}) = \vec{0} \;\Rightarrow\; A^TA\,\hat{x} = A^T\vec{b}
$$

Resolva para $\hat{x}$ e multiplique por $A$. De uma vez:

$$
P = A(A^TA)^{-1}A^T
$$

Se as colunas forem ortonormais, $A^TA = I$ e sobra $P = QQ^T$. Muito mais limpo.

## Por que é o mais próximo

Seja $\vec{q}$ outro ponto de $U$. Então $\vec{b} - \vec{q} = (\vec{b} - \vec{p}) + (\vec{p} - \vec{q})$. O primeiro é perpendicular a $U$, o segundo está **em** $U$. [Pitágoras](/conceitos/vetores-ortogonais):

$$
\lVert \vec{b} - \vec{q} \rVert^2 = \lVert \vec{b} - \vec{p} \rVert^2 + \lVert \vec{p} - \vec{q} \rVert^2 \geq \lVert \vec{b} - \vec{p} \rVert^2
$$

Vale em **qualquer** espaço com produto interno. Projetar uma função nas ondas simples dá a melhor aproximação por ondas: [Fourier](/conceitos/produto-interno-de-funcoes).

## As marcas de uma projeção ortogonal

$P^2 = P$ e $P^T = P$. O complemento é $I - P$, que projeta em [$U^\perp$](/conceitos/complemento-ortogonal). O traço de $P$ é a **dimensão** de $U$.

> [!sim] Pelo lado mais curto
>
> Projetar em um plano de 3D pede dois vetores. Projetar na **normal** pede um. Calcule a parte normal e subtraia: $\vec{p} = \vec{b} - (\vec{b} \cdot \hat{n})\hat{n}$.

## Treine

**1.** Projete $(5, 2, 7)$ no plano $xy$.

> [!resposta] Ver a resposta
>
> $(5, 2, 0)$.

**2.** Projete $(1, 2, 3)$ no plano $x + y + z = 0$.

> [!resposta] Ver a resposta
>
> Parte normal: $\frac{6}{3}(1, 1, 1)$. Sobra $(-1, 0, 1)$.

**3.** $\vec{b}$ já está em $U$. Projeção?

> [!resposta] Ver a resposta
>
> O próprio $\vec{b}$: erro zero.
