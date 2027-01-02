> [!definicao]
>
> **Girar os eixos** de um ângulo $\theta$ é trocar

$$
x = X\cos\theta - Y\operatorname{sen}\theta \qquad y = X\operatorname{sen}\theta + Y\cos\theta
$$

$X$ e $Y$ são as coordenadas nos eixos novos, inclinados.

> [!analogia] O quadro torto
>
> O quadro está torto na parede. Você pode girar o quadro. Ou pode **inclinar a cabeça**. Para os seus olhos inclinados, ele está reto. Girar os eixos é inclinar a cabeça: a curva não se mexe, e fica simples de descrever.

```figura
titulo: Incline a cabeça até a elipse ficar reta
plano: -4.4 4.4 -3.6 3.6
altura: igual
controle: g 0 90 20 5
leitura: com {g}°, sobra {cos(g*pi/90)} de termo XY
nivel verde: x^2+y^2-x*y 4
segmento lilas: -5*cos(g*pi/180) -5*sen(g*pi/180) 5*cos(g*pi/180) 5*sen(g*pi/180)
segmento lilas: 5*sen(g*pi/180) -5*cos(g*pi/180) -5*sen(g*pi/180) 5*cos(g*pi/180)
```

A curva é $x^2 - xy + y^2 = 4$. Em 45° os eixos lilases coincidem com os da elipse, e o termo $XY$ zera.

## Passo a passo

**Endireite $xy = 2$.**

### 1. Ângulo de 45°

$x = \frac{X - Y}{\sqrt{2}}$

### 2. O outro

$y = \frac{X + Y}{\sqrt{2}}$

### 3. Multiplique

$\frac{X^2 - Y^2}{2} = 2$

### 4. Arrume

$\frac{X^2}{4} - \frac{Y^2}{4} = 1$

```conta
As contas que os passos resumem
\cos 45° = \operatorname{sen} 45° = \frac{1}{\sqrt{2}} | ponha isso nas fórmulas do giro
xy = \frac{X - Y}{\sqrt{2}} \cdot \frac{X + Y}{\sqrt{2}} | multiplique as duas
= \frac{(X - Y)(X + Y)}{2} | $\sqrt{2} \cdot \sqrt{2} = 2$
= \frac{X^2 - Y^2}{2} | produto da soma pela diferença
\frac{X^2 - Y^2}{2} = 2 \;\Rightarrow\; X^2 - Y^2 = 4 | a curva é $xy = 2$; multiplique por 2
\frac{X^2}{4} - \frac{Y^2}{4} = 1 | divida por 4
```

Uma [hipérbole](/conceitos/hiperbole) de $a = b = 2$. O gráfico de $y = \frac{2}{x}$, que você conhece desde a proporção inversa, é uma cônica deitada de lado.

## Que ângulo usar?

Para $Ax^2 + Bxy + Cy^2 + \ldots$, o $XY$ some quando

$$
\cot 2\theta = \frac{A - C}{B}
$$

Se $A = C$, a cotangente é zero, $2\theta = 90°$ e $\theta = 45°$. **É o caso mais comum em exercício.**

Para ver de onde sai, escreva $c = \cos\theta$ e $s = \operatorname{sen}\theta$, e junte só o que tem $XY$:

```conta
Fazer o termo $XY$ sumir
x^2 = (cX - sY)^2 \;\to\; -2cs\,XY | o pedaço com $XY$ do primeiro quadrado
xy = (cX - sY)(sX + cY) \;\to\; (c^2 - s^2)\,XY | do produto: $c \cdot c$ menos $s \cdot s$
y^2 = (sX + cY)^2 \;\to\; 2cs\,XY | do segundo quadrado
B' = -2csA + (c^2 - s^2)B + 2csC | o número que fica na frente do $XY$
B' = -(A - C)\operatorname{sen} 2\theta + B\cos 2\theta | $2cs = \operatorname{sen} 2\theta$ e $c^2 - s^2 = \cos 2\theta$
B\cos 2\theta = (A - C)\operatorname{sen} 2\theta | exija $B' = 0$
\cot 2\theta = \frac{A - C}{B} | divida por $B$ e por $\operatorname{sen} 2\theta$
```

**Endireite $5x^2 + 4xy + 2y^2 = 6$.** Primeiro o ângulo, com as fórmulas do [ângulo metade](/conceitos/angulo-duplo-e-angulo-metade):

```conta
Achar o seno e o cosseno
\cot 2\theta = \frac{5 - 2}{4} = \frac{3}{4} | $A = 5$, $B = 4$, $C = 2$
\cos 2\theta = \frac{3}{5} | triângulo de catetos 3 e 4: a hipotenusa é 5
\cos^2\theta = \frac{1 + \frac{3}{5}}{2} = \frac{4}{5} | ângulo metade: $\frac{1 + \cos 2\theta}{2}$
\operatorname{sen}^2\theta = 1 - \frac{4}{5} = \frac{1}{5} | seno ao quadrado mais cosseno ao quadrado é 1
\cos\theta = \frac{2}{\sqrt{5}} \qquad \operatorname{sen}\theta = \frac{1}{\sqrt{5}} | tire as raízes
```

Agora a troca, com $x = \frac{2X - Y}{\sqrt{5}}$ e $y = \frac{X + 2Y}{\sqrt{5}}$:

