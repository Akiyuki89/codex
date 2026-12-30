> [!definicao]
>
> Todas as **distribuições** do módulo, para consulta rápida.

> [!analogia] A árvore da família
>
> Elas não são desconhecidas umas das outras. A Bernoulli é a avó. Repetida, vira binomial. Esperada, vira geométrica. A Poisson é a binomial com pressa. E, no fim, quase todas envelhecem do mesmo jeito: ficam **normais**.

```figura
titulo: Todas caminham para o sino
plano: -0.9 30.9 -0.02 0.3
altura: 260
eixos: x
marcas: 5 0
controle: m 2 20 3 1
leitura: Poisson com média {m} e a normal de mesma média e desvio
retangulos verde: exp(-m)*m^x/fat(x) -0.5 30.5 31 0.5
curva lilas: 0.3989/raiz(m)*exp(-(x-m)^2/(2*m)) 0 30.9
```

## Discretas

A fórmula é a de $P(X = k)$.

| Nome | Fórmula e média |
| --- | --- |
| [Bernoulli](/conceitos/distribuicao-de-bernoulli) | $p$ e $q$; média $p$ |
| [Binomial](/conceitos/distribuicao-binomial) | $\binom{n}{k}p^kq^{n-k}$; média $np$ |
| [Geométrica](/conceitos/distribuicao-geometrica) | $q^{k-1}p$; média $\frac{1}{p}$ |
| [Poisson](/conceitos/distribuicao-de-poisson) | $\frac{e^{-\lambda}\lambda^k}{k!}$; média $\lambda$ |
| [Uniforme](/conceitos/distribuicao-uniforme-discreta) | $\frac{1}{n}$; média $\frac{a+b}{2}$ |

Aqui $q = 1 - p$. A [binomial negativa](/conceitos/distribuicao-binomial-negativa), com média $\frac{r}{p}$:

$$
P(X = k) = \binom{k-1}{r-1}p^rq^{k-r}
$$

A [hipergeométrica](/conceitos/distribuicao-hipergeometrica) tem fórmula mais larga:

$$
P(X = k) = \frac{\binom{K}{k}\binom{N-K}{n-k}}{\binom{N}{n}} \qquad E(X) = \frac{nK}{N}
$$

**Variâncias:** Bernoulli $pq$, binomial $npq$, geométrica $\frac{q}{p^2}$, binomial negativa $\frac{rq}{p^2}$, Poisson $\lambda$, uniforme $\frac{n^2-1}{12}$.

## Contínuas

| Nome | Densidade | Média |
| --- | --- | --- |
| [Uniforme](/conceitos/distribuicao-uniforme-continua) | $\frac{1}{b-a}$ | $\frac{a+b}{2}$ |
| [Exponencial](/conceitos/distribuicao-exponencial) | $\lambda e^{-\lambda x}$ | $\frac{1}{\lambda}$ |
| [Normal](/conceitos/distribuicao-normal) | $\propto e^{-z^2/2}$ | $\mu$ |

O sinal $\propto$ quer dizer “proporcional a”: falta só a constante que faz a área dar 1.

A [gama](/conceitos/distribuicao-gama), com média $\frac{k}{\lambda}$, tem densidade $\propto x^{k-1}e^{-\lambda x}$. A [beta](/conceitos/distribuicao-beta), com média $\frac{a}{a+b}$, tem $\propto x^{a-1}(1-x)^{b-1}$.

**Variâncias:** uniforme $\frac{(b-a)^2}{12}$, exponencial $\frac{1}{\lambda^2}$, gama $\frac{k}{\lambda^2}$, normal $\sigma^2$.

**Pela chance de passar de $x$:** [Weibull](/conceitos/distribuicao-de-weibull) $e^{-(x/\lambda)^k}$, [Pareto](/conceitos/distribuicao-de-pareto) $\left(\frac{m}{x}\right)^\alpha$.

## As três de teste

| Nome | O que é | Para |
| --- | --- | --- |
| [Qui-quadrado](/conceitos/distribuicao-qui-quadrado) | $\sum Z^2$ | contagens |
| [t](/conceitos/distribuicao-t-de-student) | $Z$ com $s$ no lugar de $\sigma$ | médias |
| [F](/conceitos/distribuicao-f) | razão de variâncias | grupos |

## Quem vira quem

- Binomial, $n$ grande e $p$ pequeno $\to$ Poisson com $\lambda = np$.
- Binomial, $n$ grande $\to$ [normal](/conceitos/aproximar-a-binomial-pela-normal).
- Poisson, $\lambda$ grande $\to$ normal com desvio $\sqrt{\lambda}$.
- Soma de $k$ exponenciais $=$ gama.
- t com muitos graus $\to$ normal.
- Hipergeométrica, população enorme $\to$ binomial.

## Os números da normal

| No meio | $z$ |
| --- | --- |
| 68% | 1 |
| 90% | 1,645 |
| 95% | 1,96 |
| 99% | 2,576 |

> [!atencao] Confira a convenção
>
> Geométrica que começa em 0 ou em 1? Gama com taxa ou com escala? $N(\mu, \sigma^2)$ com variância ou desvio? Livros e programas discordam, e metade dos erros mora aí.

## Treine

**1.** Média 9 e desvio 3 em contagens por hora. Que distribuição combina?

> [!resposta] Ver a resposta
>
> Poisson: variância $9$, igual à média.

**2.** Binomial com $n = 1000$ e $p = 0{,}003$. Aproxime a chance de zero.

> [!resposta] Ver a resposta
>
> Poisson com $\lambda = 3$: $e^{-3} \approx 5\%$.

**3.** Exponencial com média 4. Desvio?

> [!resposta] Ver a resposta
>
> 4: é sempre igual à média.
