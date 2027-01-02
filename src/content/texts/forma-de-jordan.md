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

```conta
De onde vêm os números 1
(A - \lambda I)\vec{v}_2 = \vec{v}_1 | a corrente, no segundo elo
A\vec{v}_2 = \vec{v}_1 + \lambda\vec{v}_2 | passe o $\lambda\vec{v}_2$ para o outro lado
(1, \; \lambda, \; 0) | as coordenadas de $A\vec{v}_2$ na base da corrente: a **coluna 2** do bloco
A\vec{v}_1 = \lambda\vec{v}_1 \;\to\; (\lambda, \; 0, \; 0) | a coluna 1, do autovetor verdadeiro
A\vec{v}_3 = \vec{v}_2 + \lambda\vec{v}_3 \;\to\; (0, \; 1, \; \lambda) | a coluna 3
```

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

---

```conta
As contas de cada etapa
3 + 1 = 4 \quad 3 \cdot 1 - 1 \cdot (-1) = 4 | traço e determinante
\lambda^2 - 4\lambda + 4 = (\lambda - 2)^2 | o 2 é duplo
x + y = 0 \;\Rightarrow\; (1, -1) | o autoespaço: uma condição, uma direção
x + y = 1 | agora $(A - 2I)\vec{v}_2 = (1, -1)$: a linha 2 diz o mesmo
x = 1, \; y = 0 \;\Rightarrow\; \vec{v}_2 = (1, 0) | escolha o mais curto que serve
```

```conta
Conferir $AP = PJ$
\begin{pmatrix} 3 & 1 \\ -1 & 1 \end{pmatrix}\begin{pmatrix} 1 & 1 \\ -1 & 0 \end{pmatrix} = \begin{pmatrix} 2 & 3 \\ -2 & -1 \end{pmatrix} | $AP$: $3 - 1$ e $3$; embaixo, $-1 - 1$ e $-1$
\begin{pmatrix} 1 & 1 \\ -1 & 0 \end{pmatrix}\begin{pmatrix} 2 & 1 \\ 0 & 2 \end{pmatrix} = \begin{pmatrix} 2 & 3 \\ -2 & -1 \end{pmatrix} | $PJ$: $2$ e $1 + 2$; embaixo, $-2$ e $-1$
A = PJP^{-1} | iguais, e $\det P = 0 + 1 = 1$: $P$ tem inversa
```

> [!nao] A ordem na corrente
>
> O autovetor vem **antes** do generalizado. Trocados, o 1 aparece embaixo da diagonal.

## Potências

Separe $J = \lambda I + N$, com $N$ só os números 1. $N$ [se anula](/conceitos/matrizes-idempotentes-e-nilpotentes) quando elevada ao tamanho do bloco, e a conta para logo:

$$
\begin{pmatrix} \lambda & 1 \\ 0 & \lambda \end{pmatrix}^k = \begin{pmatrix} \lambda^k & k\lambda^{k-1} \\ 0 & \lambda^k \end{pmatrix}
$$

```conta
Por que aparece o $k$
(\lambda I + N)^k = \lambda^kI + k\lambda^{k-1}N + \dots | o binômio de Newton: $I$ e $N$ comutam
N^2 = 0 | em um bloco de tamanho 2, tudo depois do segundo termo some
\lambda^k\begin{pmatrix} 1 & 0 \\ 0 & 1 \end{pmatrix} + k\lambda^{k-1}\begin{pmatrix} 0 & 1 \\ 0 & 0 \end{pmatrix} | sobram dois termos
\begin{pmatrix} 2 & 1 \\ 0 & 2 \end{pmatrix}^5 = \begin{pmatrix} 32 & 80 \\ 0 & 32 \end{pmatrix} | com $\lambda = 2$ e $k = 5$: $2^5 = 32$ e $5 \cdot 2^4 = 80$
```

O fator $k$ é a assinatura. Com $\lambda = 1$, há crescimento **em linha reta**. Com $|\lambda| < 1$, primeiro pode crescer, e depois some: a exponencial ganha.

```conta
$A^5$ no exemplo do passo a passo
A = 2I + N | com $N = A - 2I$, que também se anula ao quadrado
N = \begin{pmatrix} 1 & 1 \\ -1 & -1 \end{pmatrix} | as linhas de $A - 2I$
A^5 = 32I + 80N | os mesmos coeficientes do bloco
= \begin{pmatrix} 112 & 80 \\ -80 & -48 \end{pmatrix} | $32 + 80$, $80$; embaixo, $-80$ e $32 - 80$
```

> [!sim] Onde você já viu isso
>
> Em [equações diferenciais](/conceitos/massa-mola-e-amortecimento), raiz dupla dá $e^{rt}$ **e** $te^{rt}$. Aquele $t$ solto, que o professor mandou decorar, é o $k$ do bloco de Jordan.

## Contar as possibilidades

Uma $3 \times 3$ só com $\lambda = 2$ tem três formas possíveis: três blocos de 1; um de 2 e um de 1; um de 3. Duas matrizes são [semelhantes](/conceitos/matrizes-semelhantes) se, e somente se, têm os **mesmos blocos**. É a classificação completa.

**Exemplo:** $A = \begin{pmatrix} 2 & 0 & 0 \\ 1 & 3 & 1 \\ 0 & 2 & 4 \end{pmatrix}$ tem $p(\lambda) = -(\lambda - 2)^2(\lambda - 5)$, e vimos em [quando dá para diagonalizar](/conceitos/quando-da-para-diagonalizar) que o 2 tem uma direção só.

```conta
Achar a forma de Jordan dela
(0, 1, -1) | o autovetor de 2
(A - 2I)\vec{v}_2 = (0, 1, -1) | procure o generalizado
x + y + z = 1 \quad 2y + 2z = -1 | as linhas 2 e 3 de $A - 2I$
y + z = -\frac{1}{2} \;\Rightarrow\; x = \frac{3}{2} | da segunda, e volte na primeira
\vec{v}_2 = \left(\frac{3}{2}, -\frac{1}{2}, 0\right) | escolha $z = 0$
J = \begin{pmatrix} 2 & 1 & 0 \\ 0 & 2 & 0 \\ 0 & 0 & 5 \end{pmatrix} | um bloco de tamanho 2 para o 2, e o 5 sozinho
```

> [!nao] Bonita no papel, ruim no computador
>
> Mude um número na 15ª casa e o autovalor duplo vira dois simples: o 1 do bloco some. Como todo número no computador tem [arredondamento](/conceitos/erros-de-arredondamento), programas sérios não calculam Jordan. Usam a forma de Schur, $QTQ^*$, triangular.

## Treine

**1.** Quantos autovetores independentes tem um bloco $5 \times 5$?

> [!resposta] Ver a resposta
>
> $J - \lambda I$ tem só os quatro números 1 acima da diagonal: posto 4.
>
> $5 - 4 = 1$. **Um**.

**2.** $\lambda = 7$, algébrica 4, geométrica 3. Tamanhos dos blocos?

> [!resposta] Ver a resposta
>
> A geométrica é o número de blocos: 3. A algébrica é a soma dos tamanhos: 4.
>
> Três números inteiros que somam 4: $2, 1, 1$.

**3.** $\begin{pmatrix} 3 & 1 \\ 0 & 3 \end{pmatrix}^4$.

> [!resposta] Ver a resposta
>
> Diagonal: $3^4 = 81$. Canto: $4 \cdot 3^3 = 4 \cdot 27 = 108$.
>
> $$
> \begin{pmatrix} 81 & 108 \\ 0 & 81 \end{pmatrix}
> $$
