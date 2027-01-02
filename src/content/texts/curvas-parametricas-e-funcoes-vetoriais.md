> [!definicao]
>
> Uma **curva paramétrica** dá a posição em cada instante $t$. Junta-se tudo em um **vetor**:

$$
\vec{r}(t) = \big(x(t),\; y(t),\; z(t)\big)
$$

> [!analogia] O rastro do drone
>
> O gráfico comum mostra o **desenho** da trajetória, como o rastro de fumaça. A paramétrica é o **registro do voo**: às 14h02, estava aqui. Às 14h03, ali. Ela diz por onde passou, **quando**, para que lado e com que rapidez. E o drone pode voltar ao mesmo ponto, coisa que uma função $y = f(x)$ não permite.

```figura
titulo: A hélice: gira e sobe ao mesmo tempo
plano: -3 3 -1.8 4.4
altura: igual
eixos: nenhum
controle: t 0 12.5 4 0.25
leitura: t = {t}: ({1.6*cos(t)}; {1.6*sen(t)}; {0.28*t})
eixos3 neutro: 2.6 2.6 4.2 | x y z
curva3 lilas: 1.6*cos(t) 1.6*sen(t) 0.28*t 0 12.6
ponto3 verde: 1.6*cos(t) 1.6*sen(t) 0.28*t
seta3 ambar: 1.6*cos(t) 1.6*sen(t) 0.28*t 1.6*cos(t)-1.28*sen(t) 1.6*sen(t)+1.28*cos(t) 0.28*t+0.224
```

A seta âmbar é a velocidade: sempre encostada na curva, apontando para onde se vai.

## As parametrizações mais usadas

| Curva | $\vec{r}(t)$ |
| --- | --- |
| círculo de raio $r$ | $(r\cos t,\; r\operatorname{sen} t)$ |
| elipse | $(a\cos t,\; b\operatorname{sen} t)$ |
| gráfico $y = f(x)$ | $(t,\; f(t))$ |
| hélice | $(r\cos t,\; r\operatorname{sen} t,\; ct)$ |
| segmento de $A$ a $B$ | $A + t(B - A)$, $0 \le t \le 1$ |

```conta
O segmento de $A = (1, 2)$ a $B = (4, 0)$
B - A = (4 - 1,\; 0 - 2) = (3, -2) | o passo inteiro de $A$ até $B$, coordenada por coordenada
\vec{r}(t) = A + t(B - A) = (1, 2) + t(3, -2) | saia de $A$ e ande uma fração $t$ desse passo
\vec{r}(t) = (1 + 3t,\; 2 - 2t) | multiplique o passo por $t$ e some
\vec{r}(0) = (1, 2) = A \qquad \vec{r}(1) = (4, 0) = B | as pontas conferem
\vec{r}\left(\tfrac{1}{2}\right) = (2,5;\ 1) | metade do tempo, metade do caminho: o ponto médio
```

```conta
Por que $(r\cos t,\; r\operatorname{sen} t)$ é um círculo
x^2 + y^2 = (r\cos t)^2 + (r\operatorname{sen} t)^2 | calcule a distância até o centro, ao quadrado
= r^2(\cos^2 t + \operatorname{sen}^2 t) | ponha $r^2$ em evidência
= r^2 \cdot 1 = r^2 | $\cos^2 t + \operatorname{sen}^2 t = 1$: a distância é sempre $r$
```

## Limite, derivada e integral

Tudo é feito **em cada coordenada**, separado:

$$
\vec{r}\,'(t) = \big(x'(t),\; y'(t),\; z'(t)\big)
$$

```conta
Por que se pode derivar cada coordenada
\vec{r}(t + h) - \vec{r}(t) = \big(x(t + h) - x(t),\; \dots\big) | subtração de vetores é feita casa por casa
\frac{\vec{r}(t + h) - \vec{r}(t)}{h} = \left(\frac{x(t + h) - x(t)}{h},\; \dots\right) | dividir por $h$ também
h \to 0 \Rightarrow \vec{r}\,'(t) = (x'(t),\; \dots) | em cada casa aparece a derivada comum
```

