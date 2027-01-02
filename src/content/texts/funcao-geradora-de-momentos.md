> [!definicao]
>
> O **momento** de ordem $n$ de $X$ é $E(X^n)$. A **função geradora de momentos** junta todos:

$$
M(t) = E\left(e^{tX}\right)
$$

> [!analogia] O arquivo compactado
>
> Em vez de mandar por e-mail a média, a média dos quadrados, a dos cubos e assim por diante, você manda **um arquivo só**. Quem recebe “descompacta” o que precisar: derive uma vez e sai a média, derive duas e sai a média dos quadrados. O $t$ é só o botão de descompactar. No fim, ele vira zero.

```figura
titulo: A inclinação no zero é a média
plano: -1.3 1.3 -0.4 4.2
altura: 270
controle: p 0.1 0.9 0.5 0.1
leitura: moeda com chance {p}: M(t) = {1-p} + {p}eᵗ, inclinação em 0: {p}
curva verde: 1-p+p*exp(x)
curva ambar: 1+p*x
ponto lilas: 0 1
```

## Por que funciona

Pela [série](/conceitos/series-de-taylor-e-maclaurin) da exponencial:

$$
e^{tX} = 1 + tX + \frac{t^2X^2}{2!} + \frac{t^3X^3}{3!} + \cdots
$$

Tire a média de cada parcela:

$$
M(t) = 1 + t\,E(X) + \frac{t^2}{2!}E(X^2) + \cdots
$$

Derive uma vez e ponha $t = 0$: tudo some, menos $E(X)$. Derive de novo: sobra $E(X^2)$.

```conta
Derivar e pôr zero
M(t) = 1 + t\,E(X) + \frac{t^2}{2}E(X^2) + \frac{t^3}{6}E(X^3) + \cdots | os momentos são números fixos; a letra que varia é $t$
M'(t) = E(X) + t\,E(X^2) + \frac{t^2}{2}E(X^3) + \cdots | derive cada parcela em $t$
M'(0) = E(X) | com $t = 0$, tudo o que tem $t$ some
M''(t) = E(X^2) + t\,E(X^3) + \cdots | derive mais uma vez
M''(0) = E(X^2) | e ponha zero de novo
```

## Um exemplo de ponta a ponta: o sim ou não

$X$ vale 1 com chance $p$ e 0 com chance $1 - p$.

```conta
Da definição aos momentos
M(t) = e^{t \cdot 0}(1 - p) + e^{t \cdot 1}\,p | a média de $e^{tX}$: cada valor vezes a chance
= 1 - p + p\,e^t | $e^0 = 1$
M'(t) = p\,e^t \Rightarrow M'(0) = p | a média, pois $e^0 = 1$
M''(t) = p\,e^t \Rightarrow M''(0) = p | a média dos quadrados
\text{Var}(X) = p - p^2 = p(1 - p) | média dos quadrados menos quadrado da média
```

## Passo a passo

**Exponencial com taxa $\lambda$: $M(t) = \frac{\lambda}{\lambda - t}$, para $t < \lambda$. Ache média e variância.**

### 1. Primeira derivada

$M'(t) = \frac{\lambda}{(\lambda - t)^2}$

### 2. Em zero

$E(X) = \frac{1}{\lambda}$

### 3. Segunda, em zero

$M''(0) = \frac{2}{\lambda^2} = E(X^2)$

### 4. Variância

$\frac{2}{\lambda^2} - \frac{1}{\lambda^2} = \frac{1}{\lambda^2}$

```conta
De onde vem a $M(t)$ da exponencial
M(t) = \int_0^{\infty} e^{tx} \cdot \lambda e^{-\lambda x}\,dx | a média de $e^{tX}$, com a densidade da exponencial
= \lambda\int_0^{\infty} e^{-(\lambda - t)x}\,dx | some os expoentes: $tx - \lambda x$
= \lambda\left[\frac{e^{-(\lambda - t)x}}{-(\lambda - t)}\right]_0^{\infty} | integre a exponencial
= \lambda\left(0 + \frac{1}{\lambda - t}\right) = \frac{\lambda}{\lambda - t} | no infinito vale 0, se $t < \lambda$; em zero, $e^0 = 1$
```

