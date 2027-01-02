> [!definicao]
>
> Se $C$ é uma curva **fechada**, percorrida com a região $D$ sempre **à esquerda**:

$$
\oint_C P\, dx + Q\, dy = \iint_D \left(\frac{\partial Q}{\partial x} - \frac{\partial P}{\partial y}\right) dA
$$

> [!analogia] Os pares de vizinhos na quadra
>
> Encha uma praça de crianças, cada uma girando os braços no mesmo sentido. Entre duas vizinhas, os braços passam em direções **opostas**: um sobe, o outro desce, e se cancelam. Só sobram os braços de quem está na **borda** da praça. Então o giro de todo mundo lá dentro aparece, somado, em quem dá a volta por fora.

```figura
titulo: Os giros de dentro se cancelam
plano: -0.5 2.5 -0.4 2.4
altura: igual
eixos: nenhum
passo: Cada quadradinho gira no mesmo sentido.
retangulo neutro: 0 0 1 1
retangulo neutro: 0 1 1 1
retangulo neutro: 1 0 1 1
retangulo neutro: 1 1 1 1
seta lilas: 0.2 0.1 0.8 0.1
seta lilas: 0.9 0.2 0.9 0.8
seta lilas: 0.8 0.9 0.2 0.9
seta lilas: 0.1 0.8 0.1 0.2
seta lilas: 0.2 1.1 0.8 1.1
seta lilas: 0.9 1.2 0.9 1.8
seta lilas: 0.8 1.9 0.2 1.9
seta lilas: 0.1 1.8 0.1 1.2
seta lilas: 1.2 0.1 1.8 0.1
seta lilas: 1.9 0.2 1.9 0.8
seta lilas: 1.8 0.9 1.2 0.9
seta lilas: 1.1 0.8 1.1 0.2
seta lilas: 1.2 1.1 1.8 1.1
seta lilas: 1.9 1.2 1.9 1.8
seta lilas: 1.8 1.9 1.2 1.9
seta lilas: 1.1 1.8 1.1 1.2
passo: Nas paredes comuns, um sobe e o outro desce: cancelam.
retangulo neutro: 0 0 1 1
retangulo neutro: 1 0 1 1
retangulo neutro: 0 1 1 1
retangulo neutro: 1 1 1 1
seta erro: 0.9 0.2 0.9 0.8
seta erro: 1.1 0.8 1.1 0.2
seta erro: 0.9 1.2 0.9 1.8
seta erro: 1.1 1.8 1.1 1.2
seta erro: 0.8 0.9 0.2 0.9
seta erro: 0.2 1.1 0.8 1.1
seta erro: 1.8 0.9 1.2 0.9
seta erro: 1.2 1.1 1.8 1.1
passo: Só sobra a volta por fora.
retangulo neutro: 0 0 2 2
seta verde: 0.1 0 1.9 0
seta verde: 2 0.1 2 1.9
seta verde: 1.9 2 0.1 2
seta verde: 0 1.9 0 0.1
```

O giro de **um** quadradinho é $Q_x - P_y$, por unidade de área. É o [rotacional](/conceitos/rotacional).

## De onde vem, em um retângulo

Faça a borda de um retângulo de $x = a$ até $x = b$ e de $y = c$ até $y = d$. Primeiro, só a parte do $P$:

```conta
A parte do $P$
\text{embaixo, para a direita: }\allowbreak \int_a^b P(x, c)\, dx | nos lados em pé, $dx = 0$: o $P$ não conta
\text{em cima, para a esquerda: } -\int_a^b P(x, d)\, dx | o sentido é o contrário, e o sinal também
\oint P\, dx = -\int_a^b \big[P(x, d) - P(x, c)\big]\, dx | some os dois e ponha o menos em evidência
P(x, d) - P(x, c) = \int_c^d P_y\, dy | teorema fundamental: a diferença é a soma da derivada
\oint P\, dx = -\iint_D P_y\, dA | a borda virou o interior
```

```conta
A parte do $Q$
\text{direita, subindo: } \int_c^d Q(b, y)\, dy | agora só contam os lados em pé
\text{esquerda, descendo: } -\int_c^d Q(a, y)\, dy | sentido contrário, sinal contrário
Q(b, y) - Q(a, y) = \int_a^b Q_x\, dx | o mesmo teorema fundamental, na direção $x$
\oint Q\, dy = \iint_D Q_x\, dA | desta vez sem o sinal de menos
\oint P\, dx + Q\, dy = \iint_D (Q_x - P_y)\, dA | junte as duas partes
```

