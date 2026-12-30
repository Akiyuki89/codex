> [!definicao]
>
> Em $n$ tentativas independentes com chance $p$, o número de sucessos $X$ tem distribuição **binomial**:

$$
P(X = k) = \binom{n}{k}p^k(1-p)^{n-k}
$$

$$
E(X) = np \qquad \text{Var}(X) = np(1-p)
$$

> [!analogia] A prova no chute
>
> São 10 questões de 4 alternativas, e você não estudou. Acertar **exatamente 3** pode acontecer de muitos jeitos: as três primeiras, as três últimas, uma aqui e duas ali. Cada jeito tem a mesma chance. A binomial faz duas contas: a chance de **um** jeito, vezes **quantos** jeitos existem.

```figura
titulo: Mexa em n e em p
plano: -0.9 20.9 -0.03 0.44
altura: 270
eixos: x
marcas: 2 0
controle: n 1 20 10 1
controle: p 0.05 0.95 0.25 0.05
leitura: média {n*p}, desvio {raiz(n*p*(1-p))}
retangulos verde: fat(n)/(fat(x)*fat(n-x))*p^x*(1-p)^(n-x) -0.5 n+0.5 n+1 0.5
segmento ambar: n*p 0 n*p 0.4
```

## De onde sai a fórmula

**3 acertos em 10, com $p = \frac{1}{4}$.**

### 1. Uma ordem qualquer

AAAEEEEEEE: $0{,}25^3 \cdot 0{,}75^7 \approx 0{,}00209$

### 2. Quantas ordens?

[combinações](/conceitos/combinacao): $\binom{10}{3} = 120$

### 3. Multiplique

$120 \cdot 0{,}00209 \approx 25\%$

## Os quatro testes

É binomial se responder **sim** a tudo:

1. O número de tentativas é **fixo**?
2. Cada uma só dá **certo ou errado**?
3. A chance é **a mesma** em todas?
4. São **independentes**?

| Situação | Binomial? |
| --- | --- |
| caras em 20 lançamentos | sim |
| ases em 5 cartas | não, sem devolver |
| lançamentos até a 1ª cara | não, $n$ não é fixo |
| dias de chuva em junho | não, um dia puxa o outro |

## Somar vários valores

**Um voo de 100 lugares vende 105 passagens. Cada passageiro falta com 8% de chance. Alguém fica de fora?** Sobra gente se faltarem 4 ou menos. $X$ = faltas, binomial com $n = 105$ e $p = 0{,}08$:

$$
P(X \le 4) = P(0) + P(1) + P(2) + P(3) + P(4) \approx 7{,}1\%
$$

A média de faltas é $8{,}4$. Em 93% dos voos, vender a mais dá certo. Nos outros, alguém reclama no balcão.

> [!atencao] “Exatamente” e “pelo menos”
>
> $P(X = 3)$ é uma barra. $P(X \ge 3)$ são várias. Para “pelo menos 1”, vá [pelo contrário](/conceitos/probabilidade-de-pelo-menos-um): $1 - (1-p)^n$.

> [!sim] Média sem fórmula
>
> $X$ é a soma de $n$ [Bernoullis](/conceitos/distribuicao-de-bernoulli), cada uma com média $p$ e variância $p(1-p)$. Some: $np$ e $np(1-p)$. É tudo.

## Treine

**1.** Oito moedas: chance de exatamente 4 caras?

> [!resposta] Ver a resposta
>
> $\frac{\binom{8}{4}}{2^8} = \frac{70}{256} \approx 27{,}3\%$.

**2.** 5% das peças têm defeito. Em 20, chance de nenhuma ter?

> [!resposta] Ver a resposta
>
> $0{,}95^{20} \approx 35{,}8\%$.

**3.** Em 200 tentativas com $p = 0{,}1$, média e desvio?

> [!resposta] Ver a resposta
>
> $20$ e $\sqrt{18} \approx 4{,}24$.
