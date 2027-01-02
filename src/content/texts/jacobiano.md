> [!definicao]
>
> Ao trocar $(x, y)$ por $(u, v)$, a área muda de escala. O fator é o **jacobiano**, em módulo:

$$
dx\, dy = \left\lvert \ambar{J} \right\rvert du\, dv \qquad\qquad J = \frac{\partial x}{\partial u}\frac{\partial y}{\partial v} - \frac{\partial x}{\partial v}\frac{\partial y}{\partial u}
$$

> [!analogia] A estampa na camiseta
>
> Uma estampa quadrada em uma camiseta. Vista a camiseta: a estampa **estica**, mais na barriga e menos no ombro. A mesma quantidade de tinta agora cobre uma área maior. Para saber quanta área cada quadradinho passou a cobrir, é preciso o fator de esticamento **naquele lugar**. É o jacobiano.

```figura
titulo: Um quadradinho vira um paralelogramo
plano: -0.6 6.6 -0.6 4.6
altura: igual
marcas: 1 1
passo: No mundo (u, v): um quadrado de área 1.
retangulo verde: 0 0 1 1 | área 1
passo: Troca: x = 2u + v e y = u + 3v. O quadrado se deforma.
retangulo neutro: 0 0 1 1
poligono lilas: 0 0 2 1 3 4 1 3 | área 5
seta ambar: 0 0 2 1
seta ambar: 0 0 1 3
passo: J = 2·3 − 1·1 = 5. Toda área fica cinco vezes maior.
poligono lilas: 0 0 2 1 3 4 1 3 | área 5
retangulo neutro: 0 0 1 1
texto ambar: 4.9 3 | × 5
```

## De onde vem

Um quadradinho de lados $du$ e $dv$ vira um paralelogramo. Ache os dois lados dele e a área:

```conta
A área do paralelogramo
\verde{\vec{p}} = (x_u,\; y_u)\, du | ande $du$ só em $u$: é assim que $x$ e $y$ mudam
\lilas{\vec{q}} = (x_v,\; y_v)\, dv | ande $dv$ só em $v$: o outro lado
\text{área} = \lvert p_1 q_2 - p_2 q_1 \rvert | área do paralelogramo de dois vetores
= \lvert x_u\,du \cdot y_v\,dv - y_u\,du \cdot x_v\,dv \rvert | ponha os lados na conta
= \lvert x_u y_v - x_v y_u \rvert\, du\, dv | $du\, dv$ em evidência: o que sobrou é $\lvert J \rvert$
```

No desenho acima, $x = 2u + v$ e $y = u + 3v$:

```conta
Com números
\verde{\vec{p}} = (2, 1) \qquad \lilas{\vec{q}} = (1, 3) | onde vão parar os lados do quadrado de área 1
J = 2 \cdot 3 - 1 \cdot 1 = 5 | diagonal menos diagonal
4 \cdot 3 = 12 \text{, moldura de } 3 \times 4 | confira pelo desenho: o paralelogramo cabe no retângulo de $(0, 0)$ a $(3, 4)$
12 - 2 \cdot \frac{2 \cdot 1}{2} - 2 \cdot \frac{1 \cdot 3}{2} - 2 \cdot 1 = 5 | tire os quatro triângulos e os dois retângulos dos cantos
```

## Calcular

Monte a tabela das parciais e faça “diagonal menos diagonal”, o **determinante**:

$$
J = \begin{vmatrix} x_u & x_v \\ y_u & y_v \end{vmatrix} = x_u y_v - x_v y_u
$$

**Polares:** $x = r\cos\theta$, $y = r\operatorname{sen}\theta$.

### 1. Parciais em r

$\cos\theta$ e $\operatorname{sen}\theta$

### 2. Parciais em θ

$-r\operatorname{sen}\theta$ e $r\cos\theta$

### 3. Determinante

$\cos\theta \cdot r\cos\theta + r\operatorname{sen}\theta \cdot \operatorname{sen}\theta$

### 4. Resultado

$r(\cos^2\theta + \operatorname{sen}^2\theta) = r$

