> [!definicao]
>
> A circunferência de centro $(a, b)$ e raio $r$ é percorrida por

$$
x = a + r\cos t \qquad y = b + r\operatorname{sen}t
$$

com $t$ de $0$ a $2\pi$.

> [!analogia] O ponteiro do relógio
>
> A [equação comum](/conceitos/equacao-reduzida-da-circunferencia) é um porteiro: você mostra um ponto, e ele diz se está na lista. A paramétrica é um **ponteiro**: você diz a hora, e ele mostra onde está. Para desenhar, o ponteiro é muito melhor.

```figura
titulo: O ângulo escolhe o ponto
plano: -1.6 7.6 -2 5
altura: igual
controle: g 0 360 50 5
leitura: t = {g}°: x = 3 + 2,5·cos t = {3+2.5*cos(g*pi/180)}, y = 1,5 + 2,5·sen t = {1.5+2.5*sen(g*pi/180)}
circulo neutro: 3 1.5 2.5
segmento lilas: 3 1.5 3+2.5*cos(g*pi/180) 1.5
segmento lilas: 3+2.5*cos(g*pi/180) 1.5 3+2.5*cos(g*pi/180) 1.5+2.5*sen(g*pi/180)
seta verde: 3 1.5 3+2.5*cos(g*pi/180) 1.5+2.5*sen(g*pi/180)
ponto ambar: 3+2.5*cos(g*pi/180) 1.5+2.5*sen(g*pi/180)
```

## De onde vem

Ligue o centro ao ponto da roda. Esse raio é a [hipotenusa](/conceitos/catetos-e-hipotenusa) de um triângulo retângulo:

```conta
Do ângulo para o ponto
\cos t = \frac{x - a}{r} | cateto deitado, $x - a$, dividido pela hipotenusa $r$
x = a + r\cos t | multiplique por $r$ e passe o $a$
\operatorname{sen} t = \frac{y - b}{r} | cateto em pé dividido pela hipotenusa
y = b + r\operatorname{sen} t | multiplique por $r$ e passe o $b$
```

Com centro $(3, 1)$, raio 2 e $t = 60°$:

```conta
Um ponto da roda
x = 3 + 2\cos 60° = 3 + 2 \cdot 0,5 = 4 | anda 1 para a direita do centro
y = 1 + 2\operatorname{sen} 60° \approx 1 + 1,73 = 2,73 | sobe 1,73
(4 - 3)^2 + (2,73 - 1)^2 \approx 1 + 3 = 4 | confira: é o raio ao quadrado
```

## De uma forma para a outra

**Paramétrica para comum.** $x = 3 + 2,5\cos t$, $y = 1,5 + 2,5\operatorname{sen}t$.

### 1. Isole

$\cos t = \frac{x - 3}{2,5}$ e $\operatorname{sen}t = \frac{y - 1,5}{2,5}$

### 2. Use sen² + cos² = 1

$(x - 3)^2 + (y - 1,5)^2 = 6,25$

```conta
A passagem, linha por linha
\cos^2 t + \operatorname{sen}^2 t = 1 | vale para todo ângulo
\frac{(x - 3)^2}{2,5^2} + \frac{(y - 1,5)^2}{2,5^2} = 1 | troque o cosseno e o seno pelas frações
(x - 3)^2 + (y - 1,5)^2 = 2,5^2 | multiplique tudo por $2,5^2$
(x - 3)^2 + (y - 1,5)^2 = 6,25 | o $t$ sumiu: é a forma comum
```

**Comum para paramétrica.** $(x + 1)^2 + (y - 4)^2 = 9$: centro $(-1, 4)$, raio 3. $x = -1 + 3\cos t$, $y = 4 + 3\operatorname{sen}t$.

> [!nao] Raio, não raio ao quadrado
>
> De $= 9$, o que entra é $3$.

> [!nao] O ângulo é visto do centro
>
> $t = 90°$ é o ponto mais alto **da roda**, e não o ponto a 90° visto da origem dos eixos.

## Arcos

Meia roda de cima: $t$ de $0$ a $\pi$. Um quarto: até $\frac{\pi}{2}$. A forma comum não consegue fazer isso sem remendo. É como todo programa de desenho guarda um arco: centro, raio, ângulo inicial e final.

## Movimento

Troque $t$ por $\omega t$, com $t$ em segundos. $\omega$ é a **velocidade angular**: quantos radianos por segundo.

**Roda-gigante de raio 10 m, centro a 12 m do chão, uma volta por minuto, saindo de baixo.** Altura:

