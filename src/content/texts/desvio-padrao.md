> [!definicao]
>
> O **desvio padrão** é a raiz quadrada da [variância](/conceitos/variancia):

$$
\sigma = \sqrt{\frac{\sum(x_i - \mu)^2}{N}} \qquad s = \sqrt{\frac{\sum(x_i - \bar{x})^2}{n - 1}}
$$

> [!analogia] O ônibus de confiança
>
> A linha A demora 30 minutos, com desvio de 2. A linha B demora 28, com desvio de 12. Entrevista de emprego às 9h: qual você pega? A **A**. A B é mais rápida na média, e um dia desses leva 50 minutos. O desvio padrão mede o quanto dá para **confiar** na média.

```figura
titulo: Mesma média, confiança diferente
plano: -3 63 -0.012 0.225
altura: 260
eixos: x
marcas: 10 0
controle: s 2 14 6 1
leitura: desvio {s}: cerca de 68% das viagens entre {30-s} e {30+s} minutos
area verde: 0.3989/s*exp(-((x-30)/s)^2/2) 30-s 30+s
curva verde: 0.3989/s*exp(-((x-30)/s)^2/2) -3 63
segmento lilas: 30 0 30 0.3989/s
```

## Passo a passo

**Amostra: 2, 4, 4, 8, 7.** A variância já saiu: $s^2 = 6$.

### 1. Tire a raiz

$s = \sqrt{6} \approx 2{,}45$

### 2. Leia

os dados ficam em torno de 5, com distância típica de uns 2,5

```conta
Do começo ao fim, com outra amostra: 28, 30, 31, 35
\bar{x} = \frac{124}{4} = 31 | a média dos quatro tempos, em minutos
-3, \quad -1, \quad 0, \quad +4 | os desvios, que somam zero
9 + 1 + 0 + 16 = 26 | os quadrados, somados
s^2 = \frac{26}{3} \approx 8,67 | divida por $4 - 1$: a variância, em minutos ao quadrado
s = \sqrt{8,67} \approx 2,94 | a raiz traz de volta os minutos
```

## O que é “muito”?

O número sozinho não diz. Desvio de 5 cm em alturas é comum. Em parafusos, é um desastre. Compare com:

- **a média**, pelo [coeficiente de variação](/conceitos/coeficiente-de-variacao);
- **o que você precisa**: se o trem sai em 10 minutos, um desvio de 12 é muito;
- **outro grupo** medido do mesmo jeito.

## Quantos cabem

| Até | Em um sino | Em qualquer caso |
| --- | --- | --- |
| $1s$ | 68% | nenhuma garantia |
| $2s$ | 95% | pelo menos 75% |
| $3s$ | 99,7% | pelo menos 89% |

A última coluna é a [desigualdade de Chebyshev](/conceitos/desigualdades-de-markov-e-chebyshev).

> [!atencao] Desvio padrão não é erro padrão
>
> O **desvio** padrão diz quanto as **pessoas** diferem umas das outras, e não diminui com mais dados. O [erro padrão](/conceitos/erro-padrao) diz quanto a **média** pode estar errada, e diminui. Muito gráfico usa um fingindo ser o outro.

## Truque para estimar de cabeça

Com dados em sino e umas 30 medidas, o desvio é mais ou menos **um quarto da amplitude**. Notas de 3 a 9: desvio perto de $1{,}5$. Se a sua conta deu 8, tem erro.

```conta
De onde vem o “um quarto”
\mu - 2\sigma \ \text{ até } \ \mu + 2\sigma | 95% dos dados: com 30 medidas, quase todas
(\mu + 2\sigma) - (\mu - 2\sigma) = 4\sigma | o comprimento dessa faixa é perto da amplitude
\sigma \approx \frac{\text{amplitude}}{4} | divida por 4
\frac{9 - 3}{4} = 1,5 | as notas de 3 a 9
```

## Por que não é a distância média

A média das distâncias é o [desvio médio](/conceitos/amplitude-e-desvio-medio), um pouco **menor**. O desvio padrão eleva, faz a média e tira a raiz, e isso dá mais peso aos distantes. Na amostra acima: distâncias $3, 1, 1, 3, 2$, média 2, contra $2{,}45$.

```conta
Por que a raiz da média dos quadrados é maior
\overline{d^2} - \bar{d}^{\,2} = \text{Var}(d) \ge 0 | o atalho da variância, usado nas distâncias $d$
\overline{d^2} \ge \bar{d}^{\,2} | passe o segundo termo
\sqrt{\overline{d^2}} \ge \bar{d} | tire a raiz: desvio padrão $\ge$ desvio médio
\sqrt{\frac{24}{5}} \approx 2,19 \ge 2 | na amostra, dividindo por 5 nos dois
```

> [!nao] Extremos puxam muito
>
> Um só valor absurdo pode multiplicar o desvio por dez. Se há suspeita, olhe também os [quartis](/conceitos/quartis-e-percentis).

## Treine

**1.** Desvio padrão amostral de 10, 12, 14?

> [!resposta] Ver a resposta
>
> Média 12. Desvios: $-2$, 0 e 2.
>
> $$
> s = \sqrt{\frac{4 + 0 + 4}{3 - 1}} = \sqrt{4} = 2
> $$

**2.** Média 500 g, desvio 4 g, em sino. Que faixa pega 95% dos pacotes?

> [!resposta] Ver a resposta
>
> 95% é a média mais ou menos 2 desvios.
>
> $500 - 2 \cdot 4 = 492$ e $500 + 2 \cdot 4 = 508$.
>
> **De 492 a 508 g.**

**3.** Dois investimentos rendem 10% ao ano em média, com desvios de 2% e 20%. O que muda?

> [!resposta] Ver a resposta
>
> O risco. A um desvio abaixo da média:
>
> $10 - 2 = 8\%$ no primeiro, e $10 - 20 = -10\%$ no segundo.
>
> Um ano assim, ou pior, acontece perto de 16% das vezes.