| Conta | Significado |
| --- | --- |
| $\vec{r}\,'(t)$ | velocidade: direção e rapidez |
| $\lVert \vec{r}\,'(t) \rVert$ | rapidez: o velocímetro |
| $\vec{r}\,''(t)$ | aceleração |

## Usar

**$\vec{r}(t) = (t^2,\; 2t)$. Reta tangente e rapidez em $t = 1$.**

### 1. Ponto

$\vec{r}(1) = (1, 2)$

### 2. Velocidade

$(2t, 2)$ em $t = 1$: $(2, 2)$

### 3. Rapidez

$\sqrt{4 + 4} = 2\sqrt{2}$

### 4. Tangente

$(1 + 2s,\; 2 + 2s)$

```conta
De onde saiu cada passo
\vec{r}(1) = (1^2,\; 2 \cdot 1) = (1, 2) | troque $t$ por 1
\vec{r}\,'(t) = (2t,\; 2) | a derivada de $t^2$ é $2t$; a de $2t$ é 2
\vec{r}\,'(1) = (2 \cdot 1,\; 2) = (2, 2) | a velocidade naquele instante
\lVert (2, 2) \rVert = \sqrt{2^2 + 2^2} = \sqrt{8} | o tamanho do vetor, por Pitágoras
\sqrt{8} = \sqrt{4 \cdot 2} = 2\sqrt{2} \approx 2,83 | tire o 4 da raiz
(1, 2) + s(2, 2) = (1 + 2s,\; 2 + 2s) | a reta: saia do ponto na direção da velocidade
```

A inclinação no plano também sai daí: $\frac{dy}{dx} = \frac{y'(t)}{x'(t)} = \frac{2}{2} = 1$. Prova real: de $y = 2t$ vem $t = \frac{y}{2}$, e então $x = \frac{y^2}{4}$, ou $y = 2\sqrt{x}$. A derivada é $\frac{1}{\sqrt{x}}$, que em $x = 1$ vale 1.

## Comprimento: rapidez vezes tempo

$$
L = \int_{t_0}^{t_1} \lVert \vec{r}\,'(t) \rVert\, dt
$$

```conta
Uma volta da hélice $(\cos t,\; \operatorname{sen} t,\; t)$
\vec{r}\,'(t) = (-\operatorname{sen} t,\; \cos t,\; 1) | derive cada coordenada
\lVert \vec{r}\,' \rVert = \sqrt{\operatorname{sen}^2 t + \cos^2 t + 1^2} | Pitágoras; o sinal de menos some no quadrado
= \sqrt{1 + 1} = \sqrt{2} | seno² mais cosseno² dá 1: a rapidez é constante
L = \int_0^{2\pi} \sqrt{2}\, dt = \sqrt{2} \cdot \big[t\big]_0^{2\pi} | uma volta vai de 0 a $2\pi$; a constante sai
L = 2\pi\sqrt{2} \approx 8,89 | cima menos baixo: $2\pi - 0$
```

Confira sem integral. Desenrole o cilindro: a volta tem $2\pi$ de largura e $2\pi$ de altura, e vira a **diagonal** de um quadrado de lado $2\pi$. Pitágoras dá $\sqrt{(2\pi)^2 + (2\pi)^2} = 2\pi\sqrt{2}$.

## A mesma estrada, motoristas diferentes

$(\cos t, \operatorname{sen} t)$ e $(\cos 3t, \operatorname{sen} 3t)$ desenham o **mesmo** círculo. O segundo anda três vezes mais rápido. $(\cos t, -\operatorname{sen} t)$ anda ao contrário. O comprimento da curva não depende do motorista.

> [!nao] Confundir curva com movimento
>
> “Que curva é?” pergunta do desenho: elimine o $t$. “Como se move?” pergunta da função. $x = \cos t$, $y = \operatorname{sen} t$ dá $x^2 + y^2 = 1$, e o tempo se perde.

> [!atencao] Velocidade perpendicular à posição
>
> Se a distância à origem é constante, $\vec{r} \cdot \vec{r}\,' = 0$. No círculo, a velocidade é sempre perpendicular ao raio. Por isso a pedra sai **em linha reta** quando a corda arrebenta.