```conta
Trocar as letras
5x^2 = 4X^2 - 4XY + Y^2 | $5 \cdot \frac{(2X - Y)^2}{5}$: o 5 cancela
4xy = \frac{4}{5}\left(2X^2 + 3XY - 2Y^2\right) | abra $(2X - Y)(X + 2Y)$
2y^2 = \frac{2}{5}\left(X^2 + 4XY + 4Y^2\right) | abra $(X + 2Y)^2$
X^2: \quad 4 + \frac{8}{5} + \frac{2}{5} = 6 | some o que acompanha $X^2$
XY: \quad -4 + \frac{12}{5} + \frac{8}{5} = 0 | o termo torto **sumiu**
Y^2: \quad 1 - \frac{8}{5} + \frac{8}{5} = 1 | some o que acompanha $Y^2$
6X^2 + Y^2 = 6 \;\Rightarrow\; X^2 + \frac{Y^2}{6} = 1 | divida por 6
```

Uma elipse, inclinada cerca de 27°.

## De onde vêm as fórmulas

O passo $(1, 0)$ do eixo novo é $(\cos\theta, \operatorname{sen}\theta)$ no antigo. O passo $(0, 1)$, virado 90°, é $(-\operatorname{sen}\theta, \cos\theta)$. Andar $X$ do primeiro e $Y$ do segundo dá

$$
X(\cos\theta, \operatorname{sen}\theta) + Y(-\operatorname{sen}\theta, \cos\theta)
$$

São as fórmulas da definição, lidas uma coordenada de cada vez. Guardadas em uma tabela 2 por 2, viram a [matriz de rotação](/conceitos/rotacao-com-matrizes).

```conta
Um giro de 90°, para conferir
X = 2 \qquad Y = 0 \qquad \theta = 90° | 2 passos no primeiro eixo novo
x = 2\cos 90° - 0 = 0 | $\cos 90° = 0$
y = 2\operatorname{sen} 90° + 0 = 2 | $\operatorname{sen} 90° = 1$
(x, y) = (0, 2) | o eixo novo ficou em pé, e o ponto está 2 acima: certo
```

> [!nao] Girar a curva ou os eixos
>
> São sentidos **contrários**. Girar os eixos 30° para a esquerda tem o mesmo efeito visual que girar a curva 30° para a direita. Teste com um ponto fácil antes de confiar no sinal.

## O que não muda

Girar mexe em $A$, $B$ e $C$, mas duas combinações ficam iguais:

$$
A + C \qquad\text{e}\qquad B^2 - 4AC
$$

A primeira sai em poucas linhas, com $c$ e $s$ de novo:

```conta
Por que $A + C$ não muda
A' = Ac^2 + Bcs + Cs^2 | o que acompanha $X^2$ depois da troca
C' = As^2 - Bcs + Cc^2 | o que acompanha $Y^2$
A' + C' = A(c^2 + s^2) + C(s^2 + c^2) | some: o $Bcs$ cancela com o $-Bcs$
A' + C' = A + C | seno ao quadrado mais cosseno ao quadrado é 1
```

```conta
No exemplo $5x^2 + 4xy + 2y^2$
5 + 2 = 7 \qquad 6 + 1 = 7 | a soma, antes e depois
4^2 - 4 \cdot 5 \cdot 2 = 16 - 40 = -24 | o $B^2 - 4AC$ antes
0^2 - 4 \cdot 6 \cdot 1 = -24 | e depois: igual
```

São as **impressões digitais** da curva, e a segunda diz [que cônica ela é](/conceitos/reconhecer-uma-conica-pela-equacao).

> [!sim] Atalho com as impressões digitais
>
> Sem o $XY$, os coeficientes novos $A'$ e $C'$ somam 7 e multiplicam 6. São **6 e 1**. Nenhuma troca de letra foi feita. Em Álgebra Linear esses dois números ganham nome: [autovalores](/conceitos/autovalores-e-autovetores).

```conta
Achar 6 e 1 sem trocar letra nenhuma
A' + C' = 7 | a soma não muda
-4A'C' = -24 \;\Rightarrow\; A'C' = 6 | sem $XY$, sobra só o $-4A'C'$
t^2 - 7t + 6 = 0 | dois números com soma 7 e produto 6 são as raízes disto
(t - 1)(t - 6) = 0 | fatore
t = 1 \quad\text{ou}\quad t = 6 | os dois coeficientes novos
```

## Treine

**1.** Que ângulo endireita $x^2 + xy + y^2 = 3$?

> [!resposta] Ver a resposta
>
> $A = 1$ e $C = 1$: a cotangente de $2\theta$ é $\frac{1 - 1}{1} = 0$.
>
> $2\theta = 90°$.
>
> **45°**.

**2.** E em que curva ela vira?

> [!resposta] Ver a resposta
>
> Soma: $A + C = 2$.
>
> $B^2 - 4AC = 1 - 4 = -3$, então $-4A^\prime C^\prime = -3$ e o produto é $\frac{3}{4}$.
>
> Soma 2 e produto $\frac{3}{4}$: $\frac{3}{2}$ e $\frac{1}{2}$.
>
> $\frac{3}{2}X^2 + \frac{1}{2}Y^2 = 3$: uma **elipse**.

**3.** O ponto $(X, Y) = (2, 0)$, com $\theta = 90°$, é que $(x, y)$?

> [!resposta] Ver a resposta
>
> $x = 2 \cdot \cos 90° - 0 = 0$.
>
> $y = 2 \cdot \operatorname{sen} 90° + 0 = 2$.
>
> **$(0, 2)$**.
