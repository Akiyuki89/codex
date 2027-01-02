> [!definicao]
>
> Em $C = AB$, a casa $c_{ij}$ é o [produto escalar](/conceitos/produto-escalar) da **linha $i$ de $A$** com a **coluna $j$ de $B$**:

$$
c_{ij} = a_{i1}b_{1j} + a_{i2}b_{2j} + \dots + a_{in}b_{nj}
$$

O produto só existe se a linha de $A$ e a coluna de $B$ tiverem o **mesmo comprimento**.

> [!analogia] A lista de compras e os preços
>
> Você tem uma lista **deitada**: 2 pães, 3 leites, 1 café. O mercado tem uma coluna **em pé** de preços: 1, 5, 12. O total é $2 \cdot 1 + 3 \cdot 5 + 1 \cdot 12 = 29$. Agora ponha **várias listas**, uma por linha, e **vários mercados**, um por coluna. A tabela dos totais, quem gasta quanto e onde, é o produto das duas matrizes.

```figura
titulo: Linha com coluna
plano: -0.4 10.4 -0.6 3.6
altura: igual
eixos: nenhum
passo: Linha 1 com coluna 1: 1·5 + 2·7 = 19.
retangulo verde: 0 1.4 1.2 1.2 | 1
retangulo verde: 1.2 1.4 1.2 1.2 | 2
retangulo neutro: 0 0.2 1.2 1.2 | 3
retangulo neutro: 1.2 0.2 1.2 1.2 | 4
texto neutro: 3 1.4 | ×
retangulo lilas: 3.6 1.4 1.2 1.2 | 5
retangulo neutro: 4.8 1.4 1.2 1.2 | 6
retangulo lilas: 3.6 0.2 1.2 1.2 | 7
retangulo neutro: 4.8 0.2 1.2 1.2 | 8
texto neutro: 6.8 1.4 | =
retangulo ambar: 7.6 1.4 1.2 1.2 | 19
retangulo neutro: 8.8 1.4 1.2 1.2
retangulo neutro: 7.6 0.2 1.2 1.2
retangulo neutro: 8.8 0.2 1.2 1.2
passo: Linha 1 com coluna 2: 1·6 + 2·8 = 22.
retangulo verde: 0 1.4 1.2 1.2 | 1
retangulo verde: 1.2 1.4 1.2 1.2 | 2
retangulo neutro: 0 0.2 1.2 1.2 | 3
retangulo neutro: 1.2 0.2 1.2 1.2 | 4
texto neutro: 3 1.4 | ×
retangulo neutro: 3.6 1.4 1.2 1.2 | 5
retangulo lilas: 4.8 1.4 1.2 1.2 | 6
retangulo neutro: 3.6 0.2 1.2 1.2 | 7
retangulo lilas: 4.8 0.2 1.2 1.2 | 8
texto neutro: 6.8 1.4 | =
retangulo neutro: 7.6 1.4 1.2 1.2 | 19
retangulo ambar: 8.8 1.4 1.2 1.2 | 22
retangulo neutro: 7.6 0.2 1.2 1.2
retangulo neutro: 8.8 0.2 1.2 1.2
passo: Linha 2 com coluna 1: 3·5 + 4·7 = 43.
retangulo neutro: 0 1.4 1.2 1.2 | 1
retangulo neutro: 1.2 1.4 1.2 1.2 | 2
retangulo verde: 0 0.2 1.2 1.2 | 3
retangulo verde: 1.2 0.2 1.2 1.2 | 4
texto neutro: 3 1.4 | ×
retangulo lilas: 3.6 1.4 1.2 1.2 | 5
retangulo neutro: 4.8 1.4 1.2 1.2 | 6
retangulo lilas: 3.6 0.2 1.2 1.2 | 7
retangulo neutro: 4.8 0.2 1.2 1.2 | 8
texto neutro: 6.8 1.4 | =
retangulo neutro: 7.6 1.4 1.2 1.2 | 19
retangulo neutro: 8.8 1.4 1.2 1.2 | 22
retangulo ambar: 7.6 0.2 1.2 1.2 | 43
retangulo neutro: 8.8 0.2 1.2 1.2
passo: Linha 2 com coluna 2: 3·6 + 4·8 = 50. Pronto.
retangulo neutro: 0 1.4 1.2 1.2 | 1
retangulo neutro: 1.2 1.4 1.2 1.2 | 2
retangulo verde: 0 0.2 1.2 1.2 | 3
retangulo verde: 1.2 0.2 1.2 1.2 | 4
texto neutro: 3 1.4 | ×
retangulo neutro: 3.6 1.4 1.2 1.2 | 5
retangulo lilas: 4.8 1.4 1.2 1.2 | 6
retangulo neutro: 3.6 0.2 1.2 1.2 | 7
retangulo lilas: 4.8 0.2 1.2 1.2 | 8
texto neutro: 6.8 1.4 | =
retangulo neutro: 7.6 1.4 1.2 1.2 | 19
retangulo neutro: 8.8 1.4 1.2 1.2 | 22
retangulo neutro: 7.6 0.2 1.2 1.2 | 43
retangulo ambar: 8.8 0.2 1.2 1.2 | 50
```

