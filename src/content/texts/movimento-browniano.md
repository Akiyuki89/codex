> [!definicao]
>
> O **movimento browniano** $B(t)$ começa em 0, é contínuo, tem deslocamentos independentes e, em um intervalo de duração $t$,

$$
B(s + t) - B(s) \sim N(0, t)
$$

> [!analogia] O grão de pólen
>
> Em 1827, o botânico Robert Brown viu no microscópio grãos na água tremendo sem parar. Estariam vivos? Não: bilhões de moléculas de água invisíveis batem no grão, cada batida para um lado. É o jogo de empurra em que ninguém vence e o grão não para. Em 1905, Einstein usou essa tremedeira para provar que os **átomos existem**.

```figura
titulo: Mais passos, passos menores
plano: -0.05 1.05 -1.7 1.7
altura: 280
marcas: 0.25 1
passo: 16 passos de altura 1/4: ainda se veem os degraus.
segmento verde: 0 0 0.0625 0.25
segmento verde: 0.0625 0.25 0.125 0.5
segmento verde: 0.125 0.5 0.1875 0.75
segmento verde: 0.1875 0.75 0.25 0.5
segmento verde: 0.25 0.5 0.3125 0.75
segmento verde: 0.3125 0.75 0.375 1
segmento verde: 0.375 1 0.4375 0.75
segmento verde: 0.4375 0.75 0.5 1
segmento verde: 0.5 1 0.5625 0.75
segmento verde: 0.5625 0.75 0.625 0.5
segmento verde: 0.625 0.5 0.6875 0.25
segmento verde: 0.6875 0.25 0.75 0.5
segmento verde: 0.75 0.5 0.8125 0.25
segmento verde: 0.8125 0.25 0.875 0.5
segmento verde: 0.875 0.5 0.9375 0.75
segmento verde: 0.9375 0.75 1 0.5
passo: 64 passos de altura 1/8, com o mesmo espalhamento total.
segmento verde: 0 0 0.01562 0.125
segmento verde: 0.01562 0.125 0.03125 0.25
segmento verde: 0.03125 0.25 0.04688 0.125
segmento verde: 0.04688 0.125 0.0625 0
segmento verde: 0.0625 0 0.07812 0.125
segmento verde: 0.07812 0.125 0.09375 0
segmento verde: 0.09375 0 0.10938 -0.125
segmento verde: 0.10938 -0.125 0.125 0
segmento verde: 0.125 0 0.14062 0.125
segmento verde: 0.14062 0.125 0.15625 0
segmento verde: 0.15625 0 0.17188 -0.125
segmento verde: 0.17188 -0.125 0.1875 0
segmento verde: 0.1875 0 0.20312 -0.125
segmento verde: 0.20312 -0.125 0.21875 -0.25
segmento verde: 0.21875 -0.25 0.23438 -0.125
segmento verde: 0.23438 -0.125 0.25 -0.25
segmento verde: 0.25 -0.25 0.26562 -0.375
segmento verde: 0.26562 -0.375 0.28125 -0.5
segmento verde: 0.28125 -0.5 0.29688 -0.375
segmento verde: 0.29688 -0.375 0.3125 -0.25
segmento verde: 0.3125 -0.25 0.32812 -0.375
segmento verde: 0.32812 -0.375 0.34375 -0.5
segmento verde: 0.34375 -0.5 0.35938 -0.375
segmento verde: 0.35938 -0.375 0.375 -0.25
segmento verde: 0.375 -0.25 0.39062 -0.125
segmento verde: 0.39062 -0.125 0.40625 -0.25
segmento verde: 0.40625 -0.25 0.42188 -0.375
segmento verde: 0.42188 -0.375 0.4375 -0.25
segmento verde: 0.4375 -0.25 0.45312 -0.125
segmento verde: 0.45312 -0.125 0.46875 -0.25
segmento verde: 0.46875 -0.25 0.48438 -0.125
segmento verde: 0.48438 -0.125 0.5 0
segmento verde: 0.5 0 0.51562 -0.125
segmento verde: 0.51562 -0.125 0.53125 0
segmento verde: 0.53125 0 0.54688 0.125
segmento verde: 0.54688 0.125 0.5625 0
segmento verde: 0.5625 0 0.57812 0.125
segmento verde: 0.57812 0.125 0.59375 0
segmento verde: 0.59375 0 0.60938 0.125
segmento verde: 0.60938 0.125 0.625 0.25
segmento verde: 0.625 0.25 0.64062 0.125
segmento verde: 0.64062 0.125 0.65625 0
segmento verde: 0.65625 0 0.67188 0.125
segmento verde: 0.67188 0.125 0.6875 0
segmento verde: 0.6875 0 0.70312 0.125
segmento verde: 0.70312 0.125 0.71875 0.25
segmento verde: 0.71875 0.25 0.73438 0.375
segmento verde: 0.73438 0.375 0.75 0.25
segmento verde: 0.75 0.25 0.76562 0.375
segmento verde: 0.76562 0.375 0.78125 0.25
segmento verde: 0.78125 0.25 0.79688 0.375
segmento verde: 0.79688 0.375 0.8125 0.5
segmento verde: 0.8125 0.5 0.82812 0.625
segmento verde: 0.82812 0.625 0.84375 0.5
segmento verde: 0.84375 0.5 0.85938 0.625
segmento verde: 0.85938 0.625 0.875 0.75
segmento verde: 0.875 0.75 0.89062 0.875
segmento verde: 0.89062 0.875 0.90625 0.75
segmento verde: 0.90625 0.75 0.92188 0.875
segmento verde: 0.92188 0.875 0.9375 0.75
segmento verde: 0.9375 0.75 0.95312 0.875
segmento verde: 0.95312 0.875 0.96875 0.75
segmento verde: 0.96875 0.75 0.98438 0.625
segmento verde: 0.98438 0.625 1 0.5
passo: O espalhamento cresce com a raiz do tempo: ±2√t.
curva neutro: 2*raiz(x) 0 0.71
curva neutro: 0-2*raiz(x) 0 0.71
segmento verde: 0 0 0.01562 0.125
segmento verde: 0.01562 0.125 0.03125 0.25
segmento verde: 0.03125 0.25 0.04688 0.125
segmento verde: 0.04688 0.125 0.0625 0
segmento verde: 0.0625 0 0.07812 0.125
segmento verde: 0.07812 0.125 0.09375 0
segmento verde: 0.09375 0 0.10938 -0.125
segmento verde: 0.10938 -0.125 0.125 0
segmento verde: 0.125 0 0.14062 0.125
segmento verde: 0.14062 0.125 0.15625 0
segmento verde: 0.15625 0 0.17188 -0.125
segmento verde: 0.17188 -0.125 0.1875 0
segmento verde: 0.1875 0 0.20312 -0.125
segmento verde: 0.20312 -0.125 0.21875 -0.25
segmento verde: 0.21875 -0.25 0.23438 -0.125
segmento verde: 0.23438 -0.125 0.25 -0.25
segmento verde: 0.25 -0.25 0.26562 -0.375
segmento verde: 0.26562 -0.375 0.28125 -0.5
segmento verde: 0.28125 -0.5 0.29688 -0.375
segmento verde: 0.29688 -0.375 0.3125 -0.25
segmento verde: 0.3125 -0.25 0.32812 -0.375
segmento verde: 0.32812 -0.375 0.34375 -0.5
segmento verde: 0.34375 -0.5 0.35938 -0.375
segmento verde: 0.35938 -0.375 0.375 -0.25
segmento verde: 0.375 -0.25 0.39062 -0.125
segmento verde: 0.39062 -0.125 0.40625 -0.25
segmento verde: 0.40625 -0.25 0.42188 -0.375
segmento verde: 0.42188 -0.375 0.4375 -0.25
segmento verde: 0.4375 -0.25 0.45312 -0.125
segmento verde: 0.45312 -0.125 0.46875 -0.25
segmento verde: 0.46875 -0.25 0.48438 -0.125
segmento verde: 0.48438 -0.125 0.5 0
segmento verde: 0.5 0 0.51562 -0.125
segmento verde: 0.51562 -0.125 0.53125 0
segmento verde: 0.53125 0 0.54688 0.125
segmento verde: 0.54688 0.125 0.5625 0
segmento verde: 0.5625 0 0.57812 0.125
segmento verde: 0.57812 0.125 0.59375 0
segmento verde: 0.59375 0 0.60938 0.125
segmento verde: 0.60938 0.125 0.625 0.25
segmento verde: 0.625 0.25 0.64062 0.125
segmento verde: 0.64062 0.125 0.65625 0
segmento verde: 0.65625 0 0.67188 0.125
segmento verde: 0.67188 0.125 0.6875 0
segmento verde: 0.6875 0 0.70312 0.125
segmento verde: 0.70312 0.125 0.71875 0.25
segmento verde: 0.71875 0.25 0.73438 0.375
segmento verde: 0.73438 0.375 0.75 0.25
segmento verde: 0.75 0.25 0.76562 0.375
segmento verde: 0.76562 0.375 0.78125 0.25
segmento verde: 0.78125 0.25 0.79688 0.375
segmento verde: 0.79688 0.375 0.8125 0.5
segmento verde: 0.8125 0.5 0.82812 0.625
segmento verde: 0.82812 0.625 0.84375 0.5
segmento verde: 0.84375 0.5 0.85938 0.625
segmento verde: 0.85938 0.625 0.875 0.75
segmento verde: 0.875 0.75 0.89062 0.875
segmento verde: 0.89062 0.875 0.90625 0.75
segmento verde: 0.90625 0.75 0.92188 0.875
segmento verde: 0.92188 0.875 0.9375 0.75
segmento verde: 0.9375 0.75 0.95312 0.875
segmento verde: 0.95312 0.875 0.96875 0.75
segmento verde: 0.96875 0.75 0.98438 0.625
segmento verde: 0.98438 0.625 1 0.5
```

