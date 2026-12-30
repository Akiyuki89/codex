> [!definicao]
>
> Formas **paramétricas**, com centro ou vértice na origem:

| Cônica | $x$ | $y$ |
| --- | --- | --- |
| elipse | $a\cos t$ | $b\operatorname{sen}t$ |
| hipérbole | $\frac{a}{\cos t}$ | $b\tan t$ |
| parábola $x^2 = 4py$ | $2pt$ | $pt^2$ |

> [!analogia] A roda em um elástico
>
> Desenhe uma roda em um pano elástico e puxe os lados. Ela vira elipse. O ponto que estava a 60° continua sendo “o de 60°”, mesmo que agora **pareça** estar em outro ângulo. O $t$ é o número escrito nele antes de puxar.

```figura
titulo: O t da roda e o ponto da elipse
plano: -4.8 4.8 -4.6 4.6
altura: igual
controle: g 0 360 50 5
leitura: t = {g}°. Ponto ({4*cos(g*pi/180)}, {2*sen(g*pi/180)})
circulo neutro: 0 0 4
parametrica verde: 4*cos(t) 2*sen(t) 0 6.2832
segmento lilas: 0 0 4*cos(g*pi/180) 4*sen(g*pi/180)
tracejado neutro: 4*cos(g*pi/180) 4*sen(g*pi/180) 4*cos(g*pi/180) 2*sen(g*pi/180)
segmento ambar: 0 0 4*cos(g*pi/180) 2*sen(g*pi/180)
ponto lilas: 4*cos(g*pi/180) 4*sen(g*pi/180)
ponto ambar: 4*cos(g*pi/180) 2*sen(g*pi/180)
```

## Conferir

### 1. Elipse

$\frac{x^2}{a^2} + \frac{y^2}{b^2} = \cos^2 t + \operatorname{sen}^2 t = 1$ ✓

### 2. Hipérbole

$\frac{1}{\cos^2 t} - \tan^2 t = 1$ ✓

### 3. Parábola

$(2pt)^2 = 4p \cdot pt^2$ ✓

> [!nao] O t não é o ângulo do ponto
>
> Na figura, em $t = 50°$ o ponto da elipse é visto do centro a uns 31°. Só coincidem em 0°, 90°, 180° e 270°. Usar um pelo outro é um erro que não dá aviso.

## Fora da origem, e giradas

Some o centro: $x = h + a\cos t$, $y = k + b\operatorname{sen}t$. Para girar de $\theta$, misture:

$$
x = h + a\cos t\cos\theta - b\operatorname{sen}t\operatorname{sen}\theta
$$

$$
y = k + a\cos t\operatorname{sen}\theta + b\operatorname{sen}t\cos\theta
$$

Desenhar uma elipse torta assim é imediato. Pela [equação com $xy$](/conceitos/rotacao-de-eixos), seria um sofrimento.

## A hipérbole de outro jeito

$$
x = \pm a\cosh t \qquad y = b\operatorname{senh}t
$$

com $\cosh t = \frac{e^t + e^{-t}}{2}$ e $\operatorname{senh}t = \frac{e^t - e^{-t}}{2}$. Vale $\cosh^2 t - \operatorname{senh}^2 t = 1$: por isso se chamam seno e cosseno **hiperbólicos**. O sinal escolhe o ramo.

## Para que serve

**Maior produto.** Retângulo de lados paralelos aos eixos dentro da elipse: canto $(a\cos t, b\operatorname{sen}t)$, área $4ab\cos t\operatorname{sen}t = 2ab\operatorname{sen}2t$. Máxima em $t = 45°$: $2ab$. Sem paramétricas, você teria uma raiz para derivar.

**Tangente.** Derive: na elipse, a direção é $(-a\operatorname{sen}t,\; b\cos t)$.

**Desenhar.** Dê valores a $t$ e ligue os pontos. É o que a tela faz.

> [!sim] Kepler e o t
>
> Na órbita, o planeta não anda com $t$ no passo do relógio. A ligação é $M = t - e\operatorname{sen}t$, em que $M$ cresce por igual com o tempo. Não dá para isolar $t$: a equação de Kepler se resolve por [aproximações](/conceitos/metodo-de-newton) há 400 anos.

## Treine

**1.** Paramétricas de $\frac{x^2}{9} + \frac{y^2}{25} = 1$.

> [!resposta] Ver a resposta
>
> $x = 3\cos t$, $y = 5\operatorname{sen}t$.

**2.** Que curva é $x = t$, $y = t^2 - 1$?

> [!resposta] Ver a resposta
>
> A parábola $y = x^2 - 1$.

**3.** Área do maior retângulo em $\frac{x^2}{16} + \frac{y^2}{4} = 1$.

> [!resposta] Ver a resposta
>
> $2 \cdot 4 \cdot 2 = 16$.