As quatro casas da figura, uma por uma:

```conta
Linha com coluna, quatro vezes
AB = \begin{pmatrix} 1 & 2 \\ 3 & 4 \end{pmatrix} \begin{pmatrix} 5 & 6 \\ 7 & 8 \end{pmatrix} | as matrizes da figura
c_{11} = 1 \cdot 5 + 2 \cdot 7 = 19 | linha 1 de $A$ com coluna 1 de $B$
c_{12} = 1 \cdot 6 + 2 \cdot 8 = 22 | linha 1 com coluna 2
c_{21} = 3 \cdot 5 + 4 \cdot 7 = 43 | linha 2 com coluna 1
c_{22} = 3 \cdot 6 + 4 \cdot 8 = 50 | linha 2 com coluna 2
AB = \begin{pmatrix} 19 & 22 \\ 43 & 50 \end{pmatrix} | cada resultado no seu endereço
```

## Dá para multiplicar?

Escreva os tamanhos lado a lado:

$$
(2 \times \verde{3}) \cdot (\verde{3} \times 4) \;\to\; 2 \times 4
$$

Os números de **dentro** têm de ser iguais. Os de **fora** dão o tamanho do resultado.

| Tamanhos | Resultado |
| --- | --- |
| $(2 \times 3)(3 \times 1)$ | $2 \times 1$ |
| $(1 \times 3)(3 \times 1)$ | $1 \times 1$: um número |
| $(3 \times 1)(1 \times 3)$ | $3 \times 3$ |
| $(2 \times 3)(2 \times 3)$ | não existe |

## Matriz vezes vetor

É o mesmo, com uma coluna só:

$$
\begin{pmatrix} 2 & 1 \\ 0 & 3 \end{pmatrix}\begin{pmatrix} 4 \\ 5 \end{pmatrix} = \begin{pmatrix} 2 \cdot 4 + 1 \cdot 5 \\ 0 \cdot 4 + 3 \cdot 5 \end{pmatrix} = \begin{pmatrix} 13 \\ 15 \end{pmatrix}
$$

E há a leitura em pé, que vale ouro: **4 vezes a primeira coluna mais 5 vezes a segunda**.

$$
4\begin{pmatrix} 2 \\ 0 \end{pmatrix} + 5\begin{pmatrix} 1 \\ 3 \end{pmatrix} = \begin{pmatrix} 13 \\ 15 \end{pmatrix}
$$

> [!sim] Guarde assim
>
> $A\vec{x}$ é uma [mistura das colunas](/conceitos/combinacao-linear) de $A$, e $\vec{x}$ é a receita.

> [!nao] Não é casa a casa
>
> A soma é. O produto, não: $\begin{pmatrix} 1 & 2 \\ 3 & 4 \end{pmatrix}\begin{pmatrix} 5 & 6 \\ 7 & 8 \end{pmatrix}$ **não** começa com $1 \cdot 5 = 5$. Começa com 19.

## Por que essa regra esquisita?

Porque ela **encadeia máquinas**. Primeiro $B$ age sobre $\vec{x}$. Depois $A$ age sobre o que saiu. Qual é a máquina única que faz as duas de uma vez? É $AB$:

$$
A(B\vec{x}) = (AB)\vec{x}
$$

A regra linha-com-coluna é **a única** que faz isso dar certo. Veja ela nascer, sem ter sido combinada antes:

```conta
De onde vem linha com coluna
B\vec{x} = \begin{pmatrix} e & f \\ g & h \end{pmatrix} \begin{pmatrix} x \\ y \end{pmatrix} = \begin{pmatrix} ex+fy \\ gx+hy \end{pmatrix} | primeiro age a máquina $B$
A(B\vec{x}) = \begin{pmatrix} a & b \\ c & d \end{pmatrix} \begin{pmatrix} ex+fy \\ gx+hy \end{pmatrix} | o que saiu de $B$ entra em $A$
\text{linha 1: } a(ex + fy) + b(gx + hy) | só a linha de cima do resultado
= aex + afy + bgx + bhy | abra os parênteses
= (\verde{ae + bg})x + (\lilas{af + bh})y | junte o que tem $x$ e o que tem $y$
\verde{ae + bg} | a casa $(1, 1)$: linha $(a, b)$ com a **coluna** $(e, g)$
\lilas{af + bh} | a casa $(1, 2)$: linha $(a, b)$ com a coluna $(f, h)$
```

A linha de baixo sai igual, com $c$ e $d$ no lugar de $a$ e $b$. Agora com números:

