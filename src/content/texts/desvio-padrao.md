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

## Por que não é a distância média

A média das distâncias é o [desvio médio](/conceitos/amplitude-e-desvio-medio), um pouco **menor**. O desvio padrão eleva, faz a média e tira a raiz, e isso dá mais peso aos distantes. Na amostra acima: distâncias $3, 1, 1, 3, 2$, média 2, contra $2{,}45$.

> [!nao] Extremos puxam muito
>
> Um só valor absurdo pode multiplicar o desvio por dez. Se há suspeita, olhe também os [quartis](/conceitos/quartis-e-percentis).

## Treine

**1.** Desvio padrão amostral de 10, 12, 14?

> [!resposta] Ver a resposta
>
> $\sqrt{\frac{4 + 0 + 4}{2}} = 2$.

**2.** Média 500 g, desvio 4 g, em sino. Que faixa pega 95% dos pacotes?

> [!resposta] Ver a resposta
>
> De 492 a 508 g.

**3.** Dois investimentos rendem 10% ao ano em média, com desvios de 2% e 20%. O que muda?

> [!resposta] Ver a resposta
>
> O risco: o segundo pode facilmente ter ano de $-10\%$.
