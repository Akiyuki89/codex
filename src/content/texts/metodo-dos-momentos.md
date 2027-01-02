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

```conta
Resolver as duas equações
\frac{k}{\lambda} = 60 \qquad \frac{k}{\lambda^2} = 1\,200 | média e variância da gama
\frac{k/\lambda}{k/\lambda^2} = \lambda | dividindo, o $k$ cancela
\lambda = \frac{60}{1\,200} = 0,05 | os números dos dados
k = 60\lambda = 60 \cdot 0,05 = 3 | volte à primeira
\frac{3}{0,05^2} = \frac{3}{0,0025} = 1\,200 | conferência pela segunda
```

Pela [máxima verossimilhança](/conceitos/maxima-verossimilhanca-em-formulas), a gama não tem fórmula: exige computador. Aqui, foram duas linhas.

## Uma beta para uma proporção

**Taxas de aprovação de várias escolas: média 0,7 e variância 0,01.** Para uma [beta](/conceitos/distribuicao-beta):

$$
a + b = \frac{m(1-m)}{v} - 1 = \frac{0{,}21}{0{,}01} - 1 = 20
$$

```conta
De onde vem essa fórmula
m = \frac{a}{a + b} \qquad v = \frac{ab}{(a+b)^2(a+b+1)} | média e variância da beta
\frac{a}{a+b} \cdot \frac{b}{a+b} = m(1 - m) | porque $\frac{b}{a+b} = 1 - m$
v = \frac{m(1-m)}{a + b + 1} | troque na variância
a + b = \frac{m(1-m)}{v} - 1 | isole
a = 0,7 \cdot 20 = 14 \qquad b = 0,3 \cdot 20 = 6 | reparta a soma com $m$ e $1 - m$
```

Logo $a = 14$ e $b = 6$.

## Quando dá errado

**Uniforme de 0 a $b$, com dados 1, 2 e 9.** A média teórica é $\frac{b}{2}$. Iguale: $\hat{b} = 2 \cdot 4 = 8$. Mas o **9 apareceu**! O método só olhou a média e deu uma resposta impossível.

```conta
Os dois métodos na uniforme
\bar{x} = \frac{1 + 2 + 9}{3} = 4 | a média dos dados
\hat{b} = 2 \cdot 4 = 8 < 9 | momentos: impossível, o 9 saiu
L(b) = \frac{1}{b^3} \ \text{ se } b \ge 9, \qquad 0 \ \text{ se } b < 9 | a verossimilhança: cada dado tem densidade $\frac{1}{b}$
\hat{b} = 9 | quanto menor o $b$ permitido, maior o $L$: o maior dado
```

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
> Na Poisson, $E(X) = \lambda$.
>
> $$
> \hat{\lambda} = \frac{2 + 0 + 4 + 2}{4} = 2
> $$

**2.** Uniforme de 0 a $b$, média 7. Estime $b$.

> [!resposta] Ver a resposta
>
> Média teórica $\frac{b}{2}$. Iguale:
>
> $$
> \frac{b}{2} = 7 \quad\Rightarrow\quad \hat{b} = 14
> $$

**3.** Geométrica (tentativas até acertar) com média 5. Estime $p$.

> [!resposta] Ver a resposta
>
> $\frac{1}{p} = 5$: $p = 0{,}2$.
