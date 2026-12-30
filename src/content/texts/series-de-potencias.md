> [!definicao]
>
> Uma **série de potências** centrada em $a$ é um polinômio que **não termina**:

$$
\sum_{n=0}^{\infty} c_n(x - a)^n = c_0 + c_1(x - a) + c_2(x - a)^2 + \ldots
$$

Ela converge para os $x$ a uma distância de $a$ menor que o **raio de convergência** $R$.

> [!analogia] O sinal do Wi-Fi
>
> O roteador está no **centro**. Perto dele, a internet funciona. Além de certa distância, não. O alcance é igual para os dois lados: é o **raio**. E bem na **borda**, às vezes pega e às vezes não. É preciso ir lá testar. Uma série de potências funciona assim.

```figura
titulo: Dentro do raio, colada. Fora, dispara.
plano: -2.2 2.2 -1.5 5
altura: 290
controle: n 1 14 3 1
leitura: 1 + x + x² + … até o grau {n}
retangulo verde: -1 -1.5 2 6.5
curva neutro: 1/(1-x) -2.2 0.85
curva ambar: soma(x^k,0,n) -1.6 1.5
texto verde: 0 -1.1 | converge aqui
```

## O primeiro exemplo

$1 + x + x^2 + x^3 + \ldots$ é uma [geométrica](/conceitos/serie-geometrica) de razão $x$. Então:

$$
\frac{1}{1 - x} = \sum_{n=0}^{\infty} x^n \qquad \text{para } \lvert x \rvert < 1
$$

Uma fração virou um polinômio infinito. Centro 0, raio 1.

## Achar o raio

**$\sum_{n=1}^{\infty} \frac{(x - 3)^n}{n \cdot 2^n}$.**

### 1. Razão, com módulo

$\left\lvert \frac{(x - 3)^{n+1}}{(n + 1)2^{n+1}} \cdot \frac{n 2^n}{(x - 3)^n} \right\rvert$

### 2. Limite

$\frac{\lvert x - 3 \rvert}{2}$

### 3. Menor que 1

$\lvert x - 3 \rvert < 2$: raio **2**

### 4. Intervalo

De $1$ a $5$, falta ver as pontas

## As pontas, uma por uma

O teste da razão dá 1 nelas: não decide. Substitua.

- $x = 5$: $\sum \frac{2^n}{n 2^n} = \sum \frac{1}{n}$. **Diverge.**
- $x = 1$: $\sum \frac{(-2)^n}{n 2^n} = \sum \frac{(-1)^n}{n}$. **Converge**, por Leibniz.

Intervalo de convergência: $[1, 5)$.

```figura
titulo: O intervalo, com as pontas testadas
plano: -0.6 6.6 -1 1.4
altura: 130
eixos: x
marcas: 1 1
segmento verde: 1 0 5 0
ponto verde: 1 0
aberto verde: 5 0
ponto ambar: 3 0 | centro @ 3 0.45
seta lilas: 3.1 0.95 4.95 0.95 | R = 2 @ 4 1.2
```

> [!nao] Parar no raio e esquecer as pontas
>
> O raio é 2 para $[1, 5]$, $(1, 5)$, $[1, 5)$ e $(1, 5]$. São quatro respostas possíveis, e só o teste das pontas diz qual é.

## Os três casos

| Raio | Converge em | Exemplo |
| --- | --- | --- |
| $R = 0$ | só no centro | $\sum n!\, x^n$ |
| $R$ finito | um intervalo | $\sum x^n$ |
| $R = \infty$ | toda a reta | $\sum \frac{x^n}{n!}$ |

Não há outros. O conjunto em que converge **nunca** tem buracos.

> [!sim] Atalho
>
> Se $\lim \left\lvert \frac{c_n}{c_{n+1}} \right\rvert$ existe, ele é o próprio $R$. Note que a divisão é **ao contrário** do teste da razão.

## Fabricar séries novas

A partir de $\frac{1}{1 - x}$, troque o $x$:

| Função | Troca | Série |
| --- | --- | --- |
| $\frac{1}{1 + x}$ | $x \to -x$ | $1 - x + x^2 - x^3 + \ldots$ |
| $\frac{1}{1 - x^2}$ | $x \to x^2$ | $1 + x^2 + x^4 + \ldots$ |
| $\frac{1}{1 + x^2}$ | $x \to -x^2$ | $1 - x^2 + x^4 - \ldots$ |
| $\frac{1}{2 - x}$ | $\frac{1}{2} \cdot \frac{1}{1 - x/2}$ | $\frac{1}{2} + \frac{x}{4} + \frac{x^2}{8} + \ldots$ |

Na última, a condição vira $\left\lvert \frac{x}{2} \right\rvert < 1$: raio **2**.

## Indo mais fundo: quem está limitando o raio?

$\frac{1}{1 - x}$ tem raio 1 porque explode em $x = 1$. Natural. Mas $\frac{1}{1 + x^2}$ é lisa em **toda** a reta, sem nenhuma parede, e o raio também é 1. O que a impede de ir além?

A resposta não está na reta. Está no **plano complexo**. $1 + x^2 = 0$ quando $x = i$ ou $x = -i$. Há paredes ali, a uma distância **1** do centro, fora da reta que enxergamos. O raio de convergência é o raio de um **círculo** de verdade, no plano. Ele cresce até encostar na primeira explosão, visível ou não.

Por isso se chama *raio*, e não “metade do intervalo”. É um dos momentos em que os [números complexos](/conceitos/numeros-complexos) explicam algo sobre a reta real que ela sozinha não consegue explicar.

## Treine

**1.** Raio de $\sum \frac{x^n}{3^n}$.

> [!resposta] Ver a resposta
>
> $\left\lvert \frac{x}{3} \right\rvert < 1$: $R = 3$.

**2.** Intervalo de $\sum \frac{x^n}{n^2}$.

> [!resposta] Ver a resposta
>
> $R = 1$, e as duas pontas convergem: $[-1, 1]$.

**3.** Escreva $\frac{1}{1 + 4x^2}$ como série.

> [!resposta] Ver a resposta
>
> $1 - 4x^2 + 16x^4 - \ldots$, para $\lvert x \rvert < \frac{1}{2}$.
