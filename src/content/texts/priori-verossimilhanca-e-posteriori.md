> [!definicao]
>
> As três peças da atualização bayesiana:

$$
\underbrace{P(\theta \mid x)}_{\text{posteriori}} \;\propto\; \underbrace{P(x \mid \theta)}_{\text{verossimilhança}} \cdot \underbrace{P(\theta)}_{\text{priori}}
$$

O sinal $\propto$ quer dizer “proporcional a”: falta dividir pela soma, para dar 1.

> [!analogia] Onde está o gato?
>
> De manhã, você acha que o gato está na sala (60%), na cozinha (30%) ou no quarto (10%): é a **priori**. Ouve um barulho de panela. Esse barulho é provável se ele está na cozinha e quase impossível no quarto: é a **verossimilhança**. Junte os dois: agora ele está quase certamente na cozinha. É a **posteriori**.

```figura
titulo: A posteriori fica entre as duas
plano: -5.2 9.2 -0.06 1.02
altura: 270
eixos: x
marcas: 1 0
controle: n 1 20 2 1
leitura: priori em 0 (desvio 1,5), {n} dados com média 4 (desvio 3): posteriori em {4*n/9/(1/2.25+n/9)}
curva neutro: 0.3989/1.5*exp(-(x/1.5)^2/2)
curva ambar: 0.3989*raiz(n)/3*exp(-n*((x-4)/3)^2/2)
curva verde: 0.3989*raiz(1/2.25+n/9)*exp(-(1/2.25+n/9)*(x-4*n/9/(1/2.25+n/9))^2/2)
texto neutro: -2.7 0.36 | priori
texto ambar: 7.2 0.36 | dados
```

## Passo a passo: o gato

| Lugar | Antes | Som | Produto | Depois |
| --- | --- | --- | --- | --- |
| sala | 0,6 | 0,1 | 0,06 | 22% |
| cozinha | 0,3 | 0,7 | 0,21 | 77% |
| quarto | 0,1 | 0,02 | 0,002 | 1% |

### 1. Multiplique linha por linha

a coluna “produto”

### 2. Some

$0{,}272$

### 3. Divida cada um pela soma

$\frac{0{,}21}{0{,}272} \approx 77\%$

```conta
A tabela, linha por linha
0,6 \cdot 0,1 = 0,06 | sala: provável antes, mas o som não combina
0,3 \cdot 0,7 = 0,21 | cozinha: o som combina muito
0,1 \cdot 0,02 = 0,002 | quarto: nem uma coisa nem outra
0,06 + 0,21 + 0,002 = 0,272 | a chance de ouvir a panela, no total
\frac{0,06}{0,272} \approx 0,22 \quad \frac{0,21}{0,272} \approx 0,77 \quad \frac{0,002}{0,272} \approx 0,01 | divididos pela soma, dão 1
```

A coluna “som” **não soma 1**, e nem precisa: são chances de ouvir a panela em situações diferentes.

## Normal com normal: a média das certezas

Se a priori é [normal](/conceitos/distribuicao-normal) e os dados também, chame de **precisão** o inverso da variância. A posteriori é uma [média ponderada](/conceitos/media-ponderada):

$$
\text{média nova} = \frac{\text{prec}_0 \cdot \mu_0 + \text{prec}_d \cdot \bar{x}}{\text{prec}_0 + \text{prec}_d}
$$

```conta
De onde vem a média ponderada
e^{-\frac{1}{2}p_0(\theta - \mu_0)^2} \cdot e^{-\frac{1}{2}p_d(\theta - \bar{x})^2} | priori vezes verossimilhança; $p_0$ e $p_d$ são as precisões
Q = p_0(\theta - \mu_0)^2 + p_d(\theta - \bar{x})^2 | expoentes somam; o topo é onde $Q$ é mínimo
2p_0(\theta - \mu_0) + 2p_d(\theta - \bar{x}) = 0 | derive em $\theta$ e iguale a zero
(p_0 + p_d)\,\theta = p_0\mu_0 + p_d\bar{x} | junte os $\theta$
\theta = \frac{p_0\mu_0 + p_d\bar{x}}{p_0 + p_d} | a média nova; e o número que multiplica $\theta^2$ é $p_0 + p_d$
```

