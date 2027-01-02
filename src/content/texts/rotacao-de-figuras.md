> [!definicao]
>
> A **rotação** de ângulo $\theta$ em torno da origem, no sentido anti-horário, leva $(x, y)$ a

$$
x' = x\cos\theta - y\operatorname{sen}\theta \qquad y' = x\operatorname{sen}\theta + y\cos\theta
$$

> [!analogia] O alfinete
>
> Prenda uma foto na cortiça com **um** alfinete e empurre. Tudo roda, menos o furo. Cada pedaço da foto anda em um círculo em volta do alfinete: os de longe andam muito, os de perto, pouco. O ângulo, porém, é o mesmo para todos.

```figura
titulo: Gire em torno do alfinete
plano: -4 8 -4 7
altura: igual
controle: g -180 180 60 5
leitura: giro de {g}° em torno de (2, 1)
poligono neutro: 4 1 7 1 5 3
poligono verde: 2+2*cos(g*pi/180) 1+2*sen(g*pi/180) 2+5*cos(g*pi/180) 1+5*sen(g*pi/180) 2+3*cos(g*pi/180)-2*sen(g*pi/180) 1+3*sen(g*pi/180)+2*cos(g*pi/180)
segmento lilas: 2 1 7 1
segmento lilas: 2 1 2+5*cos(g*pi/180) 1+5*sen(g*pi/180)
ponto ambar: 2 1
```

## Os giros de cabeça

| Giro | $(x, y)$ vira |
| --- | --- |
| 90° | $(-y, x)$ |
| 180° | $(-x, -y)$ |
| 270° (ou $-90°$) | $(y, -x)$ |

```conta
As três linhas pela fórmula
90°: \quad x' = x \cdot 0 - y \cdot 1 = -y | $\cos 90° = 0$ e $\operatorname{sen}90° = 1$
y' = x \cdot 1 + y \cdot 0 = x | o ponto vira $(-y, x)$
180°: \quad x' = -x,\; y' = -y | $\cos 180° = -1$ e $\operatorname{sen}180° = 0$
270°: \quad x' = y,\; y' = -x | $\cos 270° = 0$ e $\operatorname{sen}270° = -1$
```

> [!nao] Decorar o sinal
>
> Não decore: teste com $(1, 0)$. Girando 90° para a esquerda ele vai para $(0, 1)$. $(-y, x) = (0, 1)$ ✓. Se desse $(0, -1)$, era o outro sentido.

## Centro em outro lugar

**Gire $P(7, 1)$ de 90° em torno de $C(2, 1)$.**

### 1. Leve o centro à origem

$(7, 1) - (2, 1) = (5, 0)$

### 2. Gire

$(0, 5)$

### 3. Traga de volta

$(0, 5) + (2, 1) = (2, 6)$

```conta
Conferir o giro
CP = (5, 0) \qquad CP' = (0, 5) | do centro ao ponto, antes e depois
5 \text{ e } 5 | o mesmo tamanho
(5, 0) \cdot (0, 5) = 0 | escalar zero: o ângulo é 90°
```

É “tire o sapato, conserte, calce de novo”. O mesmo truque serve para refletir e ampliar fora da origem.

## Ângulo qualquer

**$(4, 2)$ de 30°:**

```conta
Girar 30°
\cos 30° \approx 0,866 \qquad \operatorname{sen}30° = 0,5 | os dois números do giro
x' = 4 \cdot 0,866 - 2 \cdot 0,5 | $x$ com cosseno, $y$ com seno e sinal de menos
x' = 3,464 - 1 \approx 2,46 | o novo $x$
y' = 4 \cdot 0,5 + 2 \cdot 0,866 \approx 3,73 | trocados, e com sinal de mais
2,46^2 + 3,73^2 \approx 6,07 + 13,93 = 20 | confira: $4^2 + 2^2 = 20$, o mesmo tamanho
```

A fórmula vem da [soma de ângulos](/conceitos/soma-e-diferenca-de-angulos): o ponto está em $r(\cos\alpha, \operatorname{sen}\alpha)$ e vai para $r(\cos(\alpha + \theta), \operatorname{sen}(\alpha + \theta))$.

