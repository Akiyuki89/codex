> [!definicao]
>
> O **valor médio** de $f$ em $[a, b]$ é a integral dividida pelo comprimento. O **teorema** diz que uma função contínua **atinge** esse valor em algum $c$ do intervalo:

$$
\verde{f(c)} = \frac{1}{b - a}\int_a^b f(x)\, dx
$$

> [!analogia] Nivelar a areia
>
> Uma caixa de vidro estreita tem areia com um morro de um lado e um vale do outro. Chacoalhe até ficar **plana**. A quantidade de areia não mudou, só a forma. A altura em que ela parou é o valor médio. E, antes de chacoalhar, a superfície cruzava essa altura em algum lugar.

```figura
titulo: A mesma área, agora plana
plano: -0.4 5.4 -0.5 5
altura: 270
passo: A área embaixo da curva, de 0 a 5.
curva verde: 2.2+1.6*sen(1.3*x) 0 5
area verde: 2.2+1.6*sen(1.3*x) 0 5
passo: Nivele: um retângulo com a mesma área.
curva verde: 2.2+1.6*sen(1.3*x) 0 5
retangulo lilas: 0 0 5 2.206
texto lilas: 4.3 1 | média
passo: Onde a curva cruza essa altura estão os pontos c.
curva verde: 2.2+1.6*sen(1.3*x) 0 5
segmento lilas: 0 2.206 5 2.206
ponto ambar: 2.414 2.206 | c @ 2.75 2.7
```

## De onde vem

A média comum soma os valores e divide pela quantidade. Com infinitos valores, a **integral** faz o papel da soma, e o **comprimento**, o da quantidade.

```conta
Da média comum até a integral
\text{média} \approx \frac{f(x_1) + f(x_2) + \ldots + f(x_n)}{n} | meça $n$ vezes, em pontos espalhados, e tire a média
\Delta x = \frac{b - a}{n} \Rightarrow \frac{1}{n} = \frac{\Delta x}{b - a} | a distância entre duas medidas; isole o $\frac{1}{n}$
\text{média} \approx \frac{1}{b - a}\big(f(x_1)\Delta x + \ldots + f(x_n)\Delta x\big) | troque o $\frac{1}{n}$: apareceu uma soma de Riemann
\text{média} = \frac{1}{b - a}\int_a^b f(x)\, dx | meça cada vez mais pontos: a soma vira a integral
```

## Usar

**A temperatura de uma tarde foi $T(t) = 20 + 6t - t^2$ graus, de $t = 0$ a $t = 6$ horas. Qual foi a média?**

```conta
A média da tarde
\int_0^6 (20 + 6t - t^2)\, dt = \left[20t + 3t^2 - \frac{t^3}{3}\right]_0^6 | antiderive termo a termo: $6 \cdot \frac{t^2}{2} = 3t^2$
20 \cdot 6 = 120 \qquad 3 \cdot 36 = 108 \qquad \frac{216}{3} = 72 | cada parcela em $t = 6$; em $t = 0$, tudo é zero
120 + 108 - 72 = 156 | a soma de todas as temperaturas, em grau-horas
\frac{156}{6 - 0} = 26\ \text{°C} | divida pelo tamanho do intervalo, 6 horas
```

Nas pontas fazia 20 °C, e no pico, 29. A média das pontas seria 20. Longe da verdade.

Dá para conferir medindo de hora em hora: 20, 25, 28, 29, 28, 25 e 20. A média dessas sete medidas é $\frac{175}{7} = 25$. Com medidas mais próximas, ela chega a 26.

```conta
Em que hora fez exatamente 26?
20 + 6t - t^2 = 26 | iguale a temperatura à média
t^2 - 6t + 6 = 0 | passe tudo para um lado
\Delta = (-6)^2 - 4 \cdot 1 \cdot 6 = 36 - 24 = 12 | o delta de Bhaskara
t = \frac{6 \pm \sqrt{12}}{2} = 3 \pm \sqrt{3} | $\sqrt{12} = 2\sqrt{3}$; divida cada parcela por 2
t \approx 1,27 \quad \text{e} \quad t \approx 4,73 | duas vezes; o teorema prometia ao menos uma
```

## Por que é verdade

A média está entre o menor valor $m$ e o maior $M$. Uma função contínua passa por **tudo** o que há entre eles, pelo [valor intermediário](/conceitos/teorema-do-valor-intermediario). Logo, passa pela média.