```conta
O GPS, em uma rua reta
\mu_0 = 100 \text{ m}, \ \text{desvio } 10 \Rightarrow p_0 = \frac{1}{100} = 0,01 | a previsão, pelo movimento
\bar{x} = 110 \text{ m}, \ \text{desvio } 5 \Rightarrow p_d = \frac{1}{25} = 0,04 | o satélite, mais preciso
\frac{0,01 \cdot 100 + 0,04 \cdot 110}{0,01 + 0,04} = \frac{5,4}{0,05} = 108 | mais perto do satélite
\sqrt{\frac{1}{0,05}} = \sqrt{20} \approx 4,5 | o desvio novo: menor que os dois
```

E as precisões **somam**: depois dos dados, você sempre fica mais certo. É a conta que o GPS do celular faz várias vezes por segundo, ao misturar a previsão com o sinal do satélite (filtro de Kalman).

## Que priori usar?

- **Vaga:** quase plana. “Não sei nada.” Os dados mandam.
- **Fraca:** descarta absurdos. “A altura está entre 1 e 2,5 m.”
- **Forte:** vem de estudos anteriores.

A fraca costuma ser a melhor escolha: com poucos dados, segura exageros, e com muitos, some.

> [!atencao] Priori plana não é neutra
>
> “Uniforme entre 0 e 1” para uma chance **não** é uniforme para as [odds](/conceitos/chance-e-odds). Não existe “não sei nada” para todas as escalas ao mesmo tempo.

> [!sim] Teste a sensibilidade
>
> Refaça a conta com duas ou três prioris razoáveis. Se a conclusão não muda, ótimo. Se muda, seus dados ainda são fracos, e o leitor precisa saber.

## Conjugadas: contas de cabeça

Alguns pares combinam tão bem que a posteriori é da **mesma família** da priori:

| Dados | Priori |
| --- | --- |
| sim ou não | [beta](/conceitos/atualizar-uma-taxa-com-a-beta) |
| contagens (Poisson) | [gama](/conceitos/distribuicao-gama) |
| medidas (normal) | normal |

> [!nao] A ponte com o aprendizado de máquina
>
> O ponto mais alto da posteriori (MAP) com priori normal é exatamente a [regularização](/conceitos/regularizacao-de-minimos-quadrados) ridge. “Penalizar coeficientes grandes” é dizer “eu acreditava que eles eram pequenos”.

## Treine

**1.** Priori: 0,5 e 0,5. Verossimilhanças: 0,8 e 0,2. Posteriori?

> [!resposta] Ver a resposta
>
> Produtos: $0{,}5 \cdot 0{,}8 = 0{,}4$ e $0{,}5 \cdot 0{,}2 = 0{,}1$. Soma: $0{,}5$.
>
> $$
> \frac{0{,}4}{0{,}5} = 80\% \qquad \frac{0{,}1}{0{,}5} = 20\%
> $$

**2.** Priori 0,9 e 0,1, com as mesmas verossimilhanças.

> [!resposta] Ver a resposta
>
> Produtos: $0{,}9 \cdot 0{,}8 = 0{,}72$ e $0{,}1 \cdot 0{,}2 = 0{,}02$. Soma: $0{,}74$.
>
> $$
> \frac{0{,}72}{0{,}74} \approx 97{,}3\%
> $$
>
> E 2,7% para a outra.

**3.** Priori com média 10 e precisão 1; dados com média 20 e precisão 4. Posteriori?

> [!resposta] Ver a resposta
>
> $$
> \frac{1 \cdot 10 + 4 \cdot 20}{1 + 4} = \frac{90}{5} = 18
> $$
>
> Precisão $1 + 4 = 5$, ou seja, desvio $\frac{1}{\sqrt{5}} \approx 0{,}45$.
