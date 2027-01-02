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

```conta
De onde vem a razão
u' = au - bv \qquad v' = bu + av | diferenças entre dois pontos; $h$ e $k_0$ somem
u'^2 + v'^2 = (a^2 + b^2)(u^2 + v^2) | abra os quadrados: os do meio cancelam
P'Q' = \sqrt{a^2 + b^2} \cdot PQ | tire a raiz: **a mesma** razão para todo par
```

E o ângulo? Ponha $a = k\cos\theta$ e $b = k\operatorname{sen}\theta$: a matriz vira $k$ vezes a matriz de giro. Por isso $\tan\theta = \frac{b}{a}$.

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

```conta
As contas do exemplo
(0, 0) \to (h, k_0) = (1, 2) | na origem só sobra o deslocamento
(2, 0) \to (2a + 1,\; 2b + 2) = (5, 4) | ponha $B$ nas fórmulas
2a = 4 \;\Rightarrow\; a = 2 | do $x$
2b = 2 \;\Rightarrow\; b = 1 | do $y$
k = \sqrt{2^2 + 1^2} = \sqrt{5} | a razão
\frac{A'B'}{AB} = \frac{\sqrt{4^2 + 2^2}}{2} = \frac{2\sqrt{5}}{2} = \sqrt{5} | confira, medindo os segmentos
```

É assim que se encaixa uma foto de drone em um mapa: dois pontos conhecidos, e a foto inteira entra no lugar.

## O ponto que não se move

Se $k \neq 1$, existe **um** ponto fixo. No exemplo:

```conta
Achar o ponto parado
x = 2x - y + 1 \;\Rightarrow\; x - y = -1 | a imagem é o próprio ponto
y = x + 2y + 2 \;\Rightarrow\; x + y = -2 | a segunda fórmula
2x = -3 \;\Rightarrow\; x = -\tfrac{3}{2} | some as duas
y = -2 + \tfrac{3}{2} = -\tfrac{1}{2} | volte na segunda
\left(-\tfrac{3}{2}, -\tfrac{1}{2}\right) | o único que não se move
```

Por que existe **um só**? O sistema tem determinante $(1 - a)^2 + b^2$. Ele só é zero quando $a = 1$ e $b = 0$, e aí a razão seria 1.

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

```conta
Toda parábola é a mesma
y = x^2 | a mais comum
x = 3X \qquad y = 3Y | troque a escala: razão $\frac{1}{3}$, centro na origem
3Y = 9X^2 \;\Rightarrow\; Y = 3X^2 | a parábola $y = 3x^2$ é a primeira vista de longe
```

> [!atencao] Conforme
>
> Transformações que conservam ângulos só **de perto** se chamam conformes. O mapa de Mercator é assim: nele o rumo da bússola vira linha reta, e a Groenlândia parece do tamanho da África, que é 14 vezes maior.

## Treine

**1.** $x' = 3x + 4y$, $y' = -4x + 3y$. Razão?

> [!resposta] Ver a resposta
>
> $a = 3$ e $b = -4$.
>
> $k = \sqrt{9 + 16} = 5$.

**2.** Uma semelhança de razão 3 e outra de razão $\frac{1}{3}$, seguidas. O que dá?

> [!resposta] Ver a resposta
>
> As razões multiplicam: $3 \cdot \frac{1}{3} = 1$.
>
> Razão 1 conserva distâncias: uma **isometria**.

**3.** $x' = 2x$, $y' = 3y$ é semelhança?

> [!resposta] Ver a resposta
>
> $(1, 0) \to (2, 0)$: razão 2. $(0, 1) \to (0, 3)$: razão 3.
>
> **Não**: razões diferentes.
