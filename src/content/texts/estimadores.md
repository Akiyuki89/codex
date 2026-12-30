> [!definicao]
>
> Um **estimador** $\hat{\theta}$ é uma regra que transforma a amostra em um palpite sobre o parâmetro $\theta$. O seu **viés** e o seu **erro quadrático médio** são

$$
\text{viés} = E(\hat{\theta}) - \theta \qquad EQM = E\big[(\hat{\theta} - \theta)^2\big] = \text{viés}^2 + \text{Var}(\hat{\theta})
$$

> [!analogia] Quatro arqueiros
>
> O primeiro crava tudo no centro. O segundo espalha **em volta** do centro: sem viés, mas trêmulo. O terceiro acerta sempre o mesmo ponto... 10 cm à esquerda: firme e **torto**. O quarto é trêmulo e torto. Qual contratar entre o segundo e o terceiro? Depende de quanto cada um erra **no total**.

```figura
titulo: Os quatro alvos
plano: -4.4 4.4 -4.4 4.4
altura: igual
eixos: nenhum
passo: Sem viés e com pouca variância: o ideal.
circulo neutro: 0 0 4
circulo neutro: 0 0 2.6
circulo neutro: 0 0 1.2
ponto verde: 0.18 0.05
ponto verde: -0.14 -0.61
ponto verde: 0.29 0.67
ponto verde: -0.68 0.34
ponto verde: 0.47 0.12
ponto verde: -0.31 -0.07
ponto verde: -0.04 -0.16
ponto verde: 0.36 -0.59
ponto verde: -0.12 0.25
passo: Sem viés, mas com muita variância.
circulo neutro: 0 0 4
circulo neutro: 0 0 2.6
circulo neutro: 0 0 1.2
ponto ambar: 1.42 -2.68
ponto ambar: -1.70 -2.13
ponto ambar: 1.95 0.02
ponto ambar: -0.41 1.85
ponto ambar: 1.26 1.15
ponto ambar: 1.08 0.55
ponto ambar: -0.59 0.73
ponto ambar: -1.19 -1.16
ponto ambar: -1.83 1.67
passo: Pouca variância, mas com viés.
circulo neutro: 0 0 4
circulo neutro: 0 0 2.6
circulo neutro: 0 0 1.2
ponto ambar: -2.48 1.56
ponto ambar: -1.55 1.59
ponto ambar: -1.59 0.90
ponto ambar: -1.81 1.86
ponto ambar: -2.47 0.94
ponto ambar: -2.06 1.64
ponto ambar: -1.23 1.73
ponto ambar: -2.08 2.11
ponto ambar: -1.84 1.17
passo: Com viés e com muita variância.
circulo neutro: 0 0 4
circulo neutro: 0 0 2.6
circulo neutro: 0 0 1.2
ponto erro: 0.18 1.48
ponto erro: -2.67 1.91
ponto erro: -2.53 0.39
ponto erro: -0.10 0.76
ponto erro: -1.67 -0.17
ponto erro: -2.76 0.73
ponto erro: -0.92 0.15
ponto erro: -1.41 2.20
ponto erro: -0.71 1.55
```

## Três qualidades

**1. Não viesado:** em média, acerta. $E(\bar{x}) = \mu$, e por isso a média da amostra é não viesada.

**2. Eficiente:** entre os não viesados, é o que menos balança.

**3. Consistente:** com $n$ cada vez maior, chega ao valor certo.

## Passo a passo: o maior tíquete

**Tíquetes numerados de 1 a $N$. Você viu cinco: 12, 45, 27, 60, 33. Quanto vale $N$?**

### 1. Estimador A: o maior visto

$60$. Nunca passa de $N$: **viesado** para baixo

### 2. Estimador B: o dobro da média, menos 1

$2 \cdot 35{,}4 - 1 = 69{,}8$: sem viés, mas balança muito

### 3. Estimador C: o maior, com uma folga

$60 + \frac{60}{5} - 1 = 71$: sem viés **e** firme

Na Segunda Guerra, os Aliados usaram o C nos números de série dos tanques alemães. Estimaram 246 por mês. Os espiões diziam 1400. Os documentos mostraram depois: **245**.

## O viés que vale a pena

Compare dois estimadores:

| | Viés | Variância | EQM |
| --- | --- | --- | --- |
| A | 0 | 25 | 25 |
| B | 2 | 9 | $4 + 9 = 13$ |

B erra um pouco para o mesmo lado, e erra **menos** no total. É a ideia por trás da [regularização](/conceitos/regularizacao-de-minimos-quadrados) e do dilema viés e variância em aprendizado de máquina.

## A prova da conta

Some e subtraia $E(\hat{\theta})$ dentro do quadrado. O termo cruzado tem média zero, e sobra $\text{viés}^2 + \text{variância}$. É Pitágoras de novo.

> [!atencao] “Não viesado” não quer dizer “certo”
>
> A sua estimativa pode estar bem longe. Só se sabe que, se todo mundo repetisse, os erros se compensariam. E usar **só o primeiro dado** da amostra também é não viesado, e é uma péssima ideia.

> [!nao] O viés não passa por função
>
> $s^2$ é não viesado para $\sigma^2$, mas $s$ é um pouco viesado para $\sigma$: a raiz é [curva](/conceitos/esperanca-de-uma-funcao).

## Treine

**1.** Um estimador tem viés 3 e desvio 4. EQM?

> [!resposta] Ver a resposta
>
> $9 + 16 = 25$.

**2.** Uma balança marca sempre 200 g a mais, com precisão. Viés ou variância?

> [!resposta] Ver a resposta
>
> Viés.

**3.** Tíquetes 8, 20 e 14. Estime $N$ com o C.

> [!resposta] Ver a resposta
>
> $20 + \frac{20}{3} - 1 \approx 25{,}7$.
