> [!definicao]
>
> A **tangente** encosta na circunferência em um ponto só, e ali é **perpendicular ao raio**.

> [!analogia] O martelo do atleta
>
> O atleta gira um peso preso a um cabo e solta. Para onde vai o peso? **Não** é para longe do atleta, na linha do cabo. Ele sai de lado, na direção em que já estava indo: em ângulo reto com o cabo. O cabo é o raio, e a trajetória é a tangente.

```figura
titulo: Raio e tangente, sempre em ângulo reto
plano: -6 6 -4.6 4.6
altura: igual
controle: g 5 355 53 5
leitura: contato em ({3*cos(g*pi/180)}; {3*sen(g*pi/180)})
circulo verde: 0 0 3
segmento lilas: 0 0 3*cos(g*pi/180) 3*sen(g*pi/180)
segmento ambar: 3*cos(g*pi/180)-3*sen(g*pi/180) 3*sen(g*pi/180)+3*cos(g*pi/180) 3*cos(g*pi/180)+3*sen(g*pi/180) 3*sen(g*pi/180)-3*cos(g*pi/180)
ponto neutro: 0 0
ponto ambar: 3*cos(g*pi/180) 3*sen(g*pi/180)
```

## Em um ponto da curva

**Tangente a $x^2 + y^2 = 25$ em $(3, 4)$.**

### 1. Inclinação do raio

$\frac{4}{3}$

### 2. Perpendicular

$m = -\frac{3}{4}$

### 3. Ponto-inclinação

$y - 4 = -\frac{3}{4}(x - 3)$

### 4. Arrume

$3x + 4y = 25$

Olhe bem o resultado: $3x + 4y = 25$. O 3 e o 4 são o **ponto**, e o 25 é o $r^2$.

$$
x_0\, x + y_0\, y = r^2
$$

> [!sim] Por que sai tão limpa
>
> O raio $(x_0, y_0)$ é a seta [perpendicular](/conceitos/equacao-geral-da-reta) à tangente. Na equação geral, os coeficientes **são** essa seta. Se o centro é $(a, b)$, use a seta do centro ao ponto.

```conta
De onde vem $x_0x + y_0y = r^2$
\vec{n} = (x_0, y_0) | o raio, do centro $(0, 0)$ ao ponto de contato: é perpendicular à tangente
x_0x + y_0y + c = 0 | na forma geral, o normal dá os dois coeficientes
x_0 \cdot x_0 + y_0 \cdot y_0 + c = 0 | o ponto de contato está na tangente
c = -(x_0^2 + y_0^2) = -r^2 | o ponto também está no círculo: a soma dos quadrados é $r^2$
x_0x + y_0y = r^2 | passe o $c$ para a direita
```

**Com centro fora da origem:** em $(x - 1)^2 + (y - 2)^2 = 25$, no ponto $(4, 6)$, a seta do centro ao ponto é $(4 - 1,\; 6 - 2) = (3, 4)$.

```conta
A tangente em $(4, 6)$
3x + 4y + c = 0 | a seta dá os coeficientes
3 \cdot 4 + 4 \cdot 6 + c = 0 | o ponto $(4, 6)$ tem de caber
12 + 24 + c = 0 | faça as contas
c = -36 | a tangente é $3x + 4y - 36 = 0$
\frac{|3 \cdot 1 + 4 \cdot 2 - 36|}{5} = \frac{25}{5} = 5 | confira: a distância do centro $(1, 2)$ é o raio
```

## Por um ponto de fora

De um ponto externo saem **duas** tangentes, de mesmo comprimento.

```figura
titulo: Duas tangentes iguais
plano: -3.4 6 -3 3
altura: igual
passo: Um ponto P fora do círculo.
circulo verde: 0 0 2.4
ponto ambar: 4 0 | P @ 4.4 0.4
passo: Duas retas saem dele e raspam a curva.
circulo verde: 0 0 2.4
ponto ambar: 4 0 | P @ 4.4 0.4
segmento ambar: 4 0 0.36 2.73
segmento ambar: 4 0 0.36 -2.73
passo: Com os raios, dois triângulos retângulos gêmeos.
circulo verde: 0 0 2.4
poligono lilas: 0 0 1.44 1.92 4 0
poligono lilas: 0 0 1.44 -1.92 4 0
ponto ambar: 4 0 | P @ 4.4 0.4
texto neutro: 0.45 1.25 | 2,4
texto neutro: 2.95 1.3 | 3,2
```