```conta
As duas derivadas
M(t) = \lambda(\lambda - t)^{-1} | escreva como potência
M'(t) = \lambda(\lambda - t)^{-2} | desce o $-1$, e a derivada de $-t$ é $-1$: menos com menos
M'(0) = \frac{\lambda}{\lambda^2} = \frac{1}{\lambda} | a média
M''(t) = 2\lambda(\lambda - t)^{-3} | desce o $-2$, de novo com $-1$
M''(0) = \frac{2\lambda}{\lambda^3} = \frac{2}{\lambda^2} | a média dos quadrados
```

Nenhuma integral por partes.

## As que mais aparecem

| Distribuição | $M(t)$ |
| --- | --- |
| [Bernoulli](/conceitos/distribuicao-de-bernoulli) | $1 - p + pe^t$ |
| [Binomial](/conceitos/distribuicao-binomial) | $(1 - p + pe^t)^n$ |
| [Poisson](/conceitos/distribuicao-de-poisson) | $e^{\lambda(e^t - 1)}$ |
| [Exponencial](/conceitos/distribuicao-exponencial) | $\frac{\lambda}{\lambda - t}$ |
| [Normal](/conceitos/distribuicao-normal) | $e^{\mu t + \sigma^2t^2/2}$ |

## O superpoder: somas

Se $X$ e $Y$ são independentes:

```conta
Somar vira multiplicar
M_{X+Y}(t) = E\left(e^{t(X+Y)}\right) | a definição, com $X + Y$ no lugar de $X$
= E\left(e^{tX} \cdot e^{tY}\right) | expoente somado vira produto
= E\left(e^{tX}\right) \cdot E\left(e^{tY}\right) | independentes: a média do produto se separa
M_{X+Y}(t) = M_X(t) \cdot M_Y(t) | cada fator é uma geradora
```

**Somar duas Poisson:** $e^{\lambda(e^t-1)} \cdot e^{\mu(e^t-1)} = e^{(\lambda+\mu)(e^t-1)}$. É a geradora de uma Poisson com taxa $\lambda + \mu$. Como a geradora identifica a distribuição, está provado: **soma de Poisson é Poisson**. Uma linha.

O mesmo truque mostra que soma de normais é normal, e é o coração da prova do [teorema central do limite](/conceitos/teorema-central-do-limite).

> [!atencao] Primeiro derive, depois ponha zero
>
> Se puser $t = 0$ antes, sobra $M(0) = 1$, que não diz nada. Mas use $M(0) = 1$ para conferir: se a sua geradora não vale 1 no zero, ela está errada.

> [!nao] Nem sempre existe
>
> Em distribuições de cauda muito pesada, como a de [Pareto](/conceitos/distribuicao-de-pareto), a média de $e^{tX}$ é infinita. Aí se usa a **função característica**, $E(e^{itX})$, com [números complexos](/conceitos/numeros-complexos), que existe sempre.

## Treine

**1.** $M(t) = e^{3t}$. Que variável é essa?

> [!resposta] Ver a resposta
>
> $M'(t) = 3e^{3t}$, então $M'(0) = 3$: a média é 3.
>
> $M''(t) = 9e^{3t}$, então $M''(0) = 9$.
>
> $$
> \text{Var}(X) = 9 - 3^2 = 0
> $$
>
> Variância zero: é a **constante 3**.

**2.** $M(t) = 0{,}3 + 0{,}7e^t$. Média?

> [!resposta] Ver a resposta
>
> Derive: $M'(t) = 0{,}7e^t$. Ponha $t = 0$:
>
> $$
> M'(0) = 0{,}7 \cdot e^0 = 0{,}7
> $$
>
> É a Bernoulli com $p = 0{,}7$.

**3.** De quem é $M(t) = e^{5t + 2t^2}$?

> [!resposta] Ver a resposta
>
> Compare com a da normal, $e^{\mu t + \sigma^2t^2/2}$:
>
> $\mu t = 5t$, então $\mu = 5$.
>
> $\frac{\sigma^2}{2} = 2$, então $\sigma^2 = 4$.
>
> **Normal** com média 5 e variância 4.
