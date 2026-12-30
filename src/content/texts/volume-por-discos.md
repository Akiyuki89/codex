> [!definicao]
>
> Gire uma região em volta de um eixo: surge um **sólido de revolução**. Cortado em fatias finas, cada uma é um **disco** de área $\pi r^2$. Some:

$$
V = \pi\int_a^b \big[\verde{f(x)}\big]^2\, dx
$$

> [!analogia] O pepino fatiado
>
> Quer o volume de um pepino torto? Corte em rodelas finas. Cada uma é quase um cilindro: área da rodela vezes a espessura. Some todas. O Cálculo só faz as rodelas ficarem tão finas que o “quase” desaparece.

```figura
titulo: A curva √x girando em torno do eixo x
plano: -1.2 4.6 -2.7 2.7
altura: 300
eixos: nenhum
vista: giro 20
controle: giro -90 0 -65 5
controle: corte 0.5 4 2.5 0.25
leitura: em x = {corte}, o disco tem raio {raiz(corte)} e área {pi*corte}
superficie3 lilas: u raiz(u)*cos(v) raiz(u)*sen(v) 0 4 0 2*pi
curva3 verde: t 0 raiz(t) 0 4
curva3 ambar: corte raiz(corte)*cos(t) raiz(corte)*sen(t) 0 2*pi
segmento3 ambar: corte 0 0 corte 0 raiz(corte)
tracejado3 neutro: -0.5 0 0 5 0 0
```

## Discos

**Gire $y = \sqrt{x}$, de 0 a 4, em torno do eixo $x$.**

### 1. Raio

$r = \sqrt{x}$

### 2. Área da fatia

$\pi r^2 = \pi x$

### 3. Some

$\pi\int_0^4 x\, dx$

### 4. Resultado

$8\pi \approx 25,1$

> [!nao] Esquecer o quadrado
>
> É a **área** da fatia que se soma, $\pi r^2$. $\pi\int f(x)\, dx$ não é volume de nada.

## Arruelas: quando há um buraco

Se a região não encosta no eixo, a fatia tem um furo, como um anel. Tire o disco de dentro do disco de fora:

$$
V = \pi\int_a^b \big(\verde{R^2} - \lilas{r^2}\big)\, dx
$$

```figura
titulo: A fatia é um anel
plano: -3.4 3.4 -2.9 2.9
altura: igual
eixos: nenhum
passo: O disco de fora, de raio R.
disco verde: 0 0 2.4
segmento ambar: 0 0 2.4 0 | R @ 1.9 0.35
passo: Tire o de dentro, de raio r.
disco verde: 0 0 2.4
disco erro: 0 0 1.2
segmento ambar: 0 0 1.2 0 | r @ 0.6 0.35
passo: Sobra o anel: π(R² − r²).
disco verde: 0 0 2.4
circulo lilas: 0 0 1.2
texto verde: 0 1.75 | anel
```

**Gire a região entre $y = x$ e $y = x^2$, de 0 a 1, em torno do eixo $x$.** Fora está a reta, e dentro, a parábola:

$$
\pi\int_0^1 (x^2 - x^4)\, dx = \pi\left(\frac{1}{3} - \frac{1}{5}\right) = \frac{2\pi}{15}
$$

> [!nao] Quadrado da diferença
>
> $R^2 - r^2$ **não é** $(R - r)^2$. Com $R = 3$ e $r = 2$: um dá 5, o outro dá 1.

## Outros eixos

| Gira em torno de | Raio | Variável |
| --- | --- | --- |
| eixo $x$ | $f(x)$ | $dx$ |
| reta $y = k$ | $\lvert f(x) - k \rvert$ | $dx$ |
| eixo $y$ | $g(y)$ | $dy$ |

O raio é sempre a **distância** da curva até o eixo de giro. As fatias são sempre **perpendiculares** a ele.

**$y = x^2$, de $y = 0$ a $4$, em torno do eixo $y$.** O raio é $x = \sqrt{y}$: $\pi\int_0^4 y\, dy = 8\pi$.

## A fórmula da esfera

Gire o meio círculo $y = \sqrt{r^2 - x^2}$:

$$
V = \pi\int_{-r}^{r} (r^2 - x^2)\, dx = \pi\left[r^2 x - \frac{x^3}{3}\right]_{-r}^{r} = \frac{4}{3}\pi r^3
$$

O mesmo método, com uma reta, dá o cone: $\frac{1}{3}\pi r^2 h$. O **um terço** misterioso é o $\frac{x^3}{3}$ da integral de $x^2$.

## Fatias que não são discos

A ideia é maior que o giro. Se você souber a **área** da fatia em cada $x$, tem o volume:

$$
V = \int_a^b A(x)\, dx
$$

Uma pirâmide de base quadrada de lado 6 e altura 9: a fatia a uma distância $x$ da ponta é um quadrado de lado $\frac{6x}{9}$. $\int_0^9 \frac{4x^2}{9}\, dx = 108$. Confere com $\frac{1}{3} \cdot 36 \cdot 9$.

## Indo mais fundo: a pilha de moedas

Empilhe 20 moedas, bem alinhadas. Agora empurre a pilha para que ela fique **torta**. O volume mudou? Não: são as mesmas moedas. Esse é o **princípio de Cavalieri**, de 1635: se, em cada altura, as fatias de dois sólidos têm a mesma área, os volumes são iguais.

Na China, no século V, **Zu Gengzhi** usou a mesma ideia para achar o volume da esfera. A fatia da meia esfera, na altura $h$, tem área $\pi(r^2 - h^2)$. A de um cilindro com um cone furado nele, também: $\pi r^2 - \pi h^2$. Fatias iguais, volumes iguais. E o cilindro menos o cone dá $\frac{2}{3}\pi r^3$. A esfera foi resolvida com um cilindro e um cone, mais de mil anos antes do Cálculo.

## Treine

**1.** Gire $y = 3$, de 0 a 5, em torno do eixo $x$. Que sólido é, e qual o volume?

> [!resposta] Ver a resposta
>
> Um cilindro: $\pi \cdot 9 \cdot 5 = 45\pi$.

**2.** Gire $y = x^2$, de 0 a 2, em torno do eixo $x$.

> [!resposta] Ver a resposta
>
> $\pi\int_0^2 x^4\, dx = \frac{32\pi}{5}$.

**3.** Gire a região entre $y = 4$ e $y = x^2$, com $0 \le x \le 2$, em torno do eixo $x$.

> [!resposta] Ver a resposta
>
> $\pi\int_0^2 (16 - x^4)\, dx = \frac{128\pi}{5}$.
