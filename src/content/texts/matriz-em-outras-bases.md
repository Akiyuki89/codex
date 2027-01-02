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

```conta
O espelho em cada vetor da base
1,2 + 0,8 = 2 \quad 1,6 - 0,6 = 1 | as duas linhas da matriz vezes $(2, 1)$
(2, 1) \;\to\; (2, 1) | está no espelho: fica. Coordenadas $(1, 0)$, a coluna 1
-0,6 + 1,6 = 1 \quad -0,8 - 1,2 = -2 | as duas linhas vezes $(-1, 2)$
(-1, 2) \;\to\; (1, -2) | perpendicular ao espelho: inverte. Coordenadas $(0, -1)$, a coluna 2
```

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

---

```conta
As coordenadas em $C$ do segundo destino
T(1, -1) = (1 - 1, \; 2, \; -1) = (0, 2, -1) | aplique a fórmula de $T$
a\vec{c}_1 + b\vec{c}_2 + c\vec{c}_3 = (a + b + c, \; b + c, \; c) | some as três casas de uma mistura de $C$
c = -1 | terceira casa
b + c = 2 \;\Rightarrow\; b = 3 | segunda casa: $b - 1 = 2$
a + b + c = 0 \;\Rightarrow\; a = -2 | primeira casa: $a + 3 - 1 = 0$
(-2, 3, -1) | a coluna 2 da matriz
```

```conta
Usar a matriz em um vetor
2(1, 1) + 1(1, -1) = (3, 1) | o vetor de coordenadas $(2, 1)$ em $B$
2(0, 1, 1) + 1(-2, 3, -1) = (-2, 5, 1) | a matriz: mistura das colunas, com a resposta em $C$
-2\vec{c}_1 + 5\vec{c}_2 + \vec{c}_3 = (4, 6, 1) | traduza para o comum: $-2 + 5 + 1$, $5 + 1$ e $1$
T(3, 1) = (3 + 1, \; 6, \; 1) = (4, 6, 1) | direto pela fórmula: **igual**
```

> [!nao] Coordenadas dos dois lados
>
> Essa matriz recebe coordenadas **em $B$** e devolve coordenadas **em $C$**. Dar a ela $(x, y)$ comum produz um número sem sentido.

## A derivada é uma matriz

Polinômios de grau até 2, base $1, x, x^2$. Derive cada um: $0$, $1$, $2x$.

$$
D = \begin{pmatrix} 0 & 1 & 0 \\ 0 & 0 & 2 \\ 0 & 0 & 0 \end{pmatrix}
$$

**$5 - 3x + 4x^2$:** $D(5, -3, 4) = (-3, 8, 0)$, ou $-3 + 8x$ ✓. Derivar virou multiplicar. E $D^3 = 0$, porque a terceira derivada some.

```conta
Derivar três vezes pela tabela
D(5, -3, 4) = (-3, \; 2 \cdot 4, \; 0) = (-3, 8, 0) | primeira derivada: $-3 + 8x$
D(-3, 8, 0) = (8, \; 2 \cdot 0, \; 0) = (8, 0, 0) | segunda: $8$
D(8, 0, 0) = (0, 0, 0) | terceira: zero
```

Mudando a base para $1, x, \frac{x^2}{2}$, o 2 vira 1, e $D$ é um [bloco de Jordan](/conceitos/forma-de-jordan) limpo. O motivo: $\left(\frac{x^2}{2}\right)' = \frac{2x}{2} = x$, que é exatamente **um** do segundo vetor da base.

## A fórmula

Se $A$ é a matriz nos eixos comuns, e $P$ e $Q$ têm nas colunas as bases $B$ e $C$:

$$
M = Q^{-1}AP
$$

Leia da direita para a esquerda: traduz de $B$ para o comum, transforma, traduz para $C$. Com a **mesma** base nos dois lados, $Q = P$, e é a fórmula das [semelhantes](/conceitos/matrizes-semelhantes).

```conta
Por que é essa a fórmula
\vec{x} = P\,[\vec{x}]_B | as colunas de $P$ são a base $B$: traduz endereço para vetor
T(\vec{x}) = A\vec{x} = AP\,[\vec{x}]_B | transforme
T(\vec{x}) = Q\,[T(\vec{x})]_C | a saída também tem endereço, em $C$
[T(\vec{x})]_C = Q^{-1}AP\,[\vec{x}]_B | multiplique por $Q^{-1}$: de endereço em $B$ para endereço em $C$
```

Com o espelho do começo e a base $(2, 1)$, $(-1, 2)$ nos dois lados:

```conta
A fórmula no espelho
AP = \begin{pmatrix} 0,6 & 0,8 \\ 0,8 & -0,6 \end{pmatrix}\begin{pmatrix} 2 & -1 \\ 1 & 2 \end{pmatrix} | as colunas de $P$ são a base
= \begin{pmatrix} 2 & 1 \\ 1 & -2 \end{pmatrix} | a primeira coluna ficou, e a segunda inverteu
P^{-1} = \frac{1}{5}\begin{pmatrix} 2 & 1 \\ -1 & 2 \end{pmatrix} | $\det P = 4 + 1 = 5$
P^{-1}(AP) = \frac{1}{5}\begin{pmatrix} 2 & 1 \\ -1 & 2 \end{pmatrix}\begin{pmatrix} 2 & 1 \\ 1 & -2 \end{pmatrix} | agora traduza de volta
= \frac{1}{5}\begin{pmatrix} 5 & 0 \\ 0 & -5 \end{pmatrix} | $4 + 1$ e $2 - 2$; embaixo, $-2 + 2$ e $-1 - 4$
= \begin{pmatrix} 1 & 0 \\ 0 & -1 \end{pmatrix} | a mesma matriz que saiu olhando a figura
```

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
> $(2, 1)$ já está na reta: fica. Coordenadas $(1, 0)$.
>
> $(-1, 2)$ é perpendicular à reta: vira zero. Coordenadas $(0, 0)$.
>
> $$
> \begin{pmatrix} 1 & 0 \\ 0 & 0 \end{pmatrix}
> $$

**2.** $T(p) = p(0)$, de grau até 2, base $1, x, x^2$ e saída em números.

> [!resposta] Ver a resposta
>
> Ponha $x = 0$ em cada vetor da base: $1 \to 1$, $x \to 0$, $x^2 \to 0$.
>
> $$
> \begin{pmatrix} 1 & 0 & 0 \end{pmatrix}
> $$
>
> Confira com $7 + 2x - x^2$: $1 \cdot 7 + 0 \cdot 2 + 0 \cdot (-1) = 7 = p(0)$ ✓.

**3.** A matriz da identidade, da base $B$ para a comum.

> [!resposta] Ver a resposta
>
> A coluna $j$ é $T(\vec{b}_j) = \vec{b}_j$, escrito na base comum: o próprio $\vec{b}_j$.
>
> É a matriz com $B$ nas **colunas**, a que traduz endereços.
