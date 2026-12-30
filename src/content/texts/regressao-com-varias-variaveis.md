> [!definicao]
>
> A **regressão linear múltipla** prevê $y$ com várias variáveis:

$$
\hat{y} = b_0 + b_1x_1 + b_2x_2 + \cdots + b_px_p
$$

Os $b$ são os que deixam mínima a soma dos quadrados dos [resíduos](/conceitos/residuos-da-regressao).

> [!analogia] A conta do restaurante
>
> A conta da mesa deu R\$ 200. Quanto foi culpa da bebida e quanto da comida? Com uma mesa só, não dá para saber. Com 50 mesas, umas que beberam muito e comeram pouco, outras ao contrário, dá para **separar** o preço de cada coisa. Se todo mundo sempre pedir um prato com uma bebida, nunca se separa.

```figura
titulo: Duas pistas, um plano
plano: -0.8 7.4 -1.4 7.6
altura: 320
eixos: nenhum
vista: -60 16
controle: b1 0 0.8 0.6 0.1
controle: b2 0 0.8 0.4 0.1
leitura: um a mais na pista x soma {b1}; um a mais na pista y soma {b2}
eixos3 neutro: 4.8 4.8 4.8
superficie verde: 0.3+b1*x+b2*y 0 4 0 4
```

Os eixos do chão ($x$ e $y$) são as duas pistas, e o que sobe ($z$) é a previsão. Com uma variável, o modelo é uma reta. Com duas, é um **plano**. Com mais, é a mesma ideia, sem desenho.

## Ler os coeficientes

**Preço do aluguel (em reais):**

$$
\hat{y} = 300 + 25 \cdot \text{área} + 200 \cdot \text{quartos} - 40 \cdot \text{km}
$$

### 1. Cada metro quadrado

$+25$, **com os mesmos quartos e a mesma distância**

### 2. Cada quilômetro do centro

$-40$, com o resto igual

### 3. Prever: 60 m², 2 quartos, a 5 km

$300 + 1500 + 400 - 200 = 2000$

A expressão entre aspas do passo 1 é a alma do assunto: “**com o resto parado**”. É assim que se desconta uma [variável de confusão](/conceitos/variavel-de-confusao) que foi medida.

> [!atencao] O coeficiente muda quando entra outra variável
>
> Sozinhos, os quartos podem “valer” R\$ 700 cada. Com a área no modelo, caem para 200: a maior parte do efeito era do **tamanho**. Pode até trocar de sinal: com a mesma área, mais quartos são quartos menores.

## Categorias

Tem garagem? Use 1 para sim e 0 para não. O coeficiente é a **diferença** entre os dois grupos. Para “bairro” com 4 opções, use **três** colunas de 0 ou 1. A que ficou de fora vira a base de comparação.

## Quando as pistas são iguais

Altura em cm **e** altura em polegadas no mesmo modelo: impossível dividir o crédito. É a **colinearidade**. Se forem quase iguais, o modelo ainda prevê bem, mas os coeficientes ficam malucos: um $+900$, outro $-870$. Tire uma das duas ou use uma [penalização](/conceitos/regularizacao-de-minimos-quadrados).

## O coeficiente é de verdade?

O programa mostra cada $b$ com o seu [erro padrão](/conceitos/erro-padrao). Divida:

$$
t = \frac{b}{EP(b)}
$$

Se $|t| > 2$, mais ou menos, é difícil ser só acaso. No aluguel, $b = 25$ com erro 4 dá $t = 6{,}25$: convincente. Quartos, 200 com erro 150: $t = 1{,}33$, ainda em dúvida.

Para testar **o modelo inteiro**, usa-se a [distribuição F](/conceitos/distribuicao-f).

> [!sim] As contas, em uma linha
>
> Com matrizes: $\vec{b} = (X^TX)^{-1}X^T\vec{y}$. É a mesma [equação normal](/conceitos/minimos-quadrados) da Álgebra Linear, com uma coluna por variável.

> [!nao] Quantas variáveis cabem?
>
> Regra de bolso: pelo menos 10 a 20 observações por variável. Com menos, o modelo decora os dados e erra nos próximos.

## Treine

**1.** No aluguel, 80 m², 3 quartos, a 10 km?

> [!resposta] Ver a resposta
>
> $300 + 2000 + 600 - 400 = 2500$.

**2.** Colocar garagem somou $+150$. O que quer dizer?

> [!resposta] Ver a resposta
>
> Com o resto igual, ter garagem aumenta o aluguel em 150, em média.

**3.** $b = 12$ com erro padrão 10. Convence?

> [!resposta] Ver a resposta
>
> Não: $t = 1{,}2$.
