> [!definicao]
>
> A **regressão logística** calcula a probabilidade de “sim” com uma curva em S:

$$
p = \frac{1}{1 + e^{-(a + bx)}} \qquad \Longleftrightarrow \qquad \ln\frac{p}{1-p} = a + bx
$$

> [!analogia] O interruptor emperrado
>
> Um interruptor comum está apagado ou aceso. Este, de tão velho, às vezes acende com pouca força, às vezes só com muita. Com pouquíssima força, quase nunca. Com muita, quase sempre. No meio, é na sorte. O desenho da chance, conforme a força, é um **S** deitado.

```figura
titulo: O S que transforma número em chance
plano: -0.4 10.4 -0.15 1.15
altura: 260
marcas: 1 0.5
controle: b 0.4 3 1.2 0.2
controle: m 2 8 5 0.5
leitura: metade em {m} horas; cada hora a mais multiplica as odds por {exp(b)}
curva verde: 1/(1+exp(-b*(x-m))) 0 10.4
tracejado neutro: 0 0.5 m 0.5
ponto ambar: m 0.5
ponto erro: 1 0
ponto erro: 2 0
ponto erro: 2.8 0
ponto erro: 4.4 0
ponto erro: 5.4 0
ponto lilas: 3.7 1
ponto lilas: 5 1
ponto lilas: 6.2 1
ponto lilas: 7.4 1
ponto lilas: 8.8 1
```

## Por que não uma reta

Se “passou” é 1 e “não passou” é 0, a reta prevê $1{,}3$ para quem estuda muito e $-0{,}2$ para quem não estuda. Chance de 130% não existe. O S fica preso entre 0 e 1.

```conta
Da curva ao logaritmo das odds
p = \frac{1}{1 + e^{-z}}, \quad z = a + bx | a curva em S
\frac{1}{p} = 1 + e^{-z} | inverta os dois lados
\frac{1 - p}{p} = e^{-z} | tire 1: $\frac{1}{p} - 1 = \frac{1-p}{p}$
\frac{p}{1 - p} = e^{z} | inverta de novo: são as odds
\ln\frac{p}{1-p} = a + bx | logaritmo dos dois lados: uma reta
```

## Passo a passo

**Modelo da aprovação: $a = -6$, $b = 1{,}2$ por hora de estudo.**

### 1. Quem estuda 6 horas

$a + bx = -6 + 7{,}2 = 1{,}2$

### 2. Na curva

$p = \frac{1}{1 + e^{-1,2}} \approx 76{,}9\%$

### 3. O ponto de 50%

$x = -\frac{a}{b} = 5$ horas

### 4. O efeito de uma hora

as odds multiplicam por $e^{1,2} \approx 3{,}32$

```conta
Os passos 2, 3 e 4 abertos
e^{-1,2} \approx 0,301 | primeiro a exponencial
p = \frac{1}{1 + 0,301} = \frac{1}{1,301} \approx 0,769 | a chance com 6 horas
p = 0,5 \Rightarrow \ln\frac{0,5}{0,5} = \ln 1 = 0 | no meio, o logit é zero
-6 + 1,2x = 0 \Rightarrow x = \frac{6}{1,2} = 5 | o ponto de 50%
\frac{e^{a + b(x+1)}}{e^{a + bx}} = e^{b} | odds com uma hora a mais, sobre as de antes: o resto cancela
e^{1,2} \approx 3,32 | o multiplicador das odds
```

## Os três jeitos de dizer a mesma coisa

| Chance | [Odds](/conceitos/chance-e-odds) | Logit |
| --- | --- | --- |
| 10% | 0,11 | $-2{,}2$ |
| 50% | 1 | 0 |
| 76,9% | 3,32 | 1,2 |
| 90% | 9 | $2{,}2$ |

A chance vai de 0 a 1. As odds, de 0 a infinito. O **logit**, de $-\infty$ a $+\infty$, e aí sim uma reta cabe.

> [!atencao] $e^b$ multiplica odds, e não chances
>
> De 5 para 6 horas, a chance vai de 50% para 76,9%: **não** triplicou. Quem triplicou foram as odds, de 1 para 3,32. E de 9 para 10 horas a chance mal se mexe: de 99,2% para 99,8%. Perto das pontas, o S é quase plano.

## De onde saem a e b

Mínimos quadrados não é o melhor aqui. Usa-se a [máxima verossimilhança](/conceitos/maxima-verossimilhanca-em-formulas): os valores que tornam os “sim” e “não” observados **mais prováveis**. Não há fórmula fechada, e o computador vai subindo o morro até o topo.

```conta
Comparar dois modelos com dois alunos
\text{6 horas: passou} \qquad \text{4 horas: não passou} | os dados
a = -6, \ b = 1,2:\quad 0,769 \cdot (1 - 0,231) \approx 0,59 | chance de acontecer exatamente isso
a = -3, \ b = 0,6:\quad 0,646 \cdot (1 - 0,354) \approx 0,42 | com uma curva menos inclinada
0,59 > 0,42 | o primeiro explica melhor: é o que a verossimilhança escolhe
```

> [!sim] Regra rápida
>
> Perto do meio, cada unidade de $x$ muda a chance em no máximo $\frac{b}{4}$. Com $b = 1{,}2$: até 30 pontos por hora. É a [derivada](/conceitos/o-que-e-a-derivada) do S no ponto mais inclinado.

```conta
De onde vem o $\frac{b}{4}$
p = (1 + e^{-z})^{-1} | a curva, escrita como potência
\frac{dp}{dx} = b\,\frac{e^{-z}}{(1 + e^{-z})^2} | regra da cadeia; $\frac{dz}{dx} = b$
= b\,p(1 - p) | $\frac{1}{1 + e^{-z}} = p$ e $\frac{e^{-z}}{1 + e^{-z}} = 1 - p$
p(1-p) \le 0,5 \cdot 0,5 = \frac{1}{4} | o produto é maior no meio
\frac{dp}{dx} \le \frac{b}{4} = \frac{1,2}{4} = 0,30 | até 30 pontos por hora
```

> [!nao] Separação perfeita
>
> Se todos com mais de 5 horas passaram e todos com menos não, o S quer virar um degrau, e $b$ vai para infinito. O programa reclama. É preciso mais dados ou uma penalização.

## Treine

**1.** $a = -2$, $b = 0{,}5$, $x = 4$. A chance?

> [!resposta] Ver a resposta
>
> Logit: $-2 + 0{,}5 \cdot 4 = 0$.
>
> $$
> p = \frac{1}{1 + e^0} = \frac{1}{2} = 50\%
> $$

**2.** $b = 0{,}69$. O que uma unidade a mais faz com as odds?

> [!resposta] Ver a resposta
>
> Dobra: $e^{0,69} \approx 2$.

**3.** E se $b$ for negativo?

> [!resposta] Ver a resposta
>
> O S desce: mais $x$, menos chance.
>
> Com $b = -0{,}69$, $e^{-0,69} \approx 0,5$: cada unidade corta as odds pela metade.