```conta
Quanto mede a tangente
d^2 = r^2 + t^2 | raio e tangente fazem ângulo reto: a linha até o centro é a hipotenusa
t^2 = d^2 - r^2 | isole
t = \sqrt{d^2 - r^2} | vale para as duas: por isso são iguais
t = \sqrt{16 - 5,76} = \sqrt{10,24} = 3,2 | na figura, $d = 4$ e $r = 2,4$
```

**Achar as equações: de $P = (0, 5)$ a $x^2 + y^2 = 9$.** Toda reta por $P$ é $y = mx + 5$, ou $mx - y + 5 = 0$. Exija distância ao centro igual ao raio:

```conta
Achar as duas inclinações
\frac{|m \cdot 0 - 0 + 5|}{\sqrt{m^2 + 1}} = 3 | distância do centro $(0, 0)$ à reta, igual ao raio
5 = 3\sqrt{m^2 + 1} | multiplique pela raiz
25 = 9(m^2 + 1) | eleve ao quadrado
m^2 + 1 = \frac{25}{9} | divida por 9
m^2 = \frac{25}{9} - \frac{9}{9} = \frac{16}{9} | tire 1
m = \pm\frac{4}{3} | duas inclinações, duas tangentes
```

As tangentes são $y = \frac{4}{3}x + 5$ e $y = -\frac{4}{3}x + 5$.

> [!nao] Achou só uma?
>
> De um ponto de fora são sempre duas. Se a conta deu um $m$ só, a outra tangente está **em pé** e não tem $m$. Por exemplo, de $(3, 5)$ ao mesmo círculo, $x = 3$ é tangente. Desenhe e ela aparece.

## Quantas tangentes?

| O ponto está | Tangentes |
| --- | --- |
| fora | 2 |
| em cima | 1 |
| dentro | 0 |

## Por que é perpendicular

O ponto de contato é o ponto da reta **mais próximo** do centro, porque todos os outros estão fora do círculo, mais longe. E o caminho mais curto até uma reta é em [ângulo reto](/conceitos/distancia-de-ponto-a-reta).

A [derivada](/conceitos/derivacao-implicita) concorda: em $x^2 + y^2 = r^2$ ela dá $y' = -\frac{x}{y}$, o inverso e oposto de $\frac{y}{x}$, que é o raio.

```conta
A conta da derivada
2x + 2y \cdot y' = 0 | derive os dois lados; $y$ depende de $x$, então aparece $y'$
y' = -\frac{2x}{2y} = -\frac{x}{y} | isole o $y'$; o 2 cancela
\frac{y}{x} \cdot \left(-\frac{x}{y}\right) = -1 | inclinação do raio vezes a da tangente: **perpendiculares**
```

Em $(3, 4)$: $y' = -\frac{3}{4}$, a mesma inclinação achada no começo.

## Treine

**1.** Tangente a $x^2 + y^2 = 169$ em $(5, 12)$.

> [!resposta] Ver a resposta
>
> Use $x_0x + y_0y = r^2$, com o ponto $(5, 12)$ e $r^2 = 169$.
>
> **$5x + 12y = 169$**.
>
> Confira: $5 \cdot 5 + 12 \cdot 12 = 25 + 144 = 169$.

**2.** Tangente a $x^2 + y^2 = 4$ em $(-2, 0)$.

> [!resposta] Ver a resposta
>
> $-2 \cdot x + 0 \cdot y = 4$, ou $-2x = 4$.
>
> Divida por $-2$: **$x = -2$**, uma reta em pé.

**3.** Raio 7, ponto a 25 do centro. Comprimento da tangente?

> [!resposta] Ver a resposta
>
> $$
> \sqrt{25^2 - 7^2} = \sqrt{625 - 49} = \sqrt{576}
> $$
>
> **24**.
