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

## De onde vem

```conta
Da fatia ao sólido
\text{disco} = \pi r^2 \cdot \Delta x | uma fatia é um cilindro baixinho: área do círculo vezes a espessura
r = f(x) | o raio é a altura da curva naquele ponto
V \approx \pi[f(x_1)]^2\Delta x + \pi[f(x_2)]^2\Delta x + \ldots | empilhe todas as fatias
V = \pi\int_a^b [f(x)]^2\, dx | fatias infinitamente finas: a soma vira integral, e o $\pi$ sai
```

## Discos

**Gire $y = \sqrt{x}$, de 0 a 4, em torno do eixo $x$.**

```conta
A conta inteira
r = \sqrt{x} | o raio do disco em $x$ é a altura da curva
\pi r^2 = \pi(\sqrt{x})^2 = \pi x | a área da fatia: o quadrado desfaz a raiz
V = \pi\int_0^4 x\, dx = \pi\left[\frac{x^2}{2}\right]_0^4 | some todas as fatias, de 0 a 4
= \pi\left(\frac{16}{2} - 0\right) = 8\pi \approx 25,1 | ponha as pontas
```

Confira com 4 rodelas grossas, de espessura 1, medidas no meio. Os raios ao quadrado são $0,5$; $1,5$; $2,5$; $3,5$, e somam 8. O volume dá $\pi \cdot 8$: o mesmo.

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

**Gire a região entre $y = x$ e $y = x^2$, de 0 a 1, em torno do eixo $x$.** Em $x = 0,5$, a reta está em $0,5$, e a parábola, em $0,25$. Fora está a reta, e dentro, a parábola.

```conta
Disco de fora menos disco de dentro
R = x \qquad r = x^2 | as distâncias de cada curva até o eixo
R^2 - r^2 = x^2 - (x^2)^2 = x^2 - x^4 | eleve **cada um** ao quadrado, depois subtraia
V = \pi\int_0^1 (x^2 - x^4)\, dx = \pi\left[\frac{x^3}{3} - \frac{x^5}{5}\right]_0^1 | some os anéis
= \pi\left(\frac{1}{3} - \frac{1}{5}\right) | em 1, as potências valem 1; em 0, somem
= \pi \cdot \frac{5 - 3}{15} = \frac{2\pi}{15} \approx 0,42 | mesmo denominador
```

> [!nao] Quadrado da diferença
>
> $R^2 - r^2$ **não é** $(R - r)^2$. Com $R = 3$ e $r = 2$: um dá $9 - 4 = 5$, o outro dá $1^2 = 1$.

## Outros eixos

| Gira em torno de | Raio | Variável |
| --- | --- | --- |
| eixo $x$ | $f(x)$ | $dx$ |
| reta $y = k$ | $\lvert f(x) - k \rvert$ | $dx$ |
| eixo $y$ | $g(y)$ | $dy$ |

O raio é sempre a **distância** da curva até o eixo de giro. As fatias são sempre **perpendiculares** a ele.

```conta
$y = x^2$, de $y = 0$ a 4, em torno do eixo $y$
x = \sqrt{y} | a fatia é deitada: o raio é a distância até o eixo $y$, ou seja, $x$
\pi r^2 = \pi(\sqrt{y})^2 = \pi y | a área da fatia na altura $y$
\pi\int_0^4 y\, dy = \pi \cdot \frac{16}{2} = 8\pi | some de baixo para cima
```

```conta
$y = x^2$, de 0 a 1, em torno da reta $y = -1$
R = x^2 - (-1) = x^2 + 1 | da curva até o eixo de giro
r = 0 - (-1) = 1 | do eixo $x$ até o eixo de giro: sobra um buraco
R^2 - r^2 = (x^4 + 2x^2 + 1) - 1 = x^4 + 2x^2 | abra o quadrado da soma; os uns cancelam
\pi\int_0^1 (x^4 + 2x^2)\, dx = \pi\left(\frac{1}{5} + \frac{2}{3}\right) | antiderive e ponha as pontas
= \pi \cdot \frac{3 + 10}{15} = \frac{13\pi}{15} | mesmo denominador
```

## A fórmula da esfera

Gire o meio círculo $y = \sqrt{r^2 - x^2}$:

```conta
O volume da esfera
[f(x)]^2 = \left(\sqrt{r^2 - x^2}\right)^2 = r^2 - x^2 | o raio da fatia ao quadrado: a raiz some
V = \pi\int_{-r}^{r} (r^2 - x^2)\, dx = \pi\left[r^2x - \frac{x^3}{3}\right]_{-r}^{r} | $r$ é um número fixo; a variável é $x$
\text{em } r: \; r^3 - \frac{r^3}{3} = \frac{2r^3}{3} | ponta da direita
\text{em } -r: \; -r^3 + \frac{r^3}{3} = -\frac{2r^3}{3} | ponta da esquerda
V = \pi\left(\frac{2r^3}{3} + \frac{2r^3}{3}\right) = \frac{4}{3}\pi r^3 | subtrair um negativo é somar
```