```conta
De onde vem a fórmula
x = r\cos\alpha \qquad y = r\operatorname{sen}\alpha | o ponto antes: distância $r$, ângulo $\alpha$
x' = r\cos(\alpha + \theta) | depois: mesma distância, ângulo maior
x' = r\cos\alpha\cos\theta - r\operatorname{sen}\alpha\operatorname{sen}\theta | o cosseno da soma
x' = x\cos\theta - y\operatorname{sen}\theta | troque $r\cos\alpha$ por $x$ e $r\operatorname{sen}\alpha$ por $y$
y' = r\operatorname{sen}\alpha\cos\theta + r\cos\alpha\operatorname{sen}\theta | o seno da soma
y' = y\cos\theta + x\operatorname{sen}\theta | a segunda linha
```

## Achar o centro de um giro

Você tem a figura antes e depois. O centro está à mesma distância de $P$ e de $P'$: está na [mediatriz](/conceitos/mediatriz-e-bissetriz) de $PP'$. Faça com dois pontos e cruze as mediatrizes. É como se descobre o eixo de uma porta a partir de duas fotos.

**$A(5, 0) \to A'(4, 1)$ e $B(7, 2) \to B'(2, 3)$.**

```conta
Cruzar as mediatrizes
(x - 5)^2 + y^2 = (x - 4)^2 + (y - 1)^2 | o centro está à mesma distância de $A$ e de $A'$
-10x + 25 = -8x - 2y + 17 | os quadrados cancelam
x - y = 4 | a primeira mediatriz
(x - 7)^2 + (y - 2)^2 = (x - 2)^2 + (y - 3)^2 | agora com $B$ e $B'$
-14x - 4y + 53 = -4x - 6y + 13 \;\Rightarrow\; 5x - y = 20 | a segunda
4x = 16 \;\Rightarrow\; x = 4,\; y = 0 | subtraia uma da outra: o centro é $(4, 0)$
```

Confira: de $(4, 0)$ a $A$ é $(1, 0)$, e a $A'$ é $(0, 1)$. Giro de 90°. De $(4, 0)$ a $B$ é $(3, 2)$, e a $B'$ é $(-2, 3)$. Também.

## Dois giros

Mesmo centro: os ângulos **somam**. Centros diferentes: é um giro de ângulo somado, em torno de um **terceiro** centro. A não ser que a soma dê uma volta inteira: aí vira [translação](/conceitos/translacao-de-figuras). Os pedais da bicicleta fazem isso: a haste gira para um lado, o pedal para o outro, e o seu pé fica sempre na horizontal.

```conta
90° na origem, depois 90° em $(2, 0)$
(x, y) \to (-y, x) | o primeiro giro
(-y - 2,\; x) | leve o segundo centro à origem
(-x,\; -y - 2) | gire 90°: $(a, b)$ vira $(-b, a)$
(2 - x,\; -y - 2) | traga de volta
x = 2 - x,\; y = -y - 2 | quem fica parado?
(1, -1) | é uma meia-volta em torno de um **terceiro** centro
```

> [!sim] Na tela, o sentido inverte
>
> Em jogos e editores, o $y$ cresce para **baixo**. A mesma fórmula, ali, gira no sentido **horário**. É a causa de muito boneco rodando para o lado errado.

## Treine

**1.** $(3, -2)$ girado 90°.

> [!resposta] Ver a resposta
>
> A regra é $(-y, x)$, com $x = 3$ e $y = -2$.
>
> $(-(-2), 3) = (2, 3)$.

**2.** $(5, 5)$ girado 180° em torno de $(4, 1)$.

> [!resposta] Ver a resposta
>
> Tire o centro: $(5, 5) - (4, 1) = (1, 4)$.
>
> Gire 180°: $(-1, -4)$.
>
> Devolva: $(-1, -4) + (4, 1) = (3, -3)$.

**3.** Giro de 200° e depois de 160°, mesmo centro.

> [!resposta] Ver a resposta
>
> Mesmo centro: os ângulos somam. $200° + 160° = 360°$.
>
> Uma volta inteira: nada mudou.
