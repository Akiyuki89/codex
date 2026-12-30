> [!definicao]
>
> Uma matriz quadrada $Q$ é **ortogonal** quando

$$
Q^TQ = I \quad\text{ou seja}\quad Q^{-1} = Q^T
$$

As colunas são uma base [ortonormal](/conceitos/bases-ortonormais).

> [!analogia] Mudar o móvel de lugar
>
> Você gira o sofá, encosta na outra parede. Ele continua com a mesma largura, os mesmos cantos. Nada esticou. Matrizes ortogonais são movimentos de **mudança**: o objeto chega inteiro. Já uma matriz qualquer pode ser uma prensa.

```figura
titulo: Girar e espelhar não deformam
plano: -4 4.4 -3 3.4
altura: igual
passo: A peça original.
poligono neutro: 0.5 0.5 3 0.5 3 1.3 1.3 1.3 1.3 2.4 0.5 2.4
passo: Determinante 1: um giro.
poligono neutro: 0.5 0.5 3 0.5 3 1.3 1.3 1.3 1.3 2.4 0.5 2.4
poligono verde: -0.5 0.5 -0.5 3 -1.3 3 -1.3 1.3 -2.4 1.3 -2.4 0.5
passo: Determinante −1: um espelho. Mesmas medidas, do avesso.
poligono neutro: 0.5 0.5 3 0.5 3 1.3 1.3 1.3 1.3 2.4 0.5 2.4
poligono verde: -0.5 0.5 -0.5 3 -1.3 3 -1.3 1.3 -2.4 1.3 -2.4 0.5
poligono lilas: 0.5 -0.5 3 -0.5 3 -1.3 1.3 -1.3 1.3 -2.4 0.5 -2.4
```

## Testar

**$Q = \frac{1}{3}\begin{pmatrix} 2 & -2 & 1 \\ 1 & 2 & 2 \\ 2 & 1 & -2 \end{pmatrix}$.**

### 1. Tamanho das colunas

$4 + 1 + 4 = 9$, vezes $\frac{1}{9}$: **1** ✓

### 2. Colunas 1 e 2

$-4 + 2 + 2 = 0$ ✓

### 3. Colunas 1 e 3

$2 + 2 - 4 = 0$ ✓

### 4. Colunas 2 e 3

$-2 + 4 - 2 = 0$ ✓

A inversa está pronta: é a transposta. Zero conta.

> [!nao] Perpendicular não basta
>
> $\begin{pmatrix} 1 & 1 \\ 1 & -1 \end{pmatrix}$ tem colunas perpendiculares, de tamanho $\sqrt{2}$. $Q^TQ = 2I$. **Não** é ortogonal. O nome engana: a matriz “ortogonal” exige colunas **ortonormais**.

## O que elas preservam

$$
\langle Q\vec{u}, Q\vec{v} \rangle = (Q\vec{u})^TQ\vec{v} = \vec{u}^{\,T}Q^TQ\vec{v} = \langle \vec{u}, \vec{v} \rangle
$$

Produto interno igual, então iguais também: tamanhos, distâncias, ângulos, áreas.

## O resto das propriedades

| Fato | Por quê |
| --- | --- |
| $\det Q = \pm 1$ | $\det(Q^TQ) = (\det Q)^2 = 1$ |
| produto de ortogonais é ortogonal | mover e mover é mover |
| $Q^T$ é ortogonal | as **linhas** também são ortonormais |
| autovalores de módulo 1 | nada cresce nem encolhe |

## Quais existem no plano

Só dois tipos: [giros](/conceitos/rotacao-com-matrizes), de $\det = 1$, e [espelhos](/conceitos/escala-e-reflexao), de $\det = -1$.

No espaço, com $\det = 1$, é sempre um giro em torno de **algum** eixo, por mais complicado que pareça o movimento. É um teorema de Euler: jogue uma bola para cima, deixe-a rolar como quiser, e a posição final sai da inicial com **um** giro só.

## Por que o computador as adora

Contas arredondadas acumulam erro. Uma matriz comum pode **ampliar** esse erro mil vezes. A ortogonal não amplia nada: ela preserva tamanhos, inclusive o tamanho do erro. Por isso os métodos mais confiáveis são montados com elas: [QR](/conceitos/decomposicao-qr), [Householder](/conceitos/reflexoes-de-householder), [SVD](/conceitos/decomposicao-em-valores-singulares).

> [!sim] Retangulares com colunas ortonormais
>
> $Q$ de $5 \times 2$ com colunas ortonormais cumpre $Q^TQ = I$ (de tamanho 2), mas $QQ^T \neq I$: é a [projeção](/conceitos/projecao-ortogonal) no plano das duas colunas. Só a quadrada tem inversa.

## Treine

**1.** $\begin{pmatrix} 0,8 & -0,6 \\ 0,6 & 0,8 \end{pmatrix}$ é ortogonal? Gira ou espelha?

> [!resposta] Ver a resposta
>
> **Sim**; $\det = 0,64 + 0,36 = 1$: gira.

**2.** Matrizes de [permutação](/conceitos/matrizes-elementares) são ortogonais?

> [!resposta] Ver a resposta
>
> **Sim**: as colunas são as da identidade, em outra ordem.

**3.** $\lVert \vec{v} \rVert = 7$. Quanto mede $Q\vec{v}$?

> [!resposta] Ver a resposta
>
> $7$.
