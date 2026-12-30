> [!definicao]
>
> No **método dos momentos**, iguala-se cada momento da distribuição ao da amostra, e resolve-se para os parâmetros:

$$
E(X) = \bar{x} \qquad \text{Var}(X) = \hat{\sigma}^2 \qquad \dots
$$

> [!analogia] Ajustar a roupa pelo manequim
>
> O alfaiate não tira cinquenta medidas. Tira duas, cintura e altura, e escolhe o molde em que essas duas **batem**. O resto da roupa vem junto. Em geral, fica bom. Às vezes, a manga sobra.

```figura
titulo: Acertar a média e o desvio
plano: -0.6 20.6 -0.012 0.24
altura: 260
eixos: x
marcas: 5 0
controle: m 3 10 6 0.5
controle: v 4 16 8 1
leitura: média {m} e variância {v}: forma {m^2/v} e taxa {m/v}
curva verde: (m/v)^(m^2/v)/gama(m^2/v)*x^(m^2/v-1)*exp(-m/v*x) 0.02 20.6
segmento ambar: m 0 m 0.02
```

## Passo a passo: um parâmetro

**Esperas exponenciais com média de 4 minutos.**

### 1. Média teórica

$\frac{1}{\lambda}$

### 2. Iguale

$\frac{1}{\lambda} = 4$

### 3. Resolva

$\hat{\lambda} = 0{,}25$

## Passo a passo: dois parâmetros

**Chuvas mensais parecem [gama](/conceitos/distribuicao-gama), com média 60 mm e variância 1200.**

### 1. Média e variância teóricas

$\frac{k}{\lambda} = 60$ e $\frac{k}{\lambda^2} = 1200$

### 2. Divida a primeira pela segunda

$\lambda = \frac{60}{1200} = 0{,}05$

### 3. Volte

$k = 60 \cdot 0{,}05 = 3$

Pela [máxima verossimilhança](/conceitos/maxima-verossimilhanca-em-formulas), a gama não tem fórmula: exige computador. Aqui, foram duas linhas.

## Uma beta para uma proporção

**Taxas de aprovação de várias escolas: média 0,7 e variância 0,01.** Para uma [beta](/conceitos/distribuicao-beta):

$$
a + b = \frac{m(1-m)}{v} - 1 = \frac{0{,}21}{0{,}01} - 1 = 20
$$

Logo $a = 14$ e $b = 6$.

## Quando dá errado

**Uniforme de 0 a $b$, com dados 1, 2 e 9.** A média teórica é $\frac{b}{2}$. Iguale: $\hat{b} = 2 \cdot 4 = 8$. Mas o **9 apareceu**! O método só olhou a média e deu uma resposta impossível.

## Comparar os dois métodos

| | Momentos | Verossimilhança |
| --- | --- | --- |
| conta | fácil | pode ser difícil |
| precisão | boa | melhor, em geral |
| absurdos | às vezes | não |

> [!sim] Bom par
>
> Use os momentos para um primeiro chute e entregue-o ao computador como ponto de partida da máxima verossimilhança.

> [!nao] Quando os momentos não existem
>
> Em uma [Pareto](/conceitos/distribuicao-de-pareto) com variância infinita, a variância da amostra existe e não quer dizer nada. O método falha sem avisar.

## Treine

**1.** Poisson com contagens 2, 0, 4, 2. Estime $\lambda$.

> [!resposta] Ver a resposta
>
> 2.

**2.** Uniforme de 0 a $b$, média 7. Estime $b$.

> [!resposta] Ver a resposta
>
> 14.

**3.** Geométrica (tentativas até acertar) com média 5. Estime $p$.

> [!resposta] Ver a resposta
>
> $\frac{1}{p} = 5$: $p = 0{,}2$.
