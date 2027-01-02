> [!definicao]
>
> Por três pontos **não alinhados** passa **um único** plano. A normal dele é o produto vetorial de duas setas entre os pontos:

$$
\vec{n} = \overrightarrow{AB} \times \overrightarrow{AC}
$$

> [!analogia] O banquinho de três pés
>
> Ponha um banquinho de três pés em um chão esburacado: ele fica firme. Um de quatro pés dança. Três pontas sempre encontram uma posição, e **uma só**. É por isso que o tripé da câmera tem três pernas.

```figura
titulo: Três pontos, duas setas, uma normal
plano: -4.4 5 -3.4 5
altura: igual
eixos: nenhum
eixos3 neutro: 4 4.6 4.4
passo: Três pontos soltos.
ponto3 ambar: 3 0 0.5 | A
ponto3 ambar: 0 3.5 0.5 | B
ponto3 ambar: 0.5 0.5 2 | C
passo: Duas setas saindo de A.
seta3 verde: 3 0 0.5 0 3.5 0.5
seta3 verde: 3 0 0.5 0.5 0.5 2
passo: O produto vetorial é a seta em pé.
poligono3 verde: 3 0 0.5 0 3.5 0.5 0.5 0.5 2
seta3 lilas: 1.17 1.33 1 2.19 2.2 2.4 | n
```

## Passo a passo

**$A = (1, 0, 2)$, $B = (3, 1, 0)$, $C = (0, 2, 1)$.**

### 1. Duas setas

$(2, 1, -2)$ e $(-1, 2, -1)$

### 2. Produto vetorial

$\vec{n} = (3, 4, 5)$

### 3. Ponha A

$3 + 0 + 10 = 13$

### 4. Equação

$3x + 4y + 5z = 13$

**Teste os outros:** $B$: $9 + 4 + 0 = 13$. $C$: $0 + 8 + 5 = 13$. Os três cabem.

Os passos 1 e 2, abertos:

```conta
Das setas à normal
\overrightarrow{AB} = (3 - 1,\; 1 - 0,\; 0 - 2) = (2, 1, -2) | $B - A$
\overrightarrow{AC} = (0 - 1,\; 2 - 0,\; 1 - 2) = (-1, 2, -1) | $C - A$
1 \cdot (-1) - (-2) \cdot 2 = 3 | tampe o $x$
-(2 \cdot (-1) - (-2)(-1)) = 4 | tampe o $y$ e troque o sinal
2 \cdot 2 - 1 \cdot (-1) = 5 | tampe o $z$
\vec{n} = (3, 4, 5) | a normal
```

Por que funciona: as duas setas estão **deitadas** no plano. O produto vetorial é perpendicular às duas, e portanto à folha inteira.

> [!nao] Teste os três, não só o que usou
>
> $A$ sempre vai dar certo, porque foi com ele que se calculou o 13. São $B$ e $C$ que denunciam um erro no produto vetorial.

## Se o produto der zero

$\vec{n} = (0, 0, 0)$ quer dizer que os três estão **alinhados**. Por uma reta passam infinitos planos, como as páginas de um livro aberto passam pela lombada. Falta um ponto fora dela.

> [!sim] Simplifique a normal
>
> Se sair $(6, -9, 3)$, use $(2, -3, 1)$. A direção é a mesma, e as contas seguintes ficam menores.

## Outros jeitos de prender um plano

Sempre se procura a normal. Muda de onde ela vem:

| Pista | Normal |
| --- | --- |
| três pontos | $\overrightarrow{AB} \times \overrightarrow{AC}$ |
| uma reta e um ponto fora | direção $\times$ seta até o ponto |
| duas retas que se cruzam | direção $\times$ direção |
| paralelo a outro plano | a mesma dele |
| perpendicular a uma reta | a direção da reta |
| perpendicular a dois planos | normal $\times$ normal |

**Contém a reta $(t, 1, 2t)$ e o ponto $(3, 0, 0)$.**

```conta
Uma reta e um ponto fora dela
t = 0: \quad (0, 1, 0) | um ponto da reta
\vec{v} = (1, 0, 2) | a direção: os números que multiplicam $t$
(3, 0, 0) - (0, 1, 0) = (3, -1, 0) | a seta da reta até o ponto
(1, 0, 2) \times (3, -1, 0) = (2, 6, -1) | $0+2$; $-(0-6)$; $-1-0$
2 \cdot 3 + 6 \cdot 0 - 0 = 6 | ponha $(3, 0, 0)$ para achar $d$
2x + 6y - z = 6 | a equação
```

Confira a reta: $2t + 6 - 2t = 6$ para **todo** $t$. Certo. E o ponto: $6 = 6$.

## Quatro pontos

Ache o plano por três e teste o quarto. Se couber, os quatro são **coplanares**. É o mesmo que perguntar se o [produto misto](/conceitos/produto-misto-e-volume) é zero.

## Na tela

Toda figura 3D é feita de triângulos, e não de quadrados. O motivo está aqui: três pontos **sempre** estão em um plano, então a face é lisa, com uma normal só. Com quatro, a face poderia entortar, e o computador não saberia para onde ela olha.

## Treine

**1.** Plano por $(1, 0, 0)$, $(0, 1, 0)$, $(0, 0, 1)$.

> [!resposta] Ver a resposta
>
> Setas a partir de $(1, 0, 0)$: $(-1, 1, 0)$ e $(-1, 0, 1)$.
>
> O produto vetorial é $(1, 1, 1)$.
>
> Ponha $(1, 0, 0)$: $d = 1$.
>
> $x + y + z = 1$.

**2.** Plano por $(0, 0, 0)$, $(1, 2, 0)$, $(0, 1, 3)$.

> [!resposta] Ver a resposta
>
> As setas que saem da origem são os próprios pontos.
>
> $(1, 2, 0) \times (0, 1, 3) = (6 - 0,\; -(3 - 0),\; 1 - 0) = (6, -3, 1)$.
>
> Passa pela origem: $d = 0$.
>
> $6x - 3y + z = 0$.

**3.** Plano perpendicular à reta $(2t, 3t, 1 - t)$ por $(1, 1, 1)$.

> [!resposta] Ver a resposta
>
> A direção da reta é a normal: $(2, 3, -1)$.
>
> $2x + 3y - z = d$, e $d = 2 + 3 - 1 = 4$.
>
> $2x + 3y - z = 4$.
