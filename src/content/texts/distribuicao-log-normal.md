> [!definicao]
>
> $X > 0$ tem distribuição **log-normal** se $\ln X$ é [normal](/conceitos/distribuicao-normal) com média $\mu$ e desvio $\sigma$.

$$
\text{mediana} = e^{\mu} \qquad E(X) = e^{\mu + \sigma^2/2} \qquad \text{moda} = e^{\mu - \sigma^2}
$$

> [!analogia] O salário com aumentos
>
> Ninguém recebe aumento de “300 reais para todos”: recebe **10%**. Dez por cento de quem ganha muito é muito. Depois de anos multiplicando, a maioria fica embolada embaixo e uns poucos disparam. Somar empurrõezinhos dá o sino. **Multiplicar** empurrõezinhos dá a log-normal.

```figura
titulo: A cauda puxa a média
plano: -0.5 12.5 -0.05 0.72
altura: 260
eixos: x
marcas: 2 0
controle: s 0.2 1.1 0.7 0.1
leitura: mediana {exp(1)}, média {exp(1+s^2/2)}
curva verde: 0.3989/(x*s)*exp(-((ln(x)-1)/s)^2/2) 0.02 12.5
segmento lilas: exp(1) 0 exp(1) 0.3989/(exp(1)*s) | mediana @ 1.7 0.66
segmento ambar: exp(1+s^2/2) 0 exp(1+s^2/2) 0.42 | média @ 4.8 0.47
```

## De onde vêm as três fórmulas

```conta
A mediana
P(X \le e^{\mu}) = P(\ln X \le \mu) | o logaritmo é crescente: a ordem não muda
= \frac{1}{2} | $\ln X$ é normal, e metade fica abaixo da média dela
\text{mediana} = e^{\mu} | por definição
```

```conta
A média
E(X) = E\left(e^{\mu + \sigma Z}\right) = e^{\mu}\,E\left(e^{\sigma Z}\right) | $\ln X = \mu + \sigma Z$, com $Z$ normal padrão
= e^{\mu}\int_{-\infty}^{\infty} \frac{1}{\sqrt{2\pi}}e^{\sigma z - z^2/2}\,dz | valor vezes densidade; junte os expoentes
\sigma z - \frac{z^2}{2} = \frac{\sigma^2}{2} - \frac{(z - \sigma)^2}{2} | complete o quadrado
= e^{\mu + \sigma^2/2}\int_{-\infty}^{\infty} \frac{1}{\sqrt{2\pi}}e^{-(z-\sigma)^2/2}\,dz | $e^{\sigma^2/2}$ não depende de $z$: sai
= e^{\mu + \sigma^2/2} | a integral é a área de uma normal com centro $\sigma$: vale 1
```

```conta
A moda
f(x) = \frac{1}{x\sigma\sqrt{2\pi}}\,e^{-(\ln x - \mu)^2/(2\sigma^2)} | densidade da normal em $\ln x$, vezes a derivada $\frac{1}{x}$
\ln f(x) = -\ln x - \frac{(\ln x - \mu)^2}{2\sigma^2} + \text{const.} | o topo de $f$ é o topo do logaritmo dela
-\frac{1}{x} - \frac{\ln x - \mu}{\sigma^2x} = 0 | derive e iguale a zero
\ln x - \mu = -\sigma^2 | multiplique por $-\sigma^2x$ e arrume
\text{moda} = e^{\mu - \sigma^2} | desfaça o logaritmo
```

## Passo a passo

**A renda de uma cidade é log-normal, com $\mu = 7{,}6$ e $\sigma = 0{,}8$ (no logaritmo de reais).**

### 1. Mediana

$e^{7,6} \approx 2\,000$ reais

### 2. Média

$e^{7,6 + 0,32} \approx 2\,750$ reais

### 3. Quem passa de 5 000?

$z = \frac{\ln 5000 - 7{,}6}{0{,}8} = \frac{8{,}517 - 7{,}6}{0{,}8} \approx 1{,}15$

### 4. Tabela

$\approx 12{,}6\%$

```conta
As contas da cidade
\frac{\sigma^2}{2} = \frac{0,8^2}{2} = \frac{0,64}{2} = 0,32 | o que se soma no expoente da média
e^{7,6 + 0,32} = e^{7,92} \approx 2\,752 | a média
P(X > 5\,000) = P(\ln X > 8,517) | tire o logaritmo dos dois lados
z = \frac{8,517 - 7,6}{0,8} = \frac{0,917}{0,8} \approx 1,15 | o escore z, no mundo dos logaritmos
1 - \Phi(1,15) \approx 1 - 0,874 = 0,126 | a área à direita
```

Mais de **65%** da cidade ganha menos que a média. Quando alguém disser “a renda média é 2 750”, pergunte pela [mediana](/conceitos/mediana).

```conta
De onde vem o 65%
\ln(\text{média}) = 7,92 | a média, no mundo dos logaritmos
z = \frac{7,92 - 7,6}{0,8} = 0,4 | acima do centro da normal
\Phi(0,4) \approx 0,655 | a fração que ganha menos que a média
```

## A regra dos desvios vira multiplicação

Na normal: 68% entre $\mu - \sigma$ e $\mu + \sigma$. Na log-normal: 68% entre

$$
\frac{\text{mediana}}{e^{\sigma}} \quad\text{e}\quad \text{mediana} \cdot e^{\sigma}
$$

O motivo: $e^{\mu \pm \sigma} = e^{\mu} \cdot e^{\pm\sigma}$, e somar no expoente é multiplicar fora dele. No exemplo, $e^{0,8} \approx 2{,}2255$: $2\,000 \div 2{,}2255 \approx 900$ e $2\,000 \cdot 2{,}2255 \approx 4\,450$ reais. Em vez de “mais ou menos”, diga “**vezes ou dividido por**”.

## Onde aparece

Renda (menos a dos muito ricos), preço de imóveis, tamanho de arquivos, tempo de resposta de servidores, concentração de poluentes, duração de conversas.

> [!sim] O teste do logaritmo
>
> Seus dados são positivos e tortos para a direita? Tire o logaritmo de tudo e faça o histograma de novo. Se virar um sino, é log-normal, e toda a teoria da normal volta a valer, no mundo dos logaritmos.

> [!atencao] Voltar da média do log não dá a média
>
> $e^{\text{média dos logs}}$ é a **mediana** (e a [média geométrica](/conceitos/medias-geometrica-e-harmonica)), e não a média. Falta o $\frac{\sigma^2}{2}$. É a [desigualdade de Jensen](/conceitos/esperanca-de-uma-funcao).

## Treine

**1.** $\ln X$ é normal com média 0 e desvio 1. Mediana e média de $X$?

> [!resposta] Ver a resposta
>
> Mediana: $e^{\mu} = e^0 = 1$.
>
> $$
> E(X) = e^{0 + 1^2/2} = e^{0,5} \approx 1{,}65
> $$

**2.** O tempo de resposta tem mediana 100 ms e $\sigma = 0{,}5$. Percentil 97,5?

> [!resposta] Ver a resposta
>
> O percentil 97,5 da normal está a $1{,}96$ desvio. No logaritmo: $1{,}96 \cdot 0{,}5 = 0{,}98$.
>
> De volta, somar vira multiplicar:
>
> $$
> 100 \cdot e^{0,98} \approx 100 \cdot 2{,}664 = 266 \text{ ms}
> $$

**3.** O produto de duas log-normais independentes é o quê?

> [!resposta] Ver a resposta
>
> Log-normal: os logaritmos somam, e soma de normais é normal.
