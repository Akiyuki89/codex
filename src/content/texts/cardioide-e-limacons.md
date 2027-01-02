> [!definicao]
>
> Os **limaçons** são as curvas

$$
r = b + a\cos\theta
$$

Quando $a = b$, é a **cardioide**: $r = a(1 + \cos\theta)$.

> [!analogia] O quanto se ouve de cada lado
>
> Um microfone de cantor pega bem a voz na frente, metade dos lados e **nada** de trás, onde está a caixa de som. Desenhe, em cada direção, uma seta do tamanho do que ele ouve. As pontas formam um coração deitado. Está impresso na embalagem: “cardioide”.

```figura
titulo: Mude o b
plano: -3.4 5.6 -3.6 3.6
altura: igual
controle: b 0 3.4 2 0.2
leitura: r = {b} + 2·cos θ. Em 2, cardioide; abaixo, laço; acima, só um amassado
parametrica verde: (b+2*cos(t))*cos(t) (b+2*cos(t))*sen(t) 0 6.2832
ponto ambar: 0 0
```

## Os quatro jeitos

| Relação | Forma |
| --- | --- |
| $b < a$ | com um **laço** por dentro |
| $b = a$ | cardioide, com bico |
| $a < b < 2a$ | amassado, sem bico |
| $b \ge 2a$ | ovo, sem reentrância |

O laço aparece porque o raio fica negativo. Veja $r = 1 + 2\cos\theta$:

```conta
Seguir o laço
\theta = 0°: \quad r = 1 + 2 = 3 | a ponta da frente
\theta = 90°: \quad r = 1 + 0 = 1 | de lado
1 + 2\cos\theta = 0 \;\Rightarrow\; \cos\theta = -\tfrac{1}{2} | quando passa pelo centro?
\theta = 120° \quad\text{e}\quad 240° | nesses dois ângulos
\theta = 180°: \quad r = 1 - 2 = -1 | entre eles o raio é negativo: o ponto é $(1, 0)$, **na frente**
```

## Cardioide, passo a passo

**$r = 1 + \cos\theta$.**

### 1. Frente, 0°

$r = 2$

### 2. Lados, 90° e 270°

$r = 1$

### 3. Atrás, 180°

$r = 0$: o bico, na origem

### 4. Ligue

simétrica em cima e embaixo, porque $\cos(-\theta) = \cos\theta$

> [!nao] Seno vira o coração
>
> Com $1 + \operatorname{sen}\theta$, a parte gorda vai para cima e o bico olha para baixo. Com sinal de menos, o contrário.

## Medidas da cardioide

Para $r = a(1 + \cos\theta)$: comprimento $8a$ e área $\frac{3}{2}\pi a^2$. De novo o comprimento sem $\pi$, como na [cicloide](/conceitos/cicloide).

```conta
O comprimento
r^2 + (r')^2 = a^2(1 + 2\cos\theta + \cos^2\theta + \operatorname{sen}^2\theta) | o passo em polares, ao quadrado; $r' = -a\operatorname{sen}\theta$
= 2a^2(1 + \cos\theta) = 4a^2\cos^2\frac{\theta}{2} | porque $1 + \cos\theta = 2\cos^2\frac{\theta}{2}$
L = 2\int_0^{\pi}2a\cos\frac{\theta}{2}\,d\theta | a metade de cima, duas vezes
L = 2\left[4a\operatorname{sen}\frac{\theta}{2}\right]_0^{\pi} | a antiderivada
L = 8a | em $\pi$ o seno da metade é 1
```

```conta
A área
\frac{1}{2}\int_0^{2\pi}a^2(1 + 2\cos\theta + \cos^2\theta)\,d\theta | meio raio ao quadrado, somado
\int 1 = 2\pi \quad \int 2\cos\theta = 0 \quad \int\cos^2\theta = \pi | os três pedaços, em uma volta
\frac{a^2}{2}(2\pi + 0 + \pi) = \frac{3}{2}\pi a^2 | junte
```

Outra curiosidade: toda reta pelo bico corta a curva em dois pontos à distância fixa $2a$, porque $(1 + \cos\theta) + (1 - \cos\theta) = 2$.

## Três jeitos de fazer uma

- **Moeda:** uma rola em volta de outra **igual**. É a [epicicloide](/conceitos/epicicloides-e-hipocicloides) de razão 1.
- **Círculos:** marque um ponto em uma circunferência. Desenhe muitos círculos com centro nela que passem por ele. A borda de todos juntos é uma cardioide.
- **Linhas:** divida um círculo em 72 pontos numerados e ligue cada $n$ a $2n$. As linhas cercam uma cardioide. Com $3n$, sai a nefroide.

```conta
Por que a moeda faz uma cardioide
x = 2r\cos t - r\cos 2t \qquad y = 2r\operatorname{sen}t - r\operatorname{sen}2t | a epicicloide com $R = r$
x - r = 2r\cos t - r(2\cos^2 t - 1) - r | meça a partir do bico, que está em $(r, 0)$
x - r = 2r\cos t(1 - \cos t) | os $r$ cancelam; ponha em evidência
y = 2r\operatorname{sen}t(1 - \cos t) | porque $\operatorname{sen}2t = 2\operatorname{sen}t\cos t$
\text{distância ao bico} = 2r(1 - \cos t) | os dois têm o mesmo fator: é **cardioide**, com $a = 2r$
```

