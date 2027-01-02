> [!definicao]
>
> Por **cinco pontos**, sem quatro alinhados, passa **exatamente uma** [cônica](/conceitos/de-onde-vem-as-conicas).

> [!analogia] O paleontólogo
>
> Com um osso só, o bicho pode ser qualquer um. Com dois, menos opções. Há um número de ossos a partir do qual só existe **um** animal possível. Para a reta, 2 pontos. Para a circunferência, 3. Para a cônica, 5.

```figura
titulo: Mova o quinto ponto
plano: -3 7 -3.4 5
altura: igual
controle: q 0.5 4.5 1 0.25
leitura: quinto ponto em (5, {q}). Abaixo de 2, elipse. Em 2 e em 2,5, duas retas. No resto, hipérbole
nivel verde: 5*y*(y-2)-q*(q-2)*x*(x-4) 0
ponto lilas: 0 0
ponto lilas: 4 0
ponto lilas: 0 2
ponto lilas: 4 2
ponto ambar: 5 q
```

## Por que cinco

$$
Ax^2 + Bxy + Cy^2 + Dx + Ey + F = 0
$$

São seis letras. Mas multiplicar tudo por 2 não muda a curva: só a **proporção** entre elas conta. Sobram 5 escolhas. Cada ponto elimina uma. É a mesma conta da [circunferência](/conceitos/circunferencia-por-tres-pontos): 3 letras, 3 pontos.

E, em $A, B, \dots, F$, o sistema é **linear**, por mais curva que seja a curva.

```conta
O que um ponto exige
A \cdot 5^2 + B \cdot 5 \cdot 1 + C \cdot 1^2 + D \cdot 5 + E \cdot 1 + F = 0 | o ponto $(5, 1)$ tem de caber
25A + 5B + C + 5D + E + F = 0 | os números se calculam: nas letras, só grau 1
```

## O atalho: misturar retas

Pegue quatro pontos. Há várias maneiras de cobri-los com um **par de retas**, e cada par é uma cônica degenerada. A mistura de dois pares passa pelos quatro. O quinto ponto escolhe a mistura.

**$(0, 0)$, $(4, 0)$, $(0, 2)$, $(4, 2)$ e $(5, 1)$.**

### 1. Um par

$y = 0$ e $y = 2$: $y(y - 2)$

### 2. Outro par

$x = 0$ e $x = 4$: $x(x - 4)$

### 3. Misture

$y(y - 2) + k\,x(x - 4) = 0$

### 4. O quinto

$-1 + 5k = 0$: $k = \frac{1}{5}$

### 5. A cônica

$x^2 - 4x + 5y^2 - 10y = 0$

Completando: $(x - 2)^2 + 5(y - 1)^2 = 9$. Uma **elipse** ✓.

```conta
Do quinto ponto até a elipse
1 \cdot (1 - 2) + k \cdot 5 \cdot (5 - 4) = 0 | ponha $(5, 1)$ na mistura
-1 + 5k = 0 \;\Rightarrow\; k = \frac{1}{5} | resolva
5y(y - 2) + x(x - 4) = 0 | multiplique tudo por 5
x^2 - 4x + 5y^2 - 10y = 0 | abra os parênteses
(x^2 - 4x + 4) + 5(y^2 - 2y + 1) = 4 + 5 | complete os quadrados e compense dos dois lados
(x - 2)^2 + 5(y - 1)^2 = 9 | uma elipse de centro $(2, 1)$
```

## O jeito direto: determinante

$$
\begin{vmatrix} x^2 & xy & y^2 & x & y & 1 \\ x_1^2 & x_1y_1 & y_1^2 & x_1 & y_1 & 1 \\ \vdots & & & & & \vdots \\ x_5^2 & x_5y_5 & y_5^2 & x_5 & y_5 & 1 \end{vmatrix} = 0
$$

Ponha qualquer dos cinco pontos em $(x, y)$: duas linhas iguais, determinante zero. Bonito, e bom para o computador.

> [!nao] Alinhados estragam
>
> Com **três** alinhados, a cônica é única e [degenerada](/conceitos/conicas-degeneradas): a reta deles mais a reta dos outros dois. Com **quatro** alinhados, sobra liberdade: a segunda reta pode girar em torno do quinto ponto, e há infinitas.

> [!nao] Você não escolhe o tipo
>
> Cinco pontos ao acaso podem dar elipse ou hipérbole. Para exigir uma parábola, bastam **quatro** pontos, porque “ser parábola” já é uma condição.

## O asteroide perdido

Em 1801, Ceres foi visto por 41 dias e sumiu atrás do Sol. Órbita é cônica. Gauss, com 24 anos, calculou a curva a partir de poucas observações, e o astro reapareceu em dezembro quase exatamente onde ele disse. Como as observações tinham erros, ele usou mais dados que o mínimo e os [mínimos quadrados](/conceitos/minimos-quadrados).

> [!sim] Pascal, aos 16 anos
>
> Ponha seis pontos em uma cônica e ligue-os em um hexágono, mesmo todo cruzado. Prolongue os três pares de lados opostos. Os três cruzamentos ficam **alinhados**. E vale ao contrário: com isso, dados cinco pontos, acham-se quantos quiser da curva **só com régua**.

## Treine

**1.** Quantos pontos determinam uma circunferência? E uma elipse com os eixos na horizontal e na vertical?

> [!resposta] Ver a resposta
>
> Circunferência: $x^2 + y^2 + Dx + Ey + F = 0$ tem 3 letras, então **3** pontos.
>
> Elipse com eixos alinhados: sem $xy$, sobram $A, C, D, E, F$. São 5 letras, e só a proporção conta: **4** pontos.

**2.** Cônica por $(\pm 1, 0)$, $(0, \pm 1)$ e $(2, 2)$: qual o tipo?

> [!resposta] Ver a resposta
>
> Os quatro primeiros pontos dão $x^2 + y^2 + Bxy = 1$.
>
> O quinto: $4 + 4 + 4B = 1$, então $B = -\frac{7}{4}$.
>
> $B^2 - 4AC = \frac{49}{16} - 4 < 0$.
>
> **Elipse.**

**3.** Cinco pontos na reta $y = x$. Que cônica?

> [!resposta] Ver a resposta
>
> A cônica tem de conter a reta $y = x$: ela é um par de retas, $(x - y)(\dots) = 0$.
>
> O segundo fator pode ser **qualquer** reta.
>
> **Não é única.**
