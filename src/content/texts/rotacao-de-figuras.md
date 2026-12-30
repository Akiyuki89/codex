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

É “tire o sapato, conserte, calce de novo”. O mesmo truque serve para refletir e ampliar fora da origem.

## Ângulo qualquer

**$(4, 2)$ de 30°:** $x' = 4 \cdot 0,866 - 2 \cdot 0,5 = 2,46$; $y' = 2 + 1,73 = 3,73$. Confira o tamanho: $\sqrt{20}$ antes e depois ✓.

A fórmula vem da [soma de ângulos](/conceitos/soma-e-diferenca-de-angulos): o ponto está em $r(\cos\alpha, \operatorname{sen}\alpha)$ e vai para $r(\cos(\alpha + \theta), \operatorname{sen}(\alpha + \theta))$.

## Achar o centro de um giro

Você tem a figura antes e depois. O centro está à mesma distância de $P$ e de $P'$: está na [mediatriz](/conceitos/mediatriz-e-bissetriz) de $PP'$. Faça com dois pontos e cruze as mediatrizes. É como se descobre o eixo de uma porta a partir de duas fotos.

## Dois giros

Mesmo centro: os ângulos **somam**. Centros diferentes: é um giro de ângulo somado, em torno de um **terceiro** centro. A não ser que a soma dê uma volta inteira: aí vira [translação](/conceitos/translacao-de-figuras). Os pedais da bicicleta fazem isso: a haste gira para um lado, o pedal para o outro, e o seu pé fica sempre na horizontal.

> [!sim] Na tela, o sentido inverte
>
> Em jogos e editores, o $y$ cresce para **baixo**. A mesma fórmula, ali, gira no sentido **horário**. É a causa de muito boneco rodando para o lado errado.

## Treine

**1.** $(3, -2)$ girado 90°.

> [!resposta] Ver a resposta
>
> $(2, 3)$.

**2.** $(5, 5)$ girado 180° em torno de $(4, 1)$.

> [!resposta] Ver a resposta
>
> $(3, -3)$.

**3.** Giro de 200° e depois de 160°, mesmo centro.

> [!resposta] Ver a resposta
>
> $360°$: nada mudou.