Com $r = 3$ cm: $\frac{4}{3}\pi \cdot 27 = 36\pi \approx 113$ cm³.

```conta
O volume do cone
f(x) = \frac{r}{h}x | uma reta que sai da ponta e chega ao raio $r$ na altura $h$
V = \pi\int_0^h \frac{r^2}{h^2}x^2\, dx = \frac{\pi r^2}{h^2} \cdot \left[\frac{x^3}{3}\right]_0^h | $\frac{r^2}{h^2}$ é constante e sai
= \frac{\pi r^2}{h^2} \cdot \frac{h^3}{3} = \frac{1}{3}\pi r^2 h | $h^3$ dividido por $h^2$ é $h$
```

O **um terço** misterioso do cone é o $\frac{x^3}{3}$ da integral de $x^2$.

## Fatias que não são discos

A ideia é maior que o giro. Se você souber a **área** da fatia em cada $x$, tem o volume:

$$
V = \int_a^b A(x)\, dx
$$

Uma pirâmide de base quadrada de lado 6 e altura 9, medida a partir da ponta:

```conta
Somar quadrados que crescem
\frac{\text{lado}}{x} = \frac{6}{9} \Rightarrow \text{lado} = \frac{2x}{3} | semelhança: na distância 9, o lado é 6
A(x) = \left(\frac{2x}{3}\right)^2 = \frac{4x^2}{9} | a fatia é um quadrado
V = \int_0^9 \frac{4x^2}{9}\, dx = \frac{4}{9} \cdot \frac{9^3}{3} | antiderive; em zero não há nada
= \frac{4}{9} \cdot 243 = 108 | $729 \div 3 = 243$
```

Confere com a fórmula da escola: $\frac{1}{3} \cdot 36 \cdot 9 = 108$.

## Indo mais fundo: a pilha de moedas

Empilhe 20 moedas, bem alinhadas. Agora empurre a pilha para que ela fique **torta**. O volume mudou? Não: são as mesmas moedas. Esse é o **princípio de Cavalieri**, de 1635: se, em cada altura, as fatias de dois sólidos têm a mesma área, os volumes são iguais.

Na China, no século V, **Zu Gengzhi** usou a mesma ideia para achar o volume da esfera. A fatia da meia esfera, na altura $h$, tem área $\pi(r^2 - h^2)$. A de um cilindro com um cone furado nele, também: $\pi r^2 - \pi h^2$. Fatias iguais, volumes iguais.

```conta
A conta de Zu Gengzhi
\pi r^2 \cdot r - \frac{1}{3}\pi r^2 \cdot r = \frac{2}{3}\pi r^3 | cilindro menos cone, os dois com altura $r$
2 \cdot \frac{2}{3}\pi r^3 = \frac{4}{3}\pi r^3 | é o volume da meia esfera: dobre
```

A esfera foi resolvida com um cilindro e um cone, mais de mil anos antes do Cálculo.

## Treine

**1.** Gire $y = 3$, de 0 a 5, em torno do eixo $x$. Que sólido é, e qual o volume?

> [!resposta] Ver a resposta
>
> O raio é sempre 3: um **cilindro** deitado, de raio 3 e comprimento 5.
>
> $$
> \pi\int_0^5 3^2\, dx = \pi \cdot 9 \cdot 5 = 45\pi
> $$

**2.** Gire $y = x^2$, de 0 a 2, em torno do eixo $x$.

> [!resposta] Ver a resposta
>
> O raio é $x^2$, e o quadrado dele é $(x^2)^2 = x^4$.
>
> $$
> \pi\int_0^2 x^4\, dx = \pi\left[\frac{x^5}{5}\right]_0^2 = \frac{32\pi}{5}
> $$

**3.** Gire a região entre $y = 4$ e $y = x^2$, com $0 \le x \le 2$, em torno do eixo $x$.

> [!resposta] Ver a resposta
>
> Fora está a reta: $R = 4$. Dentro está a parábola: $r = x^2$.
>
> $$
> \pi\int_0^2 (4^2 - x^4)\, dx = \pi\left[16x - \frac{x^5}{5}\right]_0^2 = \pi\left(32 - \frac{32}{5}\right)
> $$
>
> $32 = \frac{160}{5}$, então o volume é **$\frac{128\pi}{5}$**, perto de 80,4.