```figura
titulo: Ligue n a 2n
plano: -3.6 3.6 -3.2 3.2
altura: igual
eixos: nenhum
circulo neutro: 0 0 3
segmento verde: 2.989 0.261 2.954 0.521
segmento verde: 2.954 0.521 2.819 1.026
segmento verde: 2.898 0.776 2.598 1.5
segmento verde: 2.819 1.026 2.298 1.928
segmento verde: 2.719 1.268 1.928 2.298
segmento verde: 2.598 1.5 1.5 2.598
segmento verde: 2.457 1.721 1.026 2.819
segmento verde: 2.298 1.928 0.521 2.954
segmento verde: 2.121 2.121 0 3
segmento verde: 1.928 2.298 -0.521 2.954
segmento verde: 1.721 2.457 -1.026 2.819
segmento verde: 1.5 2.598 -1.5 2.598
segmento verde: 1.268 2.719 -1.928 2.298
segmento verde: 1.026 2.819 -2.298 1.928
segmento verde: 0.776 2.898 -2.598 1.5
segmento verde: 0.521 2.954 -2.819 1.026
segmento verde: 0.261 2.989 -2.954 0.521
segmento verde: 0 3 -3 0
segmento verde: -0.261 2.989 -2.954 -0.521
segmento verde: -0.521 2.954 -2.819 -1.026
segmento verde: -0.776 2.898 -2.598 -1.5
segmento verde: -1.026 2.819 -2.298 -1.928
segmento verde: -1.268 2.719 -1.928 -2.298
segmento verde: -1.5 2.598 -1.5 -2.598
segmento verde: -1.721 2.457 -1.026 -2.819
segmento verde: -1.928 2.298 -0.521 -2.954
segmento verde: -2.121 2.121 -0 -3
segmento verde: -2.298 1.928 0.521 -2.954
segmento verde: -2.457 1.721 1.026 -2.819
segmento verde: -2.598 1.5 1.5 -2.598
segmento verde: -2.719 1.268 1.928 -2.298
segmento verde: -2.819 1.026 2.298 -1.928
segmento verde: -2.898 0.776 2.598 -1.5
segmento verde: -2.954 0.521 2.819 -1.026
segmento verde: -2.989 0.261 2.954 -0.521
segmento verde: -3 0 3 -0
segmento verde: -2.989 -0.261 2.954 0.521
segmento verde: -2.954 -0.521 2.819 1.026
segmento verde: -2.898 -0.776 2.598 1.5
segmento verde: -2.819 -1.026 2.298 1.928
segmento verde: -2.719 -1.268 1.928 2.298
segmento verde: -2.598 -1.5 1.5 2.598
segmento verde: -2.457 -1.721 1.026 2.819
segmento verde: -2.298 -1.928 0.521 2.954
segmento verde: -2.121 -2.121 0 3
segmento verde: -1.928 -2.298 -0.521 2.954
segmento verde: -1.721 -2.457 -1.026 2.819
segmento verde: -1.5 -2.598 -1.5 2.598
segmento verde: -1.268 -2.719 -1.928 2.298
segmento verde: -1.026 -2.819 -2.298 1.928
segmento verde: -0.776 -2.898 -2.598 1.5
segmento verde: -0.521 -2.954 -2.819 1.026
segmento verde: -0.261 -2.989 -2.954 0.521
segmento verde: -0 -3 -3 0
segmento verde: 0.261 -2.989 -2.954 -0.521
segmento verde: 0.521 -2.954 -2.819 -1.026
segmento verde: 0.776 -2.898 -2.598 -1.5
segmento verde: 1.026 -2.819 -2.298 -1.928
segmento verde: 1.268 -2.719 -1.928 -2.298
segmento verde: 1.5 -2.598 -1.5 -2.598
segmento verde: 1.721 -2.457 -1.026 -2.819
segmento verde: 1.928 -2.298 -0.521 -2.954
segmento verde: 2.121 -2.121 -0 -3
segmento verde: 2.298 -1.928 0.521 -2.954
segmento verde: 2.457 -1.721 1.026 -2.819
segmento verde: 2.598 -1.5 1.5 -2.598
segmento verde: 2.719 -1.268 1.928 -2.298
segmento verde: 2.819 -1.026 2.298 -1.928
segmento verde: 2.898 -0.776 2.598 -1.5
segmento verde: 2.954 -0.521 2.819 -1.026
segmento verde: 2.989 -0.261 2.954 -0.521
```

## Onde aparece

O corpo central do conjunto de [Mandelbrot](/conceitos/fractais) é uma cardioide perfeita. Antenas de rastreio usam a parte de trás, onde o sinal some: girar até **sumir** é mais preciso que girar até ficar forte.

> [!sim] A inversa de uma parábola
>
> Troque $r$ por $\frac{1}{r}$: a cardioide vira $r = \frac{1}{1 + \cos\theta}$, que é uma [parábola em polares](/conceitos/conicas-em-coordenadas-polares). Os limaçons com laço viram hipérboles, e os outros, elipses. É a [inversão](/conceitos/inversao-em-uma-circunferencia) trabalhando.

## Treine

**1.** $r = 3 + 3\cos\theta$: até onde vai para a direita?

> [!resposta] Ver a resposta
>
> O maior raio é em $\theta = 0°$.
>
> $r = 3 + 3 \cdot 1 = 6$.

**2.** $r = 1 + 2\cos\theta$ tem laço?

> [!resposta] Ver a resposta
>
> Aqui $b = 1$ e $a = 2$: $b < a$, então **sim**.
>
> O raio zera em $\cos\theta = -\frac{1}{2}$, e fica negativo entre 120° e 240°.

**3.** Quanto o microfone ouve de quem está a 60° da frente, comparado à frente?

> [!resposta] Ver a resposta
>
> Na frente: $1 + \cos 0° = 2$.
>
> A 60°: $1 + \cos 60° = 1,5$.
>
> $\frac{1,5}{2} = 75\%$.
