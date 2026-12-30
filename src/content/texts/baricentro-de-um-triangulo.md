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

Por quê? Vá do vértice $C$ até o meio $M = \frac{A + B}{2}$, e pare em $\frac{2}{3}$ do caminho. Pela [divisão de um segmento](/conceitos/dividir-um-segmento):

$$
\frac{1}{3}\,C + \frac{2}{3} \cdot \frac{A + B}{2} = \frac{A + B + C}{3}
$$

A resposta é **a mesma** se você começar por $A$ ou por $B$. É por isso que as três medianas passam pelo mesmo ponto: não é sorte.

## Achar um vértice que falta

**Dois vértices são $(1, 1)$ e $(5, 3)$. O baricentro é $(3, 4)$. Ache o terceiro.**

A soma dos três $x$ vale $3 \cdot 3 = 9$. Já há $1 + 5 = 6$, então falta $3$. A soma dos $y$ vale $12$. Há $4$, falta $8$. O vértice é $(3, 8)$.

$$
C = 3G - A - B
$$

> [!sim] O baricentro fica sempre dentro
>
> Uma média não escapa do grupo. Se o ponto cair fora do triângulo, revise as contas.

## Áreas iguais

Ligue $G$ aos três vértices. O triângulo se parte em **três triângulos de mesma área**, mesmo que tenham formatos bem diferentes. É o que o equilíbrio pede: cada parte pesa igual.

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
> $(3, 3)$.

**2.** Baricentro de $(-2, 5)$, $(4, 1)$, $(1, -3)$.

> [!resposta] Ver a resposta
>
> $(1, 1)$.

**3.** Uma mediana mede 12. Qual é a distância do vértice ao baricentro?

> [!resposta] Ver a resposta
>
> Dois terços de 12: **8**.