```conta
Duas máquinas em fila, ou uma só
\vec{x} = (1, 2) | a entrada, com as matrizes $A$ e $B$ da figura
B\vec{x} = \begin{pmatrix} 5 & 6 \\ 7 & 8 \end{pmatrix} \begin{pmatrix} 1 \\ 2 \end{pmatrix} = \begin{pmatrix} 17 \\ 23 \end{pmatrix} | $5 + 12$ e $7 + 16$
A(B\vec{x}) = \begin{pmatrix} 1 & 2 \\ 3 & 4 \end{pmatrix} \begin{pmatrix} 17 \\ 23 \end{pmatrix} = \begin{pmatrix} 63 \\ 143 \end{pmatrix} | $17 + 46$ e $51 + 92$
(AB)\vec{x} = \begin{pmatrix} 19 & 22 \\ 43 & 50 \end{pmatrix} \begin{pmatrix} 1 \\ 2 \end{pmatrix} = \begin{pmatrix} 63 \\ 143 \end{pmatrix} | $19 + 44$ e $43 + 100$: o mesmo resultado
```

E note a ordem: em $AB$, quem age primeiro é o da **direita**.

```figura
titulo: Primeiro esticar, depois girar
plano: -4.4 5 -1 4.6
altura: igual
passo: A figura original.
poligono neutro: 0 0 1.5 0 1.5 1 0 1
passo: B estica para o dobro na horizontal.
poligono neutro: 0 0 1.5 0 1.5 1 0 1
poligono verde: 0 0 3 0 3 1 0 1
passo: A gira 90°. O produto AB faz as duas de uma vez.
poligono neutro: 0 0 1.5 0 1.5 1 0 1
poligono neutro: 0 0 3 0 3 1 0 1
poligono ambar: 0 0 0 3 -1 3 -1 0
```

## Passo a passo com tamanhos diferentes

**$\begin{pmatrix} 1 & 0 & 2 \\ -1 & 3 & 1 \end{pmatrix}\begin{pmatrix} 3 & 1 \\ 2 & 1 \\ 1 & 0 \end{pmatrix}$.**

### 1. Tamanhos

$(2 \times 3)(3 \times 2) \to 2 \times 2$

### 2. Linha 1

$3 + 0 + 2 = 5$ e $1 + 0 + 0 = 1$

### 3. Linha 2

$-3 + 6 + 1 = 4$ e $-1 + 3 + 0 = 2$

### 4. Resultado

$\begin{pmatrix} 5 & 1 \\ 4 & 2 \end{pmatrix}$

---

```conta
As mesmas contas, por extenso
c_{11} = 1 \cdot 3 + 0 \cdot 2 + 2 \cdot 1 = 5 | linha $(1, 0, 2)$ com coluna $(3, 2, 1)$
c_{12} = 1 \cdot 1 + 0 \cdot 1 + 2 \cdot 0 = 1 | a mesma linha com a coluna $(1, 1, 0)$
c_{21} = -1 \cdot 3 + 3 \cdot 2 + 1 \cdot 1 = 4 | linha $(-1, 3, 1)$ com a primeira coluna
c_{22} = -1 \cdot 1 + 3 \cdot 1 + 1 \cdot 0 = 2 | linha 2 com a segunda coluna
```

> [!sim] Use dois dedos
>
> O da esquerda corre deitado na primeira matriz. O da direita desce em pé na segunda. Eles andam juntos e, a cada par, multiplique e some.

## Quanto custa

```conta
De onde vem o $n^3$
n \text{ multiplicações por casa} | cada casa junta uma linha e uma coluna de $n$ números
n \cdot n = n^2 \text{ casas} | o resultado também é $n \times n$
n^2 \cdot n = n^3 | casas vezes multiplicações em cada uma
2^3 = 8 \quad 4^3 = 64 | com $n = 2$, 8 multiplicações; com $n = 4$, 64
(2n)^3 = 8n^3 | dobrar o tamanho multiplica o trabalho por 8
```

É a conta mais repetida do mundo hoje: treinar uma inteligência artificial é fazer isso trilhões de vezes.

## Treine

**1.** $\begin{pmatrix} 2 & 3 \end{pmatrix}\begin{pmatrix} 4 \\ 1 \end{pmatrix}$.

> [!resposta] Ver a resposta
>
> Tamanhos: $(1 \times 2)(2 \times 1) \to 1 \times 1$.
>
> A única casa: $2 \cdot 4 + 3 \cdot 1 = 8 + 3 = 11$.
>
> **11**, um número só.

**2.** Tamanho de $(4 \times 2)(2 \times 5)$.

> [!resposta] Ver a resposta
>
> Os de dentro são iguais, $2$ e $2$: o produto existe.
>
> Os de fora dão o tamanho: **$4 \times 5$**. Cada uma das 20 casas é a soma de 2 multiplicações.

**3.** $\begin{pmatrix} 0 & 1 \\ 1 & 0 \end{pmatrix}\begin{pmatrix} 7 \\ 9 \end{pmatrix}$. O que essa matriz faz?

> [!resposta] Ver a resposta
>
> Linha 1: $0 \cdot 7 + 1 \cdot 9 = 9$. Linha 2: $1 \cdot 7 + 0 \cdot 9 = 7$.
>
> Dá **$(9, 7)$**: ela **troca** as duas coordenadas.
