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

```conta
Por que o coeficiente é o efeito de um a mais
\hat{y}(61) = 300 + 25 \cdot 61 + 400 - 200 = 2\,025 | o mesmo imóvel, com 1 m² a mais
\hat{y}(60) = 300 + 25 \cdot 60 + 400 - 200 = 2\,000 | o do exemplo
2\,025 - 2\,000 = 25 | tudo o que ficou parado cancela: sobra o coeficiente
```

A expressão entre aspas do passo 1 é a alma do assunto: “**com o resto parado**”. É assim que se desconta uma [variável de confusão](/conceitos/variavel-de-confusao) que foi medida.

> [!atencao] O coeficiente muda quando entra outra variável
>
> Sozinhos, os quartos podem “valer” R\$ 700 cada. Com a área no modelo, caem para 200: a maior parte do efeito era do **tamanho**. Pode até trocar de sinal: com a mesma área, mais quartos são quartos menores.

## Achar os coeficientes à mão

Com desvios em relação às médias, derive a soma dos quadrados em $b_1$ e em $b_2$, e iguale a zero. Saem duas equações:

```conta
Quatro observações, duas pistas
x_1: -1, 0, 0, 1 \qquad x_2: -1, -1, 1, 1 | os desvios das pistas
y: -4, -1, 1, 4 | os desvios da resposta
2b_1 + 2b_2 = 8 | soma dos $x_1^2$, soma dos $x_1x_2$ e soma dos $x_1y$
2b_1 + 4b_2 = 10 | soma dos $x_1x_2$, soma dos $x_2^2$ e soma dos $x_2y$
2b_2 = 2 \Rightarrow b_2 = 1 | subtraia a primeira da segunda
2b_1 = 8 - 2 \Rightarrow b_1 = 3 | volte à primeira
\hat{y} = 3x_1 + x_2 | confira o primeiro ponto: $-3 - 1 = -4$
```

```conta
E se só $x_1$ entrasse no modelo?
b = \frac{\sum x_1y}{\sum x_1^2} = \frac{8}{2} = 4 | a reta simples dá 4, e não 3
4 = 3 + 1 | o $x_1$ sozinho levou também o crédito do $x_2$, que anda com ele
```

## Categorias

Tem garagem? Use 1 para sim e 0 para não. O coeficiente é a **diferença** entre os dois grupos. Para “bairro” com 4 opções, use **três** colunas de 0 ou 1. A que ficou de fora vira a base de comparação.

## Quando as pistas são iguais

Altura em cm **e** altura em polegadas no mesmo modelo: impossível dividir o crédito. É a **colinearidade**. Se forem quase iguais, o modelo ainda prevê bem, mas os coeficientes ficam malucos: um $+900$, outro $-870$. Tire uma das duas ou use uma [penalização](/conceitos/regularizacao-de-minimos-quadrados).

```conta
Por que não há resposta única
x_2 = 2,54\,x_1 | a mesma altura, em centímetros e em polegadas
b_1x_1 + b_2x_2 = (b_1 + 2,54\,b_2)\,x_1 | só a soma entre parênteses aparece na previsão
b_1 + 2,54\,b_2 = 10 | uma equação, duas incógnitas
b_1 = 10, \ b_2 = 0 \ \text{ ou } \ b_1 = -244, \ b_2 = 100 | as duas preveem exatamente igual
```

## O coeficiente é de verdade?

O programa mostra cada $b$ com o seu [erro padrão](/conceitos/erro-padrao). Divida:

$$
t = \frac{b}{EP(b)}
$$

Se $|t| > 2$, mais ou menos, é difícil ser só acaso. No aluguel, $b = 25$ com erro 4 dá $t = 6{,}25$: convincente. Quartos, 200 com erro 150: $t = 1{,}33$, ainda em dúvida.

```conta
As duas divisões
t = \frac{25}{4} = 6,25 | a área: o coeficiente é 6 vezes o próprio erro
25 \pm 2 \cdot 4 \to 17 \text{ a } 33 | a faixa plausível não inclui o zero
t = \frac{200}{150} \approx 1,33 | os quartos
200 \pm 2 \cdot 150 \to -100 \text{ a } 500 | esta inclui: pode até não haver efeito
```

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
> $25 \cdot 80 = 2\,000$; $200 \cdot 3 = 600$; $40 \cdot 10 = 400$.
>
> $$
> 300 + 2\,000 + 600 - 400 = 2\,500
> $$

**2.** Colocar garagem somou $+150$. O que quer dizer?

> [!resposta] Ver a resposta
>
> A parcela é $150 \cdot 1 = 150$ com garagem e $150 \cdot 0 = 0$ sem.
>
> Com o resto igual, ter garagem **aumenta o aluguel em 150**, em média.

**3.** $b = 12$ com erro padrão 10. Convence?

> [!resposta] Ver a resposta
>
> $$
> t = \frac{12}{10} = 1{,}2
> $$
>
> **Não**: fica abaixo de 2. A faixa $12 \pm 20$ inclui o zero.
