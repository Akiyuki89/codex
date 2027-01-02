> [!definicao]
>
> O **baricentro** de um triângulo é a **média dos três vértices**:

$$
G = \left(\frac{x_1 + x_2 + x_3}{3},\; \frac{y_1 + y_2 + y_3}{3}\right)
$$

É o ponto de equilíbrio e também o cruzamento das três **medianas**.

> [!analogia] Equilibrar um papelão no dedo
>
> Recorte um triângulo de papelão e tente equilibrá-lo na ponta do dedo. Em quase todo lugar, ele tomba. Há **um** ponto em que fica parado: ali, o peso de cada lado se compensa. É o baricentro, e você acha esse ponto com três somas, sem dedo nenhum.

```figura
titulo: Três medianas, um encontro
plano: -0.6 8.6 -0.8 6.8
altura: igual
poligono neutro: 0 0 8 1 4 6
texto neutro: -0.3 -0.4 | A
texto neutro: 8.3 0.7 | B
texto neutro: 4 6.5 | C
passo: Um triângulo qualquer.
passo: Mediana: do vértice até o meio do lado oposto.
ponto verde: 6 3.5
segmento verde: 0 0 6 3.5
passo: Todo triângulo tem três medianas.
ponto verde: 6 3.5
segmento verde: 0 0 6 3.5
ponto lilas: 2 3
segmento lilas: 8 1 2 3
ponto lilas: 4 0.5
segmento lilas: 4 6 4 0.5
passo: Elas se cruzam no mesmo ponto: o baricentro.
segmento verde: 0 0 6 3.5
segmento lilas: 8 1 2 3
segmento lilas: 4 6 4 0.5
ponto ambar: 4 7/3 | G @ 4.5 2.95
```

## Passo a passo

**$A = (1, 2)$, $B = (7, 4)$, $C = (4, 9)$.**

### 1. Some os x

$1 + 7 + 4 = 12$

### 2. Divida por 3

$x = 4$

### 3. Some os y

$2 + 4 + 9 = 15$

### 4. Divida por 3

$y = 5$

$G = (4, 5)$.

> [!nao] Divida por 3, não por 2
>
> São **três** vértices. O 2 é do [ponto médio](/conceitos/ponto-medio), que tem duas pontas.

## A regra do 2 para 1

O baricentro não fica no meio da mediana. Ele a divide em **2 para 1**: o pedaço que sai do **vértice** é o dobro do outro.

```figura
titulo: Do vértice, dois terços; do lado, um terço
plano: -1 7 -0.8 6.8
altura: igual
poligono neutro: 0 0 6 0 3 6
segmento verde: 3 6 3 2 | 2 partes @ 3.95 4
segmento lilas: 3 2 3 0 | 1 parte @ 3.95 1
ponto ambar: 3 2 | G @ 2.4 2.2
ponto neutro: 3 0
```

Por quê? Vá do vértice $C$ até o meio do lado oposto, e pare em $\frac{2}{3}$ do caminho. Use a [divisão de um segmento](/conceitos/dividir-um-segmento):

```conta
De onde vem a média dos três
M = \frac{A + B}{2} | o meio do lado oposto a $C$
P = (1 - t)\,C + t\,M | um ponto da mediana: saiu de $C$, rumo a $M$
P = \frac{1}{3}\,C + \frac{2}{3} \cdot \frac{A + B}{2} | pare em $t = \frac{2}{3}$; então $1 - t = \frac{1}{3}$
P = \frac{C}{3} + \frac{A + B}{3} | o 2 de cima cancela com o 2 de baixo
P = \frac{A + B + C}{3} | mesmo denominador: junte. É a média dos três
```

Com os números do passo a passo, $A = (1, 2)$, $B = (7, 4)$ e $C = (4, 9)$:

```conta
Descer a mediana que sai de $C$
M = \left(\frac{1 + 7}{2},\; \frac{2 + 4}{2}\right) = (4, 3) | o meio de $A$ e $B$
M - C = (4 - 4,\; 3 - 9) = (0, -6) | a mediana inteira: desce 6
\frac{2}{3}\,(0, -6) = (0, -4) | dois terços dela
G = (4 + 0,\; 9 - 4) = (4, 5) | o mesmo ponto que a média deu
```