Uma região qualquer se enche de retângulos pequenos, e as paredes comuns se cancelam, como na figura.

## Conferir os dois lados

**$\vec{F} = (y, 2x)$, na região entre $y = x^2$ e $y = x$.** Anti-horário: vai pela parábola e volta pela reta.

```conta
Lado 1: pela borda
\text{ida, } (t, t^2): \; \int_0^1 (t^2 + 4t^2)\, dt = \frac{5}{3} | $y\, dx = t^2\, dt$ e $2x\, dy = 2t \cdot 2t\, dt$
\text{volta, } (t, t): \; -\int_0^1 (t + 2t)\, dt = -\frac{3}{2} | a reta, percorrida ao contrário: menos
\oint = \frac{5}{3} - \frac{3}{2} = \frac{10 - 9}{6} = \frac{1}{6} | some os dois trechos
```

```conta
Lado 2: por dentro
Q_x - P_y = 2 - 1 = 1 | $Q = 2x$ e $P = y$
\iint_D 1\, dA = \int_0^1\int_{x^2}^{x} 1\, dy\, dx | a região, com a reta por cima
= \int_0^1 (x - x^2)\, dx = \left[\frac{x^2}{2} - \frac{x^3}{3}\right]_0^1 | a altura de cada tira
= \frac{1}{2} - \frac{1}{3} = \frac{1}{6} | o **mesmo** número
```

## Usar: trocar uma conta feia

**$\oint_C (5y - e^{x^2})\, dx + (8x + \cos y^3)\, dy$, no círculo de raio 2, anti-horário.**

### 1. Direto?

$e^{x^2}$ na curva: sem chance

### 2. As derivadas

$Q_x = 8$, $P_y = 5$

### 3. Green

$\iint_D (8 - 5)\, dA$

### 4. Resultado

$3 \cdot \text{área} = 3 \cdot 4\pi = 12\pi$

As partes feias sumiram:

```conta
O que sobra de cada casa
P = 5y - e^{x^2} \Rightarrow P_y = 5 - 0 | em $y$, o pedaço $e^{x^2}$ é constante
Q = 8x + \cos y^3 \Rightarrow Q_x = 8 + 0 | em $x$, o pedaço $\cos y^3$ é constante
\iint_D (8 - 5)\, dA = 3\iint_D 1\, dA | a constante sai
= 3 \cdot \pi \cdot 2^2 = 12\pi | sobrou a área do disco de raio 2
```

## O sentido

```figura
titulo: A região fica à esquerda de quem anda
plano: -2.6 2.6 -2 2
altura: igual
eixos: nenhum
passo: Borda simples: anti-horário.
disco lilas: 0 0 1.5
arco verde: 0 0 1.5 -60 60
seta verde: 1.06 1.06 0.75 1.3
seta verde: -1.06 -1.06 -0.75 -1.3
passo: Com furo: a borda de dentro vai no sentido horário.
disco lilas: 0 0 1.7
disco neutro: 0 0 0.7
seta verde: 1.2 1.2 0.88 1.45
seta verde: -1.2 -1.2 -0.88 -1.45
seta ambar: 0.4 0.57 0.62 0.33
seta ambar: -0.4 -0.57 -0.62 -0.33
```

No sentido contrário, o resultado troca de sinal.

## Medir área só pela borda

Escolha $P$ e $Q$ com $Q_x - P_y = 1$. A dupla vira a **área**:

$$
A = \oint x\, dy = -\oint y\, dx = \frac{1}{2}\oint x\, dy - y\, dx
$$

Por exemplo, em $\oint x\, dy$: $P = 0$ e $Q = x$, então $Q_x - P_y = 1 - 0 = 1$.

```conta
A área da elipse, só andando na borda
x = a\cos t \qquad y = b\operatorname{sen} t | o percurso, com $t$ de 0 a $2\pi$
dx = -a\operatorname{sen} t\, dt \qquad dy = b\cos t\, dt | derive
x\, dy = ab\cos^2 t\, dt | multiplique
-y\, dx = ab\operatorname{sen}^2 t\, dt | menos com menos dá mais
x\, dy - y\, dx = ab\, dt | some: $\cos^2 t + \operatorname{sen}^2 t = 1$
A = \frac{1}{2}\int_0^{2\pi} ab\, dt = \frac{1}{2} \cdot ab \cdot 2\pi = \pi ab | a mesma área do jacobiano
```

