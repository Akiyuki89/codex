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
> $3$, e $4$: não há $xy$.

**2.** Cônica por $(\pm 1, 0)$, $(0, \pm 1)$ e $(2, 2)$: qual o tipo?

> [!resposta] Ver a resposta
>
> $x^2 + y^2 + Bxy = 1$, com $8 + 4B = 1$: $B = -\frac{7}{4}$. $B^2 < 4$: **elipse**.

**3.** Cinco pontos na reta $y = x$. Que cônica?

> [!resposta] Ver a resposta
>
> Essa reta mais **qualquer** outra: não é única.
