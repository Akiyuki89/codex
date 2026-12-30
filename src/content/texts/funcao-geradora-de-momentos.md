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

$$
M'(0) = E(X) \qquad M''(0) = E(X^2)
$$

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

$$
M_{X+Y}(t) = M_X(t) \cdot M_Y(t)
$$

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
> A constante 3: $E = 3$, $E(X^2) = 9$, variância 0.

**2.** $M(t) = 0{,}3 + 0{,}7e^t$. Média?

> [!resposta] Ver a resposta
>
> $M'(0) = 0{,}7$.

**3.** De quem é $M(t) = e^{5t + 2t^2}$?

> [!resposta] Ver a resposta
>
> Normal com $\mu = 5$ e $\sigma^2 = 4$.