```conta
O jacobiano das polares
x_r = \cos\theta \qquad x_\theta = -r\operatorname{sen}\theta | derive $x = r\cos\theta$ em cada letra
y_r = \operatorname{sen}\theta \qquad y_\theta = r\cos\theta | derive $y = r\operatorname{sen}\theta$ em cada letra
J = x_r\, y_\theta - x_\theta\, y_r | diagonal menos diagonal
= \cos\theta \cdot r\cos\theta - (-r\operatorname{sen}\theta) \cdot \operatorname{sen}\theta | ponha as quatro; cuidado com o sinal
= r\cos^2\theta + r\operatorname{sen}^2\theta | menos com menos dá mais
= r(\cos^2\theta + \operatorname{sen}^2\theta) = r | o parêntese vale 1
```

O $r$ das [polares](/conceitos/integrais-duplas-em-coordenadas-polares), agora sem desenho nenhum.

## A fórmula

$$
\iint_R f(x, y)\, dx\, dy = \iint_S f\big(x(u, v),\, y(u, v)\big)\, \lvert J \rvert\, du\, dv
$$

Três trocas: a **função**, a **região** e o **elemento de área**. Em uma variável, é a [substituição](/conceitos/integracao-por-substituicao), e o jacobiano é o $\frac{dx}{du}$.

## Endireitar uma região

**$\iint_R (x + y)\, dA$, no losango de lados $x + y = 0$, $x + y = 2$, $x - y = 0$, $x - y = 2$.**

Os lados já dizem a troca: $u = x + y$ e $v = x - y$.

```figura
titulo: O losango vira um quadrado
plano: -0.7 5.8 -1.5 2.6
altura: igual
eixos: nenhum
passo: Em (x, y): um losango. Limites chatos.
poligono lilas: 0 0 1 -1 2 0 1 1 | losango
passo: Em (u, v): um quadrado, de 0 a 2.
poligono neutro: 0 0 1 -1 2 0 1 1
seta ambar: 2.2 0.2 3.1 0.2
retangulo verde: 3.4 -0.9 2 2 | quadrado
```

```conta
Isolar $x$ e $y$, e achar o fator
u + v = (x + y) + (x - y) = 2x | some as duas trocas: o $y$ cancela
x = \frac{u + v}{2} | divida por 2
u - v = (x + y) - (x - y) = 2y \Rightarrow y = \frac{u - v}{2} | subtraia: agora o $x$ cancela
x_u = \frac{1}{2} \quad x_v = \frac{1}{2} \quad y_u = \frac{1}{2} \quad y_v = -\frac{1}{2} | as quatro parciais
J = \frac{1}{2} \cdot \left(-\frac{1}{2}\right) - \frac{1}{2} \cdot \frac{1}{2} = -\frac{1}{2} | diagonal menos diagonal
\lvert J \rvert = \frac{1}{2} | cada quadradinho em $(u, v)$ vale metade em $(x, y)$
```

```conta
A integral, no quadrado
\int_0^2\int_0^2 u \cdot \frac{1}{2}\, du\, dv | $x + y$ virou $u$; os limites viraram números
\int_0^2 \frac{u}{2}\, du = \left[\frac{u^2}{4}\right]_0^2 = 1 | a de dentro
\int_0^2 1\, dv = 2 | a de fora: o resultado
```

Confira: o losango tem área $\frac{1}{2} \cdot 4 = 2$, e em volta do centro $(1, 0)$ a média de $x + y$ é 1. Área vezes média: $2 \cdot 1 = 2$.

> [!sim] Atalho do inverso
>
> Em vez de isolar $x$ e $y$, calcule o jacobiano ao contrário, de $u$ e $v$: $1 \cdot (-1) - 1 \cdot 1 = -2$. O que você quer é o **inverso** dele: $\left\lvert \frac{1}{-2} \right\rvert = \frac{1}{2}$.

> [!nao] Esquecer o módulo
>
> Área não é negativa. O sinal de menos só diz que a troca virou a figura no **espelho**.

> [!nao] Usar o jacobiano de cabeça para baixo
>
> Teste com um caso simples: se $u$ varre um pedaço maior que o de $x$, o fator tem de ser **menor** que 1.

## Em três dimensões

O determinante é 3 por 3. Para as [cilíndricas](/conceitos/coordenadas-cilindricas-e-esfericas), ele se reduz ao das polares:

```conta
O jacobiano das cilíndricas
J = \begin{vmatrix} \cos\theta & -r\operatorname{sen}\theta & 0 \\ \operatorname{sen}\theta & r\cos\theta & 0 \\ 0 & 0 & 1 \end{vmatrix} | linhas: $x$, $y$ e $z$; colunas: derivadas em $r$, $\theta$ e $z$
= 1 \cdot \begin{vmatrix} \cos\theta & -r\operatorname{sen}\theta \\ \operatorname{sen}\theta & r\cos\theta \end{vmatrix} | abra pela última linha: só o 1 não é zero
= r | sobrou o determinante das polares
```

Para as [esféricas](/conceitos/coordenadas-cilindricas-e-esfericas), a mesma conta, maior, dá $\rho^2\operatorname{sen}\varphi$. Em $\rho = 2$, $\varphi = 90°$ e $\theta = 0$, as colunas são $(1, 0, 0)$, $(0, 0, -2)$ e $(0, 2, 0)$, e o determinante é 4. A fórmula diz $2^2 \cdot 1 = 4$.

## A elipse, de graça

```conta
A área da elipse $\frac{x^2}{a^2} + \frac{y^2}{b^2} \le 1$
x = au \qquad y = bv | uma troca que só estica: $a$ vezes na largura, $b$ na altura
\frac{(au)^2}{a^2} + \frac{(bv)^2}{b^2} \le 1 \Rightarrow u^2 + v^2 \le 1 | cancele $a^2$ e $b^2$: virou o disco de raio 1
J = a \cdot b - 0 \cdot 0 = ab | $x$ só depende de $u$, e $y$ só de $v$
\iint 1\, dx\, dy = ab \iint 1\, du\, dv | o fator é constante e sai da integral
= ab \cdot \pi | a área do disco de raio 1 é $\pi$
a = 3,\; b = 2: \; 6\pi \approx 18,8 | com números
```

Se $a = b = R$, a fórmula dá $\pi R^2$, a área do círculo. Confere.

## Quando J = 0

A troca **amassa** o chão: uma área vira linha ou ponto, e não dá para desfazer. Nas polares, isso ocorre em $r = 0$: todos os ângulos caem no mesmo ponto. Se é só em um ponto ou em uma linha, a integral não se importa.

## Indo mais fundo: a máquina de gerar rostos

Uma família de IAs que cria imagens, a dos **fluxos normalizadores**, funciona assim. Comece com ruído sorteado de uma curva do sino, que é fácil de entender. Aplique uma sequência de transformações que **esticam e dobram** o espaço, até que o ruído tenha a forma dos dados reais, como fotos de rostos.

Para treiná-la, é preciso saber quão provável é cada imagem. Quando o espaço estica, a probabilidade se **dilui**, como tinta em uma bexiga que enche. O fator é o jacobiano. O desafio é que um determinante de um milhão por um milhão é impossível de calcular. Por isso, os engenheiros desenham as transformações para que a tabela tenha **zeros** em metade dela. Aí o determinante é só o produto da diagonal. Uma ideia de Cálculo 3 ditou a forma da máquina.

## Treine

**1.** Jacobiano de $x = 3u$, $y = 2v$.

> [!resposta] Ver a resposta
>
> Parciais: $x_u = 3$, $x_v = 0$, $y_u = 0$, $y_v = 2$.
>
> $J = 3 \cdot 2 - 0 \cdot 0$ = **6**.
>
> Faz sentido: 3 vezes mais largo e 2 vezes mais alto.

**2.** Jacobiano de $x = u^2$, $y = uv$.

> [!resposta] Ver a resposta
>
> Parciais: $x_u = 2u$, $x_v = 0$, $y_u = v$, $y_v = u$.
>
> $J = 2u \cdot u - 0 \cdot v$ = **$2u^2$**.
>
> Em $u = 3$, cada pedacinho fica 18 vezes maior.

**3.** Que troca usar para a região entre $xy = 1$, $xy = 4$, $y = x$ e $y = 3x$?

> [!resposta] Ver a resposta
>
> Olhe o que é constante em cada lado. Em dois deles, $xy$ vale 1 e 4. Nos outros, $y = x$ diz $\frac{y}{x} = 1$, e $y = 3x$ diz $\frac{y}{x} = 3$.
>
> **$u = xy$ e $v = \frac{y}{x}$**: a região vira o retângulo $1 \le u \le 4$, $1 \le v \le 3$.
