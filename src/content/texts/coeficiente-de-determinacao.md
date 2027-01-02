> [!definicao]
>
> O **coeficiente de determinação** é a fração da variação de $y$ que o modelo explica:

$$
R^2 = 1 - \frac{\sum(y_i - \hat{y}_i)^2}{\sum(y_i - \bar{y})^2} = 1 - \frac{SQ_{\text{resíduos}}}{SQ_{\text{total}}}
$$

> [!analogia] O palpite preguiçoso
>
> Sem saber nada sobre os alunos, o melhor palpite para qualquer nota é a **média**. Erra bastante. Com as horas de estudo, seu palpite melhora. O R² diz quanto do erro do preguiçoso você eliminou. Zero: não ajudou nada. Um: acerta sempre.

```figura
titulo: O erro da média contra o erro da reta
plano: -0.4 6.4 -0.8 12.6
altura: 290
marcas: 1 2
passo: Chutar sempre a média: soma dos quadrados 34.
segmento ambar: 0 6 6.2 6
segmento erro: 1 3 1 6
segmento erro: 2 5 2 6
segmento erro: 3 4 3 6
segmento erro: 4 8 4 6
segmento erro: 5 10 5 6
ponto lilas: 1 3
ponto lilas: 2 5
ponto lilas: 3 4
ponto lilas: 4 8
ponto lilas: 5 10
passo: Usar a reta: sobram 5,1. Eliminou 85% do erro.
curva verde: 0.9+1.7*x 0 6.2
segmento erro: 1 3 1 2.6
segmento erro: 2 5 2 4.3
segmento erro: 3 4 3 6
segmento erro: 4 8 4 7.7
segmento erro: 5 10 5 9.4
ponto lilas: 1 3
ponto lilas: 2 5
ponto lilas: 3 4
ponto lilas: 4 8
ponto lilas: 5 10
```

## Passo a passo

### 1. Erro de chutar a média

$9 + 1 + 4 + 4 + 16 = 34$

### 2. Erro da reta

$5{,}1$ (dos [resíduos](/conceitos/residuos-da-regressao))

### 3. R²

$1 - \frac{5{,}1}{34} = 0{,}85$

### 4. Confira com o r

$0{,}922^2 \approx 0{,}85$ ✓

As horas de estudo “explicam” 85% da variação das notas. Os outros 15% são sono, sorte, facilidade e o que mais houver.

## A conta fecha

$$
\underbrace{34}_{\text{total}} = \underbrace{28{,}9}_{\text{explicado}} + \underbrace{5{,}1}_{\text{resíduo}}
$$

```conta
Por que a soma fecha
y_i - \bar{y} = (\hat{y}_i - \bar{y}) + e_i | some e tire o previsto
\sum(y_i - \bar{y})^2 = \sum(\hat{y}_i - \bar{y})^2 + 2\sum(\hat{y}_i - \bar{y})e_i + \sum e_i^2 | abra o quadrado
\hat{y}_i - \bar{y} = b(x_i - \bar{x}) | a reta passa pelo ponto das médias
\sum(x_i - \bar{x})e_i = S_{xy} - b\,S_{xx} | pois $e_i = (y_i - \bar{y}) - b(x_i - \bar{x})$
= S_{xy} - S_{xy} = 0 | porque $b = \frac{S_{xy}}{S_{xx}}$: o termo do meio some
\text{total} = \text{explicado} + \text{resíduo} | sobram os dois quadrados
```

```conta
Por que $R^2 = r^2$ na reta simples
\text{explicado} = b^2 S_{xx} | some os quadrados de $b(x_i - \bar{x})$
1,7^2 \cdot 10 = 2,89 \cdot 10 = 28,9 | nos cinco alunos
R^2 = \frac{b^2 S_{xx}}{S_{yy}} = \frac{S_{xy}^2}{S_{xx}S_{yy}} | troque o $b$; um $S_{xx}$ cancela
= r^2 | é o quadrado da fórmula da correlação
\frac{17^2}{10 \cdot 34} = \frac{289}{340} = 0,85 | o mesmo 85%
```

Não é coincidência: é o [teorema de Pitágoras](/conceitos/teorema-de-pitagoras) com três vetores, em que o explicado e o resíduo são perpendiculares.

## O que é um bom R²?

Depende do assunto. Em uma balança, $0{,}99$ é obrigação. Para prever comportamento de pessoas, $0{,}2$ já é útil. Para retorno de ações no dia seguinte, $0{,}02$ valeria uma fortuna.

> [!atencao] R² alto não prova nada disto
>
> Que o modelo está **certo**: uma curva mal ajustada por reta pode ter 0,97. Que $x$ **causa** $y$. Que ele vai **prever bem** dados novos. Para o último, teste em dados que o modelo nunca viu.

## Mais variáveis, sempre mais R²

Junte ao modelo o número do sapato dos alunos. O R² **sobe**, mesmo que um pouquinho: o ajuste sempre acha alguma coincidência. Com $n$ pontos e $n - 1$ variáveis, chega a 1, sem entender nada.

O **R² ajustado** cobra por variável ($p$ é a quantidade delas):

$$
R^2_{aj} = 1 - (1 - R^2)\frac{n - 1}{n - p - 1}
$$

No exemplo: $1 - 0{,}15 \cdot \frac{4}{3} = 0{,}80$.

```conta
De onde vem o ajustado
R^2 = 1 - \frac{SQ_{\text{res}}}{SQ_{\text{total}}} | o comum compara somas
R^2_{aj} = 1 - \frac{SQ_{\text{res}}/(n - p - 1)}{SQ_{\text{total}}/(n - 1)} | o ajustado compara variâncias, com os graus de liberdade
= 1 - (1 - R^2)\frac{n - 1}{n - p - 1} | $\frac{SQ_{\text{res}}}{SQ_{\text{total}}} = 1 - R^2$
1 - 0,15 \cdot \frac{5 - 1}{5 - 1 - 1} = 1 - 0,15 \cdot \frac{4}{3} = 0,80 | cinco alunos, uma variável
```

> [!nao] Pode ser negativo?
>
> Na reta de mínimos quadrados, com os próprios dados, não. Mas avaliando em dados **novos**, sim: o modelo pode ser pior do que chutar a média.

## Treine

**1.** $r = -0{,}7$. Quanto da variação é explicada?

> [!resposta] Ver a resposta
>
> $$
> R^2 = (-0{,}7)^2 = 0{,}49
> $$
>
> **49%.** O sinal some no quadrado.

**2.** Total 200, resíduo 50. $R^2$?

> [!resposta] Ver a resposta
>
> $$
> 1 - \frac{50}{200} = 1 - 0{,}25 = 0{,}75
> $$

**3.** Com $n = 12$, $p = 5$ e $R^2 = 0{,}6$, quanto é o ajustado?

> [!resposta] Ver a resposta
>
> $n - 1 = 11$ e $n - p - 1 = 12 - 5 - 1 = 6$.
>
> $$
> 1 - 0{,}4 \cdot \frac{11}{6} = 1 - 0{,}733 \approx 0{,}27
> $$
>
> De 0,60 para 0,27: o ganho era quase todo ilusão.