$$
h = 12 - 10\cos\left(\frac{2\pi t}{60}\right)
$$

Em $t = 0$: 2 m. Em 15 s: 12 m. Em 30 s: 22 m, no topo ✓.

```conta
De onde vem a altura da roda-gigante
\omega = \frac{2\pi}{60} | uma volta, $2\pi$ radianos, em 60 segundos
t = 0: \quad h = 12 - 10 \cdot \cos 0 = 2 | saiu de baixo: centro menos o raio; por isso o sinal de menos
t = 15: \quad h = 12 - 10 \cdot \cos\frac{\pi}{2} = 12 | um quarto de volta: cosseno zero, na altura do centro
t = 30: \quad h = 12 - 10 \cdot \cos\pi = 22 | meia volta: $\cos\pi = -1$, e menos com menos dá mais
```

A [derivada](/conceitos/o-que-e-a-derivada) da posição é $(-r\omega\operatorname{sen}\omega t,\; r\omega\cos\omega t)$: **perpendicular** ao raio, de tamanho $r\omega$. Solte a pedra da funda e ela sai pela tangente.

## Pontos igualmente espaçados

Os 6 cantos de um hexágono: $t = 0°, 60°, 120°, \dots$ Os 12 números do relógio: de 30 em 30. Qualquer polígono regular de $n$ lados é a roda com $t = \frac{360°}{n}k$.

## Sem seno nem cosseno

$$
x = \frac{1 - u^2}{1 + u^2} \qquad y = \frac{2u}{1 + u^2}
$$

também percorre a roda de raio 1, todos os pontos menos $(-1, 0)$, só com as quatro operações.

```conta
Por que fica sempre na roda
x^2 + y^2 = \frac{(1 - u^2)^2 + (2u)^2}{(1 + u^2)^2} | some os quadrados: mesmo denominador
= \frac{1 - 2u^2 + u^4 + 4u^2}{(1 + u^2)^2} | abra os dois de cima
= \frac{1 + 2u^2 + u^4}{(1 + u^2)^2} | $-2u^2 + 4u^2 = 2u^2$
= \frac{(1 + u^2)^2}{(1 + u^2)^2} = 1 | em cima apareceu o mesmo quadrado de baixo
```

```conta
Com $u = \frac{1}{2}$
u^2 = \frac{1}{4} \qquad 1 + u^2 = \frac{5}{4} | o que vai embaixo
x = \frac{1 - \frac{1}{4}}{\frac{5}{4}} = \frac{3}{4} \cdot \frac{4}{5} = \frac{3}{5} | dividir por uma fração é multiplicar pela invertida
y = \frac{2 \cdot \frac{1}{2}}{\frac{5}{4}} = 1 \cdot \frac{4}{5} = \frac{4}{5} | o mesmo com o $y$
```

> [!sim] De brinde, Pitágoras
>
> $u = \frac{1}{2}$ deu $3, 4, 5$. $u = \frac{2}{3}$ dá $\left(\frac{5}{13}, \frac{12}{13}\right)$: o triângulo $5, 12, 13$. Cada fração gera um triângulo retângulo de lados inteiros, e **todos** saem assim. Os babilônios tinham tabelas deles.

## Treine

**1.** Paramétricas da roda de centro $(0, 2)$ e raio 5.

> [!resposta] Ver a resposta
>
> Centro mais raio vezes cosseno e seno:
>
> $x = 0 + 5\cos t$ e $y = 2 + 5\operatorname{sen}t$.
>
> **$x = 5\cos t$, $y = 2 + 5\operatorname{sen}t$**.

**2.** Que curva é $x = 4 + \cos t$, $y = \operatorname{sen}t$, com $t$ de $0$ a $\pi$?

> [!resposta] Ver a resposta
>
> O centro é $(4, 0)$ e o raio, 1: $(x - 4)^2 + y^2 = 1$.
>
> De $0$ a $\pi$, o seno é positivo ou zero, então $y \geq 0$.
>
> **Meia** circunferência, a de cima.

**3.** Os cantos do quadrado inscrito na roda de raio 1, começando em $t = 45°$.

> [!resposta] Ver a resposta
>
> São quatro cantos: de 90° em 90°, em 45°, 135°, 225° e 315°.
>
> Em 45°, cosseno e seno valem $\frac{\sqrt{2}}{2}$; nos outros, só mudam os sinais.
>
> $\left(\pm\frac{\sqrt{2}}{2}, \pm\frac{\sqrt{2}}{2}\right)$.
