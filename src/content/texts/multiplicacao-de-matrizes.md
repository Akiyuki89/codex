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

A regra linha-com-coluna é **a única** que faz isso dar certo. E note a ordem: em $AB$, quem age primeiro é o da **direita**.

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

> [!sim] Use dois dedos
>
> O da esquerda corre deitado na primeira matriz. O da direita desce em pé na segunda. Eles andam juntos e, a cada par, multiplique e some.

## Quanto custa

Duas matrizes $n \times n$ pedem $n^3$ multiplicações. Dobrar o tamanho multiplica o trabalho por **8**. É a conta mais repetida do mundo hoje: treinar uma inteligência artificial é fazer isso trilhões de vezes.

## Treine

**1.** $\begin{pmatrix} 2 & 3 \end{pmatrix}\begin{pmatrix} 4 \\ 1 \end{pmatrix}$.

> [!resposta] Ver a resposta
>
> $8 + 3 = 11$: um número só.

**2.** Tamanho de $(4 \times 2)(2 \times 5)$.

> [!resposta] Ver a resposta
>
> $4 \times 5$.

**3.** $\begin{pmatrix} 0 & 1 \\ 1 & 0 \end{pmatrix}\begin{pmatrix} 7 \\ 9 \end{pmatrix}$. O que essa matriz faz?

> [!resposta] Ver a resposta
>
> Dá $(9, 7)$: ela **troca** as duas coordenadas.
