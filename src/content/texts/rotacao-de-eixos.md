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

Uma [hipérbole](/conceitos/hiperbole) de $a = b = 2$. O gráfico de $y = \frac{2}{x}$, que você conhece desde a proporção inversa, é uma cônica deitada de lado.

## Que ângulo usar?

Para $Ax^2 + Bxy + Cy^2 + \ldots$, o $XY$ some quando

$$
\cot 2\theta = \frac{A - C}{B}
$$

Se $A = C$, a cotangente é zero, $2\theta = 90°$ e $\theta = 45°$. **É o caso mais comum em exercício.**

**$5x^2 + 4xy + 2y^2 = 6$:** $\cot 2\theta = \frac{3}{4}$. Então $\cos 2\theta = \frac{3}{5}$, e as fórmulas do [ângulo metade](/conceitos/angulo-duplo-e-angulo-metade) dão $\cos\theta = \frac{2}{\sqrt{5}}$ e $\operatorname{sen}\theta = \frac{1}{\sqrt{5}}$. Trocando, sobra

$$
6X^2 + Y^2 = 6 \quad\Rightarrow\quad X^2 + \frac{Y^2}{6} = 1
$$

Uma elipse, inclinada cerca de 27°.

## De onde vêm as fórmulas

O passo $(1, 0)$ do eixo novo é $(\cos\theta, \operatorname{sen}\theta)$ no antigo. O passo $(0, 1)$, virado 90°, é $(-\operatorname{sen}\theta, \cos\theta)$. Andar $X$ do primeiro e $Y$ do segundo dá

$$
X(\cos\theta, \operatorname{sen}\theta) + Y(-\operatorname{sen}\theta, \cos\theta)
$$

São as fórmulas da definição, lidas uma coordenada de cada vez. Guardadas em uma tabela 2 por 2, viram a [matriz de rotação](/conceitos/rotacao-com-matrizes).

> [!nao] Girar a curva ou os eixos
>
> São sentidos **contrários**. Girar os eixos 30° para a esquerda tem o mesmo efeito visual que girar a curva 30° para a direita. Teste com um ponto fácil antes de confiar no sinal.

## O que não muda

Girar mexe em $A$, $B$ e $C$, mas duas combinações ficam iguais:

$$
A + C \qquad\text{e}\qquad B^2 - 4AC
$$

No exemplo, $A + C = 7$ antes e $6 + 1 = 7$ depois. $B^2 - 4AC = 16 - 40 = -24$ antes e $0 - 24 = -24$ depois. São as **impressões digitais** da curva, e a segunda diz [que cônica ela é](/conceitos/reconhecer-uma-conica-pela-equacao).

> [!sim] Atalho com as impressões digitais
>
> Sem o $XY$, os coeficientes novos $A'$ e $C'$ somam 7 e multiplicam 6. São **6 e 1**. Nenhuma troca de letra foi feita. Em Álgebra Linear esses dois números ganham nome: [autovalores](/conceitos/autovalores-e-autovetores).

## Treine

**1.** Que ângulo endireita $x^2 + xy + y^2 = 3$?

> [!resposta] Ver a resposta
>
> $A = C$: **45°**.

**2.** E em que curva ela vira?

> [!resposta] Ver a resposta
>
> Soma 2 e $B^2 - 4AC = -3$, então produto $\frac{3}{4}$: $\frac{3}{2}$ e $\frac{1}{2}$. $\frac{3}{2}X^2 + \frac{1}{2}Y^2 = 3$, uma **elipse**.

**3.** O ponto $(X, Y) = (2, 0)$, com $\theta = 90°$, é que $(x, y)$?

> [!resposta] Ver a resposta
>
> $(0, 2)$.