A resposta é **a mesma** se você começar por $A$ ou por $B$. É por isso que as três medianas passam pelo mesmo ponto: não é sorte.

## Achar um vértice que falta

**Dois vértices são $(1, 1)$ e $(5, 3)$. O baricentro é $(3, 4)$. Ache o terceiro.**

```conta
O vértice que falta
\frac{1 + 5 + x}{3} = 3 | a média dos $x$ é o $x$ do baricentro
6 + x = 9 | multiplique por 3
x = 3 | tire 6 dos dois lados
\frac{1 + 3 + y}{3} = 4 | a média dos $y$ é o $y$ do baricentro
4 + y = 12 | multiplique por 3
y = 8 | tire 4: o vértice é $(3, 8)$
```

Em uma linha, com o ponto inteiro de cada vez:

$$
C = 3G - A - B
$$

> [!sim] O baricentro fica sempre dentro
>
> Uma média não escapa do grupo. Se o ponto cair fora do triângulo, revise as contas.

## Áreas iguais

Ligue $G$ aos três vértices. O triângulo se parte em **três triângulos de mesma área**, mesmo que tenham formatos bem diferentes. É o que o equilíbrio pede: cada parte pesa igual.

```conta
Conferir com $A = (0, 0)$, $B = (6, 0)$, $C = (3, 9)$
G = \left(\frac{0+6+3}{3},\; \frac{0+0+9}{3}\right) = (3, 3) | a média dos vértices
\text{Área } ABC = \frac{6 \cdot 9}{2} = 27 | base 6 no chão, altura 9
\text{Área } ABG = \frac{6 \cdot 3}{2} = 9 | mesma base, e $G$ está na altura 3
\text{Área } BCG = \frac{\lvert -3 \cdot 3 - 9 \cdot (-3)\rvert}{2} = 9 | setas de $B$: $(-3, 9)$ até $C$ e $(-3, 3)$ até $G$, na conta em xis
\text{Área } ACG = 27 - 9 - 9 = 9 | o que sobra: as três partes são iguais
```

## Não confunda os centros

Um triângulo tem mais de um centro:

| Centro | O que cruza | Para que serve |
| --- | --- | --- |
| **baricentro** | medianas | equilíbrio |
| incentro | bissetrizes | círculo por dentro |
| circuncentro | mediatrizes | círculo por fora |
| ortocentro | alturas | geometria pura |

Só no triângulo **equilátero** os quatro caem no mesmo lugar.

## Indo mais fundo

A média serve para qualquer quantidade de pontos: com $n$ pontos de mesmo peso, o centro é a soma dividida por $n$. É assim que um programa acha o “meio” de uma nuvem de pontos. Mas atenção: para a **chapa** de um quadrilátero, a média dos vértices **não** é o ponto de equilíbrio em geral. No triângulo as duas coisas coincidem, e nos outros se usa o [centro de massa](/conceitos/centro-de-massa).

## Treine

**1.** Baricentro de $(0, 0)$, $(6, 0)$, $(3, 9)$.

> [!resposta] Ver a resposta
>
> $x$: $\frac{0 + 6 + 3}{3} = \frac{9}{3} = 3$.
>
> $y$: $\frac{0 + 0 + 9}{3} = \frac{9}{3} = 3$.
>
> **$G = (3, 3)$**.

**2.** Baricentro de $(-2, 5)$, $(4, 1)$, $(1, -3)$.

> [!resposta] Ver a resposta
>
> $x$: $\frac{-2 + 4 + 1}{3} = \frac{3}{3} = 1$.
>
> $y$: $\frac{5 + 1 - 3}{3} = \frac{3}{3} = 1$.
>
> **$G = (1, 1)$**.

**3.** Uma mediana mede 12. Qual é a distância do vértice ao baricentro?

> [!resposta] Ver a resposta
>
> O pedaço que sai do vértice é $\frac{2}{3}$ da mediana.
>
> $$
> \frac{2}{3} \cdot 12 = \frac{24}{3} = 8
> $$
>
> A distância é **8**, e sobram 4 até o lado.