## Como nasce do passeio

Faça $n$ passos em um tempo $t$, cada um de tamanho $\sqrt{\frac{t}{n}}$.

```conta
O tamanho certo do passo
\text{passo} = \pm\sqrt{\tfrac{t}{n}} | para um lado ou para o outro, com chance $\frac{1}{2}$
\text{Var}(\text{um passo}) = \left(\sqrt{\tfrac{t}{n}}\right)^2 = \frac{t}{n} | a média é zero: sobra o quadrado do passo
\text{Var}(\text{posição}) = n \cdot \frac{t}{n} = t | $n$ passos independentes; o $n$ cancela
\text{passo} = \pm\tfrac{t}{n}: \quad n \cdot \tfrac{t^2}{n^2} = \tfrac{t^2}{n} \to 0 | se o passo encolhesse mais depressa, tudo pararia
```

Aumente $n$ sem parar: pelo [teorema central do limite](/conceitos/teorema-central-do-limite), a posição vira normal com variância $t$.

O tamanho do passo tem de encolher com a **raiz**. Se encolhesse mais depressa, tudo pararia. Mais devagar, explodiria.

## Passo a passo

**Uma partícula se move com $\sigma = 3$ micrômetros por raiz de segundo.**

### 1. Desvio depois de 1 s

$3$ µm

