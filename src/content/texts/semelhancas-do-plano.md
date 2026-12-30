> [!definicao]
>
> Uma **semelhança** de razão $k > 0$ é uma transformação que multiplica **todas** as distâncias por $k$:

$$
P'Q' = k \cdot PQ
$$

> [!analogia] A foto no celular
>
> Com dois dedos, você gira, amplia e arrasta a foto ao mesmo tempo. Ninguém fica gordo nem magro: a forma é a mesma. Isso é uma semelhança. Puxar a foto só de lado, deixando a pessoa larga, **não** é.

```figura
titulo: Gire e amplie juntos
plano: -5 7 -4.6 6
altura: igual
controle: g -180 180 50 5
controle: k 0.4 2 1.4 0.1
leitura: giro {g}°, zoom {k}. Um só ponto não se move
poligono neutro: 1 0 3 0 3 1 1.8 1 1.8 2.4 1 2.4
poligono verde: k*cos(g*pi/180) k*sen(g*pi/180) 3*k*cos(g*pi/180) 3*k*sen(g*pi/180) k*(3*cos(g*pi/180)-sen(g*pi/180)) k*(3*sen(g*pi/180)+cos(g*pi/180)) k*(1.8*cos(g*pi/180)-sen(g*pi/180)) k*(1.8*sen(g*pi/180)+cos(g*pi/180)) k*(1.8*cos(g*pi/180)-2.4*sen(g*pi/180)) k*(1.8*sen(g*pi/180)+2.4*cos(g*pi/180)) k*(cos(g*pi/180)-2.4*sen(g*pi/180)) k*(sen(g*pi/180)+2.4*cos(g*pi/180))
ponto ambar: 0 0
```

## Em coordenadas

$$
x' = ax - by + h \qquad y' = bx + ay + k_0
$$

com razão $k = \sqrt{a^2 + b^2}$ e ângulo $\tan\theta = \frac{b}{a}$. (Com espelho, troque o sinal da segunda coluna.)

**Quatro números.** Por isso **dois pontos** e as imagens deles determinam tudo.

## Achar a semelhança

**$A(0, 0) \to A'(1, 2)$ e $B(2, 0) \to B'(5, 4)$.**

### 1. O deslocamento

de $A$: $h = 1$, $k_0 = 2$

### 2. Com B

$2a + 1 = 5$ e $2b + 2 = 4$: $a = 2$, $b = 1$

### 3. Razão

$\sqrt{5} \approx 2,24$

### 4. Ângulo

$\tan\theta = \frac{1}{2}$: cerca de $26,6°$

É assim que se encaixa uma foto de drone em um mapa: dois pontos conhecidos, e a foto inteira entra no lugar.

## O ponto que não se move

Se $k \neq 1$, existe **um** ponto fixo. No exemplo, resolva $x = 2x - y + 1$, $y = x + 2y + 2$: $x - y = -1$, $x + y = -2$: $\left(-\frac{3}{2}, -\frac{1}{2}\right)$.

Em torno dele, a semelhança é um giro com zoom, e repetir várias vezes desenha uma [espiral logarítmica](/conceitos/espirais).

> [!sim] O mapa amassado no chão
>
> Deixe um mapa do Brasil cair no chão, no Brasil. Existe **exatamente um** ponto do mapa que está em cima do lugar que representa. É este teorema: o mapa é uma semelhança de razão muito pequena.

## A família toda

| Conserva | Nome | Exemplo |
| --- | --- | --- |
| distâncias | isometria | mover papelão |
| **proporções** | semelhança | foto com dois dedos |
| paralelas | [afim](/conceitos/transformacoes-afins) | sombra ao sol |
| retas | projetiva | foto de lado |

Cada linha inclui as de cima. Quanto menos se conserva, mais liberdade.

> [!nao] Semelhante é palavra técnica
>
> Dois retângulos quaisquer **não** são semelhantes. Dois quadrados, sim. Dois círculos, sempre. Duas [parábolas](/conceitos/parabola-foco-e-diretriz), também: toda parábola é a mesma, com outro zoom.

> [!atencao] Conforme
>
> Transformações que conservam ângulos só **de perto** se chamam conformes. O mapa de Mercator é assim: nele o rumo da bússola vira linha reta, e a Groenlândia parece do tamanho da África, que é 14 vezes maior.

## Treine

**1.** $x' = 3x + 4y$, $y' = -4x + 3y$. Razão?

> [!resposta] Ver a resposta
>
> $5$.

**2.** Uma semelhança de razão 3 e outra de razão $\frac{1}{3}$, seguidas. O que dá?

> [!resposta] Ver a resposta
>
> Uma **isometria**.

**3.** $x' = 2x$, $y' = 3y$ é semelhança?

> [!resposta] Ver a resposta
>
> **Não**: razões diferentes.
