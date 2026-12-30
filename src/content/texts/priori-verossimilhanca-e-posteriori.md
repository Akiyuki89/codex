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

| Lugar | Antes | Barulho | Produto | Depois |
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

A coluna “barulho” **não soma 1**, e nem precisa: são chances do barulho em situações diferentes.

## Normal com normal: a média das certezas

Se a priori é [normal](/conceitos/distribuicao-normal) e os dados também, chame de **precisão** o inverso da variância. A posteriori é uma [média ponderada](/conceitos/media-ponderada):

$$
\text{média nova} = \frac{\text{prec}_0 \cdot \mu_0 + \text{prec}_d \cdot \bar{x}}{\text{prec}_0 + \text{prec}_d}
$$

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
> 80% e 20%.

**2.** Priori 0,9 e 0,1, com as mesmas verossimilhanças.

> [!resposta] Ver a resposta
>
> $\frac{0{,}72}{0{,}74} \approx 97{,}3\%$ e 2,7%.

**3.** Priori com média 10 e precisão 1; dados com média 20 e precisão 4. Posteriori?

> [!resposta] Ver a resposta
>
> $\frac{10 + 80}{5} = 18$, com precisão 5.