```conta
Por que são perpendiculares
\vec{r} \cdot \vec{r} = c^2 | distância constante $c$: o vetor vezes ele mesmo dá o tamanho ao quadrado
\vec{r}\,' \cdot \vec{r} + \vec{r} \cdot \vec{r}\,' = 0 | derive os dois lados: regra do produto, e constante dá zero
2\,\vec{r} \cdot \vec{r}\,' = 0 | as duas parcelas são iguais
\vec{r} \cdot \vec{r}\,' = 0 | divida por 2: produto escalar zero é ângulo de 90°
(\cos t)(-\operatorname{sen} t) + (\operatorname{sen} t)(\cos t) = 0 | no círculo de raio 1, direto na conta
```

## Indo mais fundo: a roda, o relógio e a rampa mais rápida

Prenda uma luz na borda de uma roda que anda. O rastro é a **cicloide**:

$$
\vec{r}(t) = \big(t - \operatorname{sen} t,\; 1 - \cos t\big)
$$

```figura
titulo: O rastro de um ponto da roda
plano: -0.6 13.2 -0.5 2.8
altura: igual
marcas: 0 0
controle: t 0 12.5 2.5 0.25
leitura: velocidade do ponto: {raiz(2-2*cos(t))}
parametrica lilas: t-sen(t) 1-cos(t) 0 4*pi
circulo neutro: t 1 1
segmento neutro: t 1 t-sen(t) 1-cos(t)
ponto ambar: t-sen(t) 1-cos(t)
```

```conta
A rapidez do ponto da roda
\vec{r}\,'(t) = (1 - \cos t,\; \operatorname{sen} t) | derive cada coordenada
\lVert \vec{r}\,' \rVert^2 = (1 - \cos t)^2 + \operatorname{sen}^2 t | Pitágoras, ainda ao quadrado
= 1 - 2\cos t + \cos^2 t + \operatorname{sen}^2 t | abra o quadrado da diferença
= 2 - 2\cos t | os dois últimos somam 1
t = 2\pi: \; 2 - 2 \cdot 1 = 0 | o ponto está no chão: parado
t = \pi: \; \sqrt{2 - 2 \cdot (-1)} = \sqrt{4} = 2 | no alto da roda: o dobro da velocidade do carro, que é 1
```

Quando o ponto toca o chão, a velocidade dele é **zero**, mesmo com o carro a 100 km/h. É por isso que o pneu não derrapa.

Vire a cicloide de cabeça para baixo e você tem a **rampa mais rápida** entre dois pontos. Não é a reta: é mais vantajoso cair logo e ganhar velocidade. Johann Bernoulli lançou o problema como desafio em 1696. Newton o resolveu em uma noite e mandou a resposta sem assinar. Bernoulli reconheceu: “pelas garras se conhece o leão”.

## Treine

**1.** Parametrize o segmento de $(0, 0, 0)$ a $(2, 4, 6)$.

> [!resposta] Ver a resposta
>
> O passo inteiro: $B - A = (2, 4, 6) - (0, 0, 0) = (2, 4, 6)$.
>
> $A + t(B - A) = (0, 0, 0) + t(2, 4, 6)$.
>
> **$(2t, 4t, 6t)$, com $0 \le t \le 1$**. Em $t = 1$ dá $(2, 4, 6)$, como deve.

**2.** $\vec{r}(t) = (3\cos t, 3\operatorname{sen} t)$. Qual é a rapidez?

> [!resposta] Ver a resposta
>
> Derive: $(-3\operatorname{sen} t,\; 3\cos t)$.
>
> $$
> \sqrt{9\operatorname{sen}^2 t + 9\cos^2 t} = \sqrt{9 \cdot 1} = 3
> $$
>
> A rapidez é **3**, constante.

**3.** Que curva é $x = t + 1$, $y = t^2$?

> [!resposta] Ver a resposta
>
> Isole o $t$ na primeira: $t = x - 1$.
>
> Ponha na segunda: $y = t^2 = (x - 1)^2$.
>
> É a **parábola $y = (x - 1)^2$**. Confira com $t = 2$: o ponto é $(3, 4)$, e $(3 - 1)^2 = 4$.
