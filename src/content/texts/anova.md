> [!definicao]
>
> A **ANOVA** (análise de variância) testa se as médias de $k$ grupos são todas iguais, comparando dois espalhamentos:

$$
F = \frac{\text{variância entre os grupos}}{\text{variância dentro dos grupos}} = \frac{SQ_{\text{entre}}/(k-1)}{SQ_{\text{dentro}}/(n-k)}
$$

> [!analogia] Três corais
>
> Três corais cantam a mesma música. Os tenores de um soam mais altos que os do outro? Se dentro de cada coral todos cantam **juntinhos**, qualquer diferença entre corais se nota. Se cada um canta em um tom, ninguém consegue comparar nada. A ANOVA pergunta: a distância **entre** os corais é grande perto da bagunça **dentro** deles?

```figura
titulo: Entre e dentro
plano: 0.2 4.2 -0.6 13.6
altura: 280
eixos: nenhum
controle: d 0 3 2 0.5
controle: b 0.5 2 1 0.25
leitura: médias {6-d}, 6 e {6+d}: F = {3*d^2/b^2}. O limite de 5% é 5,14
segmento verde: 0.7 6-d 1.3 6-d
segmento lilas: 1.9 6 2.5 6
segmento ambar: 3.1 6+d 3.7 6+d
ponto verde: 0.8 6-d-b
ponto verde: 1 6-d
ponto verde: 1.2 6-d+b
ponto lilas: 2 6-b
ponto lilas: 2.2 6
ponto lilas: 2.4 6+b
ponto ambar: 3.2 6+d-b
ponto ambar: 3.4 6+d
ponto ambar: 3.6 6+d+b
```

## Passo a passo

**Três adubos, três vasos cada (altura em cm):**

| A | B | C |
| --- | --- | --- |
| 3 | 5 | 7 |
| 4 | 6 | 8 |
| 5 | 7 | 9 |

### 1. Médias

$4, 6, 8$, e a geral é $6$

### 2. Entre

$3 \cdot (4 + 0 + 4) = 24$, com $3 - 1 = 2$ graus: $12$

### 3. Dentro

cada grupo tem soma $2$: total $6$, com $9 - 3 = 6$ graus: $1$

### 4. F

$\frac{12}{1} = 12$

### 5. Compare

limite $5{,}14$: rejeita. Os adubos não são todos iguais

```conta
Entre os grupos
(4 - 6)^2 = 4 \qquad (6 - 6)^2 = 0 \qquad (8 - 6)^2 = 4 | cada média até a média geral
3 \cdot 4 + 3 \cdot 0 + 3 \cdot 4 = 24 | vezes 3, pois cada média representa 3 vasos
\frac{24}{3 - 1} = 12 | dividida pelos graus: a variância entre
```

```conta
Dentro dos grupos
(3-4)^2 + (4-4)^2 + (5-4)^2 = 2 | grupo A, até a própria média
(5-6)^2 + (6-6)^2 + (7-6)^2 = 2 | grupo B
(7-8)^2 + (8-8)^2 + (9-8)^2 = 2 | grupo C
\frac{2 + 2 + 2}{9 - 3} = \frac{6}{6} = 1 | a variância dentro
F = \frac{12}{1} = 12 | entre sobre dentro
```

## Por que analisar variância para comparar médias

Se os grupos são iguais, as médias deles só diferem por acaso, e a variância “entre” estima o **mesmo** $\sigma^2$ que a “dentro”. O F fica perto de 1. Se há diferença real, só a de cima cresce.

A conta fecha: $SQ_{\text{total}} = SQ_{\text{entre}} + SQ_{\text{dentro}}$. Aqui, $30 = 24 + 6$ ✓

```conta
Por que as somas fecham
x - \bar{x} = (x - m) + (m - \bar{x}) | $m$ é a média do grupo: some e tire
(x - \bar{x})^2 = (x-m)^2 + 2(x-m)(m-\bar{x}) + (m-\bar{x})^2 | abra o quadrado
\sum(x - m) = 0 \ \text{ em cada grupo} | desvios somam zero: o termo do meio some
SQ_{\text{total}} = SQ_{\text{dentro}} + SQ_{\text{entre}} | some em todos os dados
9 + 4 + 1 + 1 + 0 + 1 + 1 + 4 + 9 = 30 | os nove vasos, até o 6: é $6 + 24$
```

```conta
Por que “entre” também estima $\sigma^2$
\text{Var}(m) = \frac{\sigma^2}{3} | se os grupos são iguais, as médias só balançam pelo acaso
3 \cdot \text{Var}(m) = \sigma^2 | vezes o tamanho do grupo: volta a $\sigma^2$
F \approx \frac{\sigma^2}{\sigma^2} = 1 | por isso o F fica perto de 1 sem efeito
```

## Por que não testar todos os pares

Com 5 grupos, são 10 pares. A 5% cada, a chance de **algum** alarme falso chega perto de 30% ou 40%. A ANOVA faz **uma** pergunta só.

> [!atencao] O F diz “algum difere”
>
> Falta saber qual. Depois de um F significativo, use as comparações de Tukey ou de [Bonferroni](/conceitos/comparacoes-multiplas). Ou faça antes a pergunta que interessa: “o adubo novo é melhor que o atual?”.

## Condições

### 1. Independência

a mais importante

### 2. Espalhamento parecido nos grupos

até umas 2 vezes de diferença nos desvios, tudo bem; mais que isso, ANOVA de Welch

### 3. Resíduos quase normais

só preocupa com grupos pequenos

> [!sim] Tamanho do efeito
>
> $\eta^2 = \frac{SQ_{\text{entre}}}{SQ_{\text{total}}} = \frac{24}{30} = 80\%$: o adubo “explica” 80% da variação. É o mesmo que o [R²](/conceitos/coeficiente-de-determinacao).

> [!nao] Dois fatores
>
> Adubo **e** luz, ao mesmo tempo? A ANOVA de dois fatores separa o efeito de cada um e ainda mostra a **interação**: talvez o adubo C só funcione com sol.

```conta
Com só A e B, $F = t^2$
t = \frac{4 - 6}{\sqrt{\frac{1}{3} + \frac{1}{3}}} \approx \frac{-2}{0,816} \approx -2,45 | o teste t, com variância 1 nos dois
t^2 = \frac{4}{2/3} = 6 | ao quadrado
F = \frac{3 \cdot (1 + 1)/1}{(2 + 2)/4} = \frac{6}{1} = 6 | a ANOVA, com média geral 5
```

> [!sim] Com dois grupos
>
> A ANOVA dá $F = t^2$, o mesmo resultado do teste t.

## Treine

**1.** Entre: 60, com 3 graus. Dentro: 80, com 16. F?

> [!resposta] Ver a resposta
>
> Entre: $\frac{60}{3} = 20$. Dentro: $\frac{80}{16} = 5$.
>
> $$
> F = \frac{20}{5} = 4
> $$

**2.** Quantos grupos e quantos dados havia?

> [!resposta] Ver a resposta
>
> $k - 1 = 3$, logo $k = 4$ grupos.
>
> $n - k = 16$, logo $n = 16 + 4 = 20$ dados.

**3.** F deu 0,9. O que significa?

> [!resposta] Ver a resposta
>
> Os grupos diferem tanto quanto o acaso daria.