### 2. Depois de 100 s

$3\sqrt{100} = 30$ µm

### 3. Chance de estar a mais de 60 µm

2 desvios: cerca de 5%

```conta
As contas da partícula
\text{Var} = \sigma^2 \cdot t = 9 \cdot 100 = 900 | a variância cresce com o tempo
\sqrt{900} = 30 | o desvio depois de 100 s
z = \frac{60}{30} = 2 | 60 µm são 2 desvios
2 \cdot (1 - 0,977) \approx 0,046 | os dois lados da curva: perto de 5%
```

Em 100 vezes mais tempo, foi só 10 vezes mais longe. É por isso que o cheiro do café demora a atravessar a sala, e que as células precisam ser **pequenas**: dentro delas, a comida chega por difusão.

## Um gráfico impossível de desenhar

A inclinação média em um intervalinho $h$ é

$$
\frac{B(t+h) - B(t)}{h} \approx \frac{\pm\sqrt{h}}{h} = \frac{\pm 1}{\sqrt{h}}
$$

Quando $h \to 0$, isso explode. O movimento é contínuo em todo lugar e [não tem derivada](/conceitos/quando-a-derivada-nao-existe) em **nenhum**. Aproxime o quanto quiser: o tremor continua lá, igualzinho. É um [fractal](/conceitos/fractais).

## A curva que se espalha

A densidade da posição obedece à **equação do calor**, uma [equação diferencial parcial](/conceitos/equacoes-diferenciais-parciais):

$$
\frac{\partial p}{\partial t} = \frac{1}{2}\frac{\partial^2 p}{\partial x^2}
$$

```conta
Conferir com a normal de variância $t$
p = \frac{1}{\sqrt{2\pi t}}\,e^{-x^2/(2t)} | a densidade da posição no instante $t$
\frac{\partial p}{\partial t} = p\left(-\frac{1}{2t} + \frac{x^2}{2t^2}\right) | derive em $t$: a raiz e o expoente dependem dele
\frac{\partial p}{\partial x} = -\frac{x}{t}\,p | derive em $x$: a derivada do expoente é $-\frac{x}{t}$
\frac{\partial^2 p}{\partial x^2} = p\left(-\frac{1}{t} + \frac{x^2}{t^2}\right) | derive de novo, com a regra do produto
\frac{1}{2}\frac{\partial^2 p}{\partial x^2} = \frac{\partial p}{\partial t} | metade da quarta linha é a segunda
```

Uma multidão de partículas ao acaso se comporta, junta, com a regularidade do calor em uma barra de ferro.

## Preços

O modelo clássico de uma ação é o browniano **geométrico**: o tremor é no **logaritmo** do preço.

$$
S(t) = S_0\,e^{(\mu - \sigma^2/2)t + \sigma B(t)}
$$

Assim o preço nunca fica negativo e tem distribuição [log-normal](/conceitos/distribuicao-log-normal). A fórmula de Black-Scholes, de 1973, parte daqui.

> [!atencao] O modelo subestima as crises
>
> Pela normal, uma queda de 20% em um dia (como em 19 de outubro de 1987) não aconteceria nem em bilhões de anos. Aconteceu. Preços reais têm caudas pesadas e períodos de calmaria e de susto.

## Treine

**1.** Variância de $B(9) - B(4)$?

> [!resposta] Ver a resposta
>
> A variância é a duração do intervalo:
>
> $$
> 9 - 4 = 5
> $$

**2.** Chance de $B(4) > 2$?

> [!resposta] Ver a resposta
>
> Variância 4, desvio $\sqrt{4} = 2$.
>
> $$
> z = \frac{2 - 0}{2} = 1
> $$
>
> $1 - \Phi(1) = 1 - 0{,}841$ = **15,9%**.

**3.** Em quanto tempo o desvio triplica?

> [!resposta] Ver a resposta
>
> Queremos $\sqrt{kt} = 3\sqrt{t}$.
>
> $$
> \sqrt{k} = 3 \quad\Rightarrow\quad k = 9
> $$
>
> **Em 9 vezes o tempo.**