```conta
A média fica entre o menor e o maior
m \le f(x) \le M | $m$ é a menor altura do intervalo, e $M$, a maior
m(b - a) \le \int_a^b f(x)\, dx \le M(b - a) | a área cabe entre dois retângulos
m \le \frac{1}{b - a}\int_a^b f(x)\, dx \le M | divida por $b - a$, que é positivo
```

Na tarde do exemplo: a menor temperatura foi 20, a maior foi 29, e a média, 26, está no meio das duas.

> [!nao] Média das pontas
>
> $\frac{f(a) + f(b)}{2}$ só funciona em **retas**. Uma função pode começar e terminar em zero e passar o caminho todo lá em cima.

> [!atencao] Precisa ser contínua
>
> Um degrau que vale 0 na primeira metade e 10 na segunda tem média 5 e **nunca** vale 5.

## O outro teorema do valor médio

Os dois são o mesmo, em línguas diferentes. Se $F$ é a antiderivada de $f$:

$$
f(c) = \frac{F(b) - F(a)}{b - a}
$$

```conta
Um teorema dentro do outro
f(c) = \frac{1}{b - a}\int_a^b f(x)\, dx | o teorema deste artigo
f(c) = \frac{1}{b - a}\big(F(b) - F(a)\big) | a integral é a antiderivada nas pontas
F'(c) = \frac{F(b) - F(a)}{b - a} | $f$ é a derivada de $F$: este é o outro teorema
```

À esquerda, $F'(c)$. É o [teorema do valor médio](/conceitos/teorema-do-valor-medio) para $F$. Em português: a média da velocidade é a distância dividida pelo tempo.

## Indo mais fundo: 127 ou 180 volts?

A tensão da tomada é uma onda: $V(t) = 180\operatorname{sen}(\omega t)$, em volts. A média em uma volta completa é **zero**: metade positiva, metade negativa. Mas a lâmpada acende. Zero não é um bom resumo.

O que aquece a lâmpada depende do **quadrado** da tensão. Então tire a média do quadrado e, no fim, a raiz:

$$
V_{\text{eficaz}} = \sqrt{\frac{1}{T}\int_0^T V(t)^2\, dt}
$$

Chame de $\theta$ o ângulo $\omega t$. Uma volta completa vai de 0 a $2\pi$.

```conta
A média de $\operatorname{sen}^2$ em uma volta
\sen^2\theta = \frac{1 - \cos 2\theta}{2} | troque o quadrado por um cosseno sem quadrado
\int_0^{2\pi} \frac{1 - \cos 2\theta}{2}\, d\theta = \left[\frac{\theta}{2} - \frac{\sen 2\theta}{4}\right]_0^{2\pi} | antiderive cada parcela
= \pi - 0 = \pi | os senos valem zero nas duas pontas
\frac{\pi}{2\pi} = \frac{1}{2} | divida pelo comprimento da volta
```

```conta
A tensão eficaz
\text{média de } V^2 = 180^2 \cdot \frac{1}{2} | $180^2$ é constante e sai da integral
= \frac{32.400}{2} = 16.200 | a média dos quadrados
V_{\text{eficaz}} = \sqrt{16.200} = \frac{180}{\sqrt{2}} \approx 127 | a raiz desfaz o quadrado
```

Quando a etiqueta diz **127 V**, é essa média especial. O pico, na verdade, passa de **180**. Ela se chama média quadrática, ou RMS, e aparece em som, em eletricidade e no desvio-padrão da estatística, sempre que positivos e negativos não podem se cancelar.

## Treine

**1.** Valor médio de $f(x) = x^2$ em $[0, 3]$.

> [!resposta] Ver a resposta
>
> $$
> \int_0^3 x^2\, dx = \left[\frac{x^3}{3}\right]_0^3 = \frac{27}{3} = 9
> $$
>
> Divida pelo comprimento do intervalo: $\frac{9}{3 - 0}$ = **3**.

**2.** Em que $c$ ele é atingido?

> [!resposta] Ver a resposta
>
> Procure onde a altura é igual à média: $f(c) = 3$.
>
> $$
> c^2 = 3 \quad\Rightarrow\quad c = \sqrt{3} \approx 1,73
> $$
>
> A raiz negativa fica fora do intervalo $[0, 3]$.

**3.** Valor médio de $\operatorname{sen} x$ em $[0, \pi]$.

> [!resposta] Ver a resposta
>
> $$
> \int_0^{\pi} \operatorname{sen} x\, dx = \big[-\cos x\big]_0^{\pi} = 1 + 1 = 2
> $$
>
> O intervalo tem comprimento $\pi$: a média é $\frac{2}{\pi} \approx$ **0,64**.
