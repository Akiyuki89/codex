> [!definicao]
>
> Seja $T: V \to W$, com base $B$ em $V$ e base $C$ em $W$. A matriz de $T$ nessas bases tem na coluna $j$ as [coordenadas](/conceitos/coordenadas-em-uma-base), em $C$, de $T(\vec{b}_j)$.

> [!analogia] A receita em outra cozinha
>
> O bolo é o mesmo. A avó escreve em “xícaras”, o confeiteiro em “gramas”. As duas folhas têm números diferentes e levam ao **mesmo** bolo. A matriz é a folha. A transformação é o bolo.

```figura
titulo: Um espelho, em duas bases
plano: -3.6 4.4 -2.4 4
altura: igual
passo: O espelho na reta inclinada. Nos eixos comuns, a tabela é feia.
segmento neutro: -3.6 -1.8 4.4 2.2
seta verde: 0 0 1 0
seta verde: 0 0 0 1
seta ambar: 0 0 0.6 0.8
seta ambar: 0 0 0.8 -0.6
passo: Na base da reta e da perpendicular: uma fica, a outra vira.
segmento neutro: -3.6 -1.8 4.4 2.2
seta verde: 0 0 2 1 | b₁ @ 2.2 0.6
seta lilas: 0 0 -1 2 | b₂ @ -1.4 2.2
seta ambar: 0 0 1 -2 | −b₂ @ 1.5 -2
```

O espelho na reta de $(2, 1)$ é $\begin{pmatrix} 0,6 & 0,8 \\ 0,8 & -0,6 \end{pmatrix}$ nos eixos comuns. Na base $(2, 1)$, $(-1, 2)$, é $\begin{pmatrix} 1 & 0 \\ 0 & -1 \end{pmatrix}$.

## A receita, com duas bases

**$T(x, y) = (x + y,\; 2x,\; y)$, com $B$: $(1, 1)$, $(1, -1)$, e $C$: $(1, 0, 0)$, $(1, 1, 0)$, $(1, 1, 1)$.**

### 1. Aplique no primeiro

$T(1, 1) = (2, 2, 1)$

### 2. Coordenadas em C

$(2, 2, 1) = 0\vec{c}_1 + 1\vec{c}_2 + 1\vec{c}_3$

### 3. No segundo

$T(1, -1) = (0, 2, -1) = -2\vec{c}_1 + 3\vec{c}_2 - 1\vec{c}_3$

### 4. Colunas

$\begin{pmatrix} 0 & -2 \\ 1 & 3 \\ 1 & -1 \end{pmatrix}$

> [!nao] Coordenadas dos dois lados
>
> Essa matriz recebe coordenadas **em $B$** e devolve coordenadas **em $C$**. Dar a ela $(x, y)$ comum produz um número sem sentido.

## A derivada é uma matriz

Polinômios de grau até 2, base $1, x, x^2$. Derive cada um: $0$, $1$, $2x$.

$$
D = \begin{pmatrix} 0 & 1 & 0 \\ 0 & 0 & 2 \\ 0 & 0 & 0 \end{pmatrix}
$$

**$5 - 3x + 4x^2$:** $D(5, -3, 4) = (-3, 8, 0)$, ou $-3 + 8x$ ✓. Derivar virou multiplicar. E $D^3 = 0$, porque a terceira derivada some.

Mudando a base para $1, x, \frac{x^2}{2}$, o 2 vira 1, e $D$ é um [bloco de Jordan](/conceitos/forma-de-jordan) limpo.

## A fórmula

Se $A$ é a matriz nos eixos comuns, e $P$ e $Q$ têm nas colunas as bases $B$ e $C$:

$$
M = Q^{-1}AP
$$

Leia da direita para a esquerda: traduz de $B$ para o comum, transforma, traduz para $C$. Com a **mesma** base nos dois lados, $Q = P$, e é a fórmula das [semelhantes](/conceitos/matrizes-semelhantes).

> [!sim] Com duas bases à vontade, tudo fica trivial
>
> Podendo escolher $B$ e $C$ livremente, **toda** transformação de posto $r$ vira uma tabela com $r$ uns na diagonal e zeros. Sobra só o posto. Exigir a mesma base nos dois lados é o que torna o assunto interessante: daí nascem os [autovalores](/conceitos/autovalores-e-autovetores).

## Que base escolher?

| Transformação | Base boa |
| --- | --- |
| espelho, projeção | a reta e a perpendicular |
| giro no espaço | o eixo e o plano dele |
| qualquer diagonalizável | os autovetores |
| repetir no tempo | os autovetores |

## Treine

**1.** Projeção na reta de $(2, 1)$, na base $(2, 1)$, $(-1, 2)$.

> [!resposta] Ver a resposta
>
> $\begin{pmatrix} 1 & 0 \\ 0 & 0 \end{pmatrix}$.

**2.** $T(p) = p(0)$, de grau até 2, base $1, x, x^2$ e saída em números.

> [!resposta] Ver a resposta
>
> $\begin{pmatrix} 1 & 0 & 0 \end{pmatrix}$.

**3.** A matriz da identidade, da base $B$ para a comum.

> [!resposta] Ver a resposta
>
> A própria matriz com $B$ nas **colunas**.
