> [!definicao]
>
> Um **bloco de Jordan** tem o autovalor na diagonal e números 1 logo acima:

$$
J = \begin{pmatrix} \lambda & 1 & 0 \\ 0 & \lambda & 1 \\ 0 & 0 & \lambda \end{pmatrix}
$$

Toda matriz quadrada (nos complexos) é $A = PJP^{-1}$, com blocos desses ao longo da diagonal.

> [!analogia] A escada rolante com degraus presos
>
> Em uma matriz diagonal, cada pessoa sobe sozinha. No bloco de Jordan, um puxa o outro pela mão: $\vec{v}_3$ puxa $\vec{v}_2$, que puxa $\vec{v}_1$, que não puxa ninguém. Não dá para soltar as mãos. Mas dá para saber exatamente **quem puxa quem**.

```figura
titulo: O bloco escorrega enquanto cresce
plano: -1 7 -1 4
altura: igual
controle: k 0 6 0 1
leitura: depois de {k} passos: ({2+k*1}, 2) no bloco com λ = 1
segmento neutro: -1 0 7 0
seta lilas: 0 0 1 0 | v₁ @ 1 -0.5
seta neutro: 0 0 0 2 | v₂ @ -0.5 1.8
seta ambar: 0 0 k 2
poligono verde: 0 0 1 0 k+1 2 k 2
```

## O que há em cada bloco

Um autovetor **verdadeiro**, e atrás dele uma corrente de **generalizados**:

$$
(A - \lambda I)\vec{v}_1 = \vec{0} \qquad (A - \lambda I)\vec{v}_2 = \vec{v}_1 \qquad (A - \lambda I)\vec{v}_3 = \vec{v}_2
$$

O número de blocos de $\lambda$ é a [multiplicidade geométrica](/conceitos/autoespacos-e-multiplicidade). A soma dos tamanhos é a algébrica. O maior tamanho é o expoente no [polinômio mínimo](/conceitos/polinomio-minimo).

## Passo a passo

**$A = \begin{pmatrix} 3 & 1 \\ -1 & 1 \end{pmatrix}$.**

### 1. Autovalor

$\lambda^2 - 4\lambda + 4 = 0$: $2$, duplo

### 2. Autovetor

$A - 2I = \begin{pmatrix} 1 & 1 \\ -1 & -1 \end{pmatrix}$: só $(1, -1)$

### 3. Generalizado

$(A - 2I)\vec{v}_2 = (1, -1)$: serve $(1, 0)$

### 4. Monte

$P = \begin{pmatrix} 1 & 1 \\ -1 & 0 \end{pmatrix}$, $J = \begin{pmatrix} 2 & 1 \\ 0 & 2 \end{pmatrix}$

> [!nao] A ordem na corrente
>
> O autovetor vem **antes** do generalizado. Trocados, o 1 aparece embaixo da diagonal.

## Potências

Separe $J = \lambda I + N$, com $N$ só os números 1. $N$ [se anula](/conceitos/matrizes-idempotentes-e-nilpotentes) quando elevada ao tamanho do bloco, e a conta para logo:

$$
\begin{pmatrix} \lambda & 1 \\ 0 & \lambda \end{pmatrix}^k = \begin{pmatrix} \lambda^k & k\lambda^{k-1} \\ 0 & \lambda^k \end{pmatrix}
$$

O fator $k$ é a assinatura. Com $\lambda = 1$, há crescimento **em linha reta**. Com $|\lambda| < 1$, primeiro pode crescer, e depois some: a exponencial ganha.

> [!sim] Onde você já viu isso
>
> Em [equações diferenciais](/conceitos/massa-mola-e-amortecimento), raiz dupla dá $e^{rt}$ **e** $te^{rt}$. Aquele $t$ solto, que o professor mandou decorar, é o $k$ do bloco de Jordan.

## Contar as possibilidades

Uma $3 \times 3$ só com $\lambda = 2$ tem três formas possíveis: três blocos de 1; um de 2 e um de 1; um de 3. Duas matrizes são [semelhantes](/conceitos/matrizes-semelhantes) se, e somente se, têm os **mesmos blocos**. É a classificação completa.

> [!nao] Bonita no papel, ruim no computador
>
> Mude um número na 15ª casa e o autovalor duplo vira dois simples: o 1 do bloco some. Como todo número no computador tem [arredondamento](/conceitos/erros-de-arredondamento), programas sérios não calculam Jordan. Usam a forma de Schur, $QTQ^*$, triangular.

## Treine

**1.** Quantos autovetores independentes tem um bloco $5 \times 5$?

> [!resposta] Ver a resposta
>
> **Um**.

**2.** $\lambda = 7$, algébrica 4, geométrica 3. Tamanhos dos blocos?

> [!resposta] Ver a resposta
>
> $2, 1, 1$.

**3.** $\begin{pmatrix} 3 & 1 \\ 0 & 3 \end{pmatrix}^4$.

> [!resposta] Ver a resposta
>
> $\begin{pmatrix} 81 & 108 \\ 0 & 81 \end{pmatrix}$.
