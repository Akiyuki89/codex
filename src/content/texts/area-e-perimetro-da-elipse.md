> [!definicao]
>
> Uma elipse de semieixos $a$ e $b$ tem

$$
A = \pi ab
$$

O perímetro só se calcula por **aproximação**.

> [!analogia] A foto esticada
>
> Pegue a foto de um círculo e estique 3 vezes na largura. Cada quadradinho virou um retângulo 3 vezes maior, então a **área** triplica: fácil. E a **borda**? As partes deitadas esticaram 3 vezes. As partes em pé, nada. As inclinadas, um tanto cada uma. Não há um número único para multiplicar.

```figura
titulo: Estique o círculo
plano: -5 5 -2.6 2.6
altura: igual
controle: a 1 4.5 3 0.25
leitura: área = π × {a} × 2 = {pi*a*2}
circulo neutro: 0 0 2
parametrica verde: a*cos(t) 2*sen(t) 0 6.2832
segmento lilas: 0 0 a 0 | a @ a/2 0.35
segmento ambar: 0 0 0 2 | b @ 0.3 1
```

## A área

### 1. Comece com o círculo de raio 1

área $\pi$

### 2. Estique a vezes na largura

$\pi a$

### 3. E b vezes na altura

$\pi ab$

Dá para conferir com uma integral. O pedaço do primeiro quadrante é a área embaixo de $y = \frac{b}{a}\sqrt{a^2 - x^2}$:

```conta
A área por integral
\frac{x^2}{a^2} + \frac{y^2}{b^2} = 1 \;\Rightarrow\; y = \frac{b}{a}\sqrt{a^2 - x^2} | isole o $y$, na parte de cima
A = 4\int_0^a \frac{b}{a}\sqrt{a^2 - x^2}\, dx | quatro pedaços iguais
A = \frac{b}{a} \cdot 4\int_0^a \sqrt{a^2 - x^2}\, dx | $\frac{b}{a}$ é constante: sai da integral
4\int_0^a \sqrt{a^2 - x^2}\, dx = \pi a^2 | é a área do círculo de raio $a$
A = \frac{b}{a} \cdot \pi a^2 = \pi ab | um $a$ cancela
```

É o [determinante](/conceitos/o-que-o-determinante-mede) de $\begin{pmatrix} a & 0 \\ 0 & b \end{pmatrix}$. Se $a = b = r$, volta $\pi r^2$ ✓.

```conta
Mesa oval de 200 por 120 cm
a = \frac{200}{2} = 100 \qquad b = \frac{120}{2} = 60 | os semieixos são metade das medidas
A = \pi \cdot 100 \cdot 60 = 6000\pi | em centímetros quadrados
A \approx 18850 | $6000 \cdot 3,1416$
\frac{18850}{10000} \approx 1,9 | em metros quadrados: cada um tem 10000 cm²
```

> [!nao] Semieixos, não eixos
>
> A largura inteira é $2a$. Usar 200 e 120 dá **quatro** vezes a área certa.

## Fatias e pedaços

O corte por um ângulo do parâmetro $t$, do centro, tem área $\frac{1}{2}ab\,t$ (em radianos): é o setor do círculo, esticado. Serve para saber quanto há em um tanque oval deitado, por exemplo: nível no meio é metade.

## O perímetro

A conta exata é a [integral](/conceitos/comprimento-de-arco)

$$
P = 4a\int_0^{\pi/2}\sqrt{1 - e^2\operatorname{sen}^2 t}\;dt
$$

com $e$ a [excentricidade](/conceitos/excentricidade). Está **provado** que ela não se escreve com as funções da escola. Ganhou nome próprio: integral **elíptica**.

```conta
De onde vem essa integral
x = a\operatorname{sen} t \qquad y = b\cos t | uma forma de percorrer a elipse
x' = a\cos t \qquad y' = -b\operatorname{sen} t | derive: é a velocidade em cada direção
(x')^2 + (y')^2 = a^2\cos^2 t + b^2\operatorname{sen}^2 t | o tamanho do passo, ao quadrado, por Pitágoras
= a^2 - (a^2 - b^2)\operatorname{sen}^2 t | troque $\cos^2 t$ por $1 - \operatorname{sen}^2 t$
= a^2(1 - e^2\operatorname{sen}^2 t) | $a^2 - b^2 = c^2 = a^2e^2$
P = 4\int_0^{\pi/2} a\sqrt{1 - e^2\operatorname{sen}^2 t}\;dt | some os passos de um quarto da volta, e multiplique por 4
```

Com $e = 0$, o círculo: $4a \cdot \frac{\pi}{2} = 2\pi a$. Confere.

O que se usa:

| Aproximação | Para $a = 5$, $b = 3$ |
| --- | --- |
| $\pi(a + b)$ | $25,13$ |
| $\pi\sqrt{2(a^2 + b^2)}$ | $25,91$ |
| Ramanujan | $25,527$ |
| valor certo | $25,527$ |

A de **Ramanujan**, de 1914:

$$
P \approx \pi\left[3(a + b) - \sqrt{(3a + b)(a + 3b)}\right]
$$

```conta
Com $a = 5$ e $b = 3$
3(a + b) = 3 \cdot 8 = 24 | a primeira parte
(3a + b)(a + 3b) = 18 \cdot 14 = 252 | $15 + 3$ e $5 + 9$
\sqrt{252} \approx 15,875 | a raiz
P \approx \pi(24 - 15,875) = \pi \cdot 8,125 | subtraia
P \approx 25,527 | igual ao valor certo, até a terceira casa
```

Em elipses muito achatadas ela piora um pouco. Com $b = 0$, a “elipse” é um segmento percorrido duas vezes, $4a$, e a fórmula dá $3,98a$.

## Um engano comum

> [!nao] Mesma borda, outra área
>
> Aperte um aro de metal: o **perímetro** não muda, e a área **diminui**. O círculo é a forma que mais guarda área com a mesma borda. Um cano achatado leva menos água.

> [!sim] E a órbita da Terra?
>
> Com $e = 0,0167$, o perímetro difere do círculo de raio $a$ por 0,007%. São uns 65 mil quilômetros em 940 milhões. A Terra quase não percebe que é elipse.

## Treine

**1.** Área de $\frac{x^2}{25} + \frac{y^2}{4} = 1$.

> [!resposta] Ver a resposta
>
> $a = 5$ e $b = 2$.
>
> $\pi \cdot 5 \cdot 2$ = **$10\pi$**, perto de 31,4.

**2.** Área de $4x^2 + 9y^2 = 36$.

> [!resposta] Ver a resposta
>
> Divida por 36: $\frac{x^2}{9} + \frac{y^2}{4} = 1$, então $a = 3$ e $b = 2$.
>
> $\pi \cdot 3 \cdot 2$ = **$6\pi$**.

**3.** Dobro da largura e metade da altura. A área muda?

> [!resposta] Ver a resposta
>
> A área nova é $\pi \cdot 2a \cdot \frac{b}{2}$.
>
> O 2 cancela com o $\frac{1}{2}$, e sobra $\pi ab$.
>
> **Não** muda.