## A fórmula do agrimensor

Em um polígono, a integral vira uma soma pelos vértices, em ordem anti-horária:

$$
A = \frac{1}{2}\sum \left(x_i\, y_{i+1} - x_{i+1}\, y_i\right)
$$

```conta
O que um lado, de $(x_1, y_1)$ a $(x_2, y_2)$, acrescenta
x = x_1 + t\,(x_2 - x_1) \qquad y = y_1 + t\,(y_2 - y_1) | o segmento, com $t$ de 0 a 1
x\, y' - y\, x' = x(y_2 - y_1) - y(x_2 - x_1) | as derivadas são constantes
= x_1(y_2 - y_1) - y_1(x_2 - x_1) | as partes com $t$ são iguais e se cancelam
= x_1 y_2 - x_2 y_1 | $-x_1y_1$ e $+x_1y_1$ também se cancelam
\int_0^1 (x_1 y_2 - x_2 y_1)\, dt = x_1 y_2 - x_2 y_1 | constante: a integral é ela mesma
```

**Terreno com cantos $(0, 0)$, $(4, 0)$, $(3, 3)$, $(1, 2)$:**

| De | Para | $x_i y_{i+1} - x_{i+1} y_i$ |
| --- | --- | --- |
| $(0, 0)$ | $(4, 0)$ | $0$ |
| $(4, 0)$ | $(3, 3)$ | $12$ |
| $(3, 3)$ | $(1, 2)$ | $6 - 3 = 3$ |
| $(1, 2)$ | $(0, 0)$ | $0$ |

Área: $\frac{15}{2} = 7,5$. Sem medir ângulo nem altura.

> [!nao] Usar com curva aberta
>
> Green exige curva **fechada**. Se a curva é aberta, feche com um segmento, use o teorema e **subtraia** a parte que você acrescentou.

> [!nao] Usar com um furo no campo
>
> Se o campo não existe em algum ponto de dentro, como o [redemoinho](/conceitos/campos-conservativos) na origem, o teorema não vale direto. Recorte o ponto com um círculo pequeno.

> [!nao] Trocar a ordem da subtração
>
> É $Q_x$ **menos** $P_y$. Memorize: a letra que vem depois é derivada na variável que vem antes.

## Indo mais fundo: o aparelho que mede áreas passeando

Em 1854, o suíço Jakob Amsler inventou o **planímetro polar**: um braço articulado com uma rodinha. Você passa a ponta pelo contorno de um lago no mapa, volta ao início e lê, no contador da rodinha, a **área** do lago. Parece mágica: o aparelho nunca entrou no lago.

É Green em metal. A rodinha soma a parte do movimento em uma direção, ou seja, faz uma integral de linha. O braço foi desenhado para que o campo correspondente tenha $Q_x - P_y$ constante. Engenheiros usaram planímetros por mais de cem anos, para medir terrenos, seções de navios e diagramas de motores. Hoje, quando você contorna um terreno com o celular e o aplicativo informa os hectares, a fórmula que roda é a do agrimensor.

## Treine

**1.** $\oint -y\, dx + x\, dy$ em um quadrado de lado 3.

> [!resposta] Ver a resposta
>
> $P = -y$ dá $P_y = -1$. $Q = x$ dá $Q_x = 1$.
>
> $Q_x - P_y = 1 - (-1) = 2$.
>
> $\iint 2\, dA = 2 \cdot (3 \cdot 3)$ = **18**.

**2.** $\oint 2xy\, dx + x^2\, dy$ em qualquer curva fechada.

> [!resposta] Ver a resposta
>
> $P = 2xy$ dá $P_y = 2x$. $Q = x^2$ dá $Q_x = 2x$.
>
> $2x - 2x = 0$, e a integral dupla de zero é **zero**.
>
> O campo é conservativo: o potencial é $x^2y$.

**3.** Área do triângulo $(0, 0)$, $(5, 1)$, $(2, 4)$ pela fórmula do agrimensor.

> [!resposta] Ver a resposta
>
> De $(0, 0)$ a $(5, 1)$: $0 \cdot 1 - 5 \cdot 0 = 0$.
>
> De $(5, 1)$ a $(2, 4)$: $5 \cdot 4 - 2 \cdot 1 = 20 - 2 = 18$.
>
> De $(2, 4)$ a $(0, 0)$: $2 \cdot 0 - 0 \cdot 4 = 0$.
>
> $\frac{1}{2}(0 + 18 + 0)$ = **9**.
