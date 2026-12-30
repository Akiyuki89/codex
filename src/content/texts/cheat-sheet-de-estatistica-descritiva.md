> [!definicao]
>
> Descrever um conjunto de dados é responder: onde fica o **centro**, quanto ele se **espalha**, que **formato** tem e se há alguém **de fora**.

> [!analogia] O retrato falado
>
> “Era alto, magro, cabelo comprido, com uma cicatriz.” Quatro traços e você reconhece a pessoa no meio da multidão. Centro, espalhamento, formato e atípicos são o retrato falado dos dados.

```figura
titulo: As medidas no mesmo desenho
plano: -0.5 20.5 -0.045 0.16
altura: 280
eixos: x
marcas: 5 0
controle: s 0.3 0.7 0.5 0.1
leitura: mediana 7, média {7*exp(s^2/2)}, desvio {7*exp(s^2/2)*raiz(exp(s^2)-1)}
curva neutro: 0.3989/(x*s)*exp(-(ln(x/7)/s)^2/2) 0.05 20.5
retangulo verde: 7*exp(-0.6745*s) -0.038 7*exp(0.6745*s)-7*exp(-0.6745*s) 0.016
segmento lilas: 7 -0.038 7 0.3989/(7*s)
segmento ambar: 7*exp(s^2/2) 0 7*exp(s^2/2) 0.13 | média @ 7*exp(s^2/2)+1.8 0.135
```

## Um exemplo inteiro

**Dados: 2, 3, 3, 5, 6, 7, 16.**

| Medida | Conta | Valor |
| --- | --- | --- |
| [média](/conceitos/media-aritmetica) | $\frac{42}{7}$ | 6 |
| [mediana](/conceitos/mediana) | o 4º | 5 |
| [moda](/conceitos/moda-estatistica) | repete | 3 |
| amplitude | $16 - 2$ | 14 |
| [variância](/conceitos/variancia) | $\frac{136}{6}$ | 22,7 |
| [desvio](/conceitos/desvio-padrao) | raiz | 4,76 |
| [$Q_1$, $Q_3$](/conceitos/quartis-e-percentis) | 2º e 6º | 3 e 7 |
| IQR | $7 - 3$ | 4 |
| [CV](/conceitos/coeficiente-de-variacao) | $\frac{4{,}76}{6}$ | 79% |

**Cercas:** $3 - 6 = -3$ e $7 + 6 = 13$. O **16 é atípico**. Média maior que mediana: cauda para a direita.

## As fórmulas

$$
\bar{x} = \frac{\sum x_i}{n} \qquad s = \sqrt{\frac{\sum(x_i - \bar{x})^2}{n - 1}}
$$

$$
z = \frac{x - \bar{x}}{s} \qquad CV = \frac{s}{\bar{x}}
$$

$$
\text{cercas: } Q_1 - 1{,}5\,\text{IQR} \;\text{ e }\; Q_3 + 1{,}5\,\text{IQR}
$$

## Quem combina com quem

| Dados | Centro | Espalhamento |
| --- | --- | --- |
| em sino | média | desvio padrão |
| tortos | mediana | IQR |
| categorias | moda | porcentagens |
| taxas | geométrica | desvio do log |

## Mudou a escala

$y = ax + b$: a média vira $a\bar{x} + b$, o desvio vira $|a|s$, e o $z$ não muda (se $a > 0$).

> [!atencao] Os cinco tropeços
>
> Esquecer de ordenar antes da mediana. Dividir por $n$ em vez de $n - 1$ na amostra. Apagar atípicos sem investigar. Dar a média sem o desvio. Confundir desvio padrão com erro padrão.

> [!sim] Uma frase que diz tudo
>
> “O tempo mediano foi 12 minutos (metade central entre 9 e 16), com cauda para a direita e um caso de 32.” Centro, espalhamento, formato e atípico em uma linha.

## Treine

**1.** Dados: 4, 8, 6, 2, 10. Média, mediana e desvio?

> [!resposta] Ver a resposta
>
> $6$, $6$ e $\sqrt{\frac{40}{4}} \approx 3{,}16$.

**2.** Média 50, mediana 38, $Q_1 = 30$, $Q_3 = 55$. Que medidas usar?

> [!resposta] Ver a resposta
>
> Mediana e IQR: os dados são tortos.

**3.** $x = 90$, média 70, desvio 10. É comum?

> [!resposta] Ver a resposta
>
> $z = 2$: em um sino, só 2,3% passam disso.
