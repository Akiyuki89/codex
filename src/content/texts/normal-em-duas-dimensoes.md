> [!definicao]
>
> O par $(X, Y)$ tem distribuição **normal bivariada** se a densidade é um sino de duas dimensões, definido pelo centro $\vec{\mu}$ e pela [matriz de covariância](/conceitos/covariancia) $\Sigma$:

$$
f(\vec{x}) = \frac{1}{2\pi\sqrt{\det\Sigma}}\;e^{-\frac{1}{2}(\vec{x}-\vec{\mu})^T\Sigma^{-1}(\vec{x}-\vec{\mu})}
$$

> [!analogia] O monte de areia
>
> Despeje areia de um ponto: forma-se um monte. Com o peso e a altura de mil pessoas, o monte fica **esticado na diagonal**, porque quem é alto costuma pesar mais. Visto de cima, as curvas de nível são ovais. Quanto mais ligadas as duas medidas, mais fina e inclinada a oval.

```figura
titulo: As curvas de nível são elipses
plano: -3.4 3.4 -3.4 3.4
altura: igual
marcas: 1 1
controle: r -0.9 0.9 0.6 0.1
leitura: correlação {r}
nivel verde: (x^2-2*r*x*y+y^2)/(1-r^2) 1 4 8
segmento ambar: -3 -3*r 3 3*r
```

## Ler a matriz

$$
\Sigma = \begin{pmatrix} 4 & 3 \\ 3 & 9 \end{pmatrix}
$$

- $X$ tem desvio $\sqrt{4} = 2$, e $Y$, $\sqrt{9} = 3$.
- A correlação é $\frac{3}{2 \cdot 3} = 0{,}5$.

```conta
A densidade dessa matriz
\det\Sigma = 4 \cdot 9 - 3 \cdot 3 = 27 | diagonal principal menos a outra
\Sigma^{-1} = \frac{1}{27}\begin{pmatrix} 9 & -3 \\ -3 & 4 \end{pmatrix} | troque a diagonal, mude o sinal do resto e divida por 27
d^2 = \frac{9x^2 - 6xy + 4y^2}{27} | o expoente com centro em $(0, 0)$: linha vezes matriz vezes coluna
f(0, 0) = \frac{1}{2\pi\sqrt{27}} \approx 0,031 | no centro, o expoente é zero: a altura do topo
```

Os [autovetores](/conceitos/autovalores-e-autovetores) de $\Sigma$ são os **eixos** da elipse, e as raízes dos autovalores, os tamanhos.

## Três fatos que facilitam tudo

**1. As sombras são normais.** Olhando só $X$, é uma normal comum: a [marginal](/conceitos/distribuicao-conjunta).

**2. As fatias são normais.** Sabendo $X = x$, o $Y$ é normal com

$$
E(Y \mid x) = \mu_Y + \rho\frac{\sigma_Y}{\sigma_X}(x - \mu_X) \qquad \sigma_{Y \mid x} = \sigma_Y\sqrt{1 - \rho^2}
$$

De onde vem a fatia? Com as variáveis já padronizadas ($z$ e $w$), a densidade tem no expoente $z^2 - 2\rho zw + w^2$, dividido por $1 - \rho^2$.

```conta
Completar o quadrado
w^2 - 2\rho zw + z^2 | o expoente, arrumado em $w$
= (w - \rho z)^2 - \rho^2z^2 + z^2 | some e tire $\rho^2z^2$ para formar um quadrado
= (w - \rho z)^2 + (1 - \rho^2)z^2 | junte os termos de $z$
\frac{(w - \rho z)^2}{1 - \rho^2} + z^2 | divida por $1 - \rho^2$
E(W \mid z) = \rho z, \qquad \sigma^2 = 1 - \rho^2 | com $z$ fixo, é um sino em $w$: centro $\rho z$ e variância $1 - \rho^2$
```

Desfazendo a padronização, $w = \frac{y - \mu_Y}{\sigma_Y}$ e $z = \frac{x - \mu_X}{\sigma_X}$, saem as duas fórmulas de cima.

**3. Aqui, correlação zero é independência.** Com $\rho = 0$, o expoente vira $z^2 + w^2$, e a exponencial se separa em $e^{-z^2/2} \cdot e^{-w^2/2}$: um fator para cada variável. Em geral, covariância zero não garante isso.

## Passo a passo

**Altura: média 170, desvio 8. Peso: média 70, desvio 10. Correlação 0,6. O que esperar do peso de quem tem 186 cm?**

### 1. Quantos desvios de altura

$\frac{186 - 170}{8} = 2$

### 2. Multiplique pela correlação

$0{,}6 \cdot 2 = 1{,}2$ desvio de peso

### 3. Volte para kg

$70 + 1{,}2 \cdot 10 = 82$ kg

### 4. A incerteza que sobra

$10\sqrt{1 - 0{,}36} = 8$ kg

```conta
Pelas fórmulas, em duas linhas
E(Y \mid 186) = 70 + 0,6 \cdot \frac{10}{8} \cdot (186 - 170) | $\mu_Y + \rho\frac{\sigma_Y}{\sigma_X}(x - \mu_X)$
= 70 + 0,75 \cdot 16 = 70 + 12 = 82 | $0,6 \cdot 1,25 = 0,75$ kg por centímetro
\sigma = 10 \cdot \sqrt{1 - 0,6^2} = 10 \cdot \sqrt{0,64} = 8 | a incerteza caiu de 10 para 8 kg
```

Quem está 2 desvios acima na altura está, em média, só 1,2 acima no peso. É a [regressão à média](/conceitos/regressao-a-media).

## Longe, mas em que direção?

Alguém de 190 cm e 90 kg é comum. Alguém de 155 cm e 90 kg chama atenção, mesmo tendo cada medida possível sozinha. A **distância de Mahalanobis** leva a inclinação em conta:

$$
d^2 = (\vec{x}-\vec{\mu})^T\Sigma^{-1}(\vec{x}-\vec{\mu})
$$

```conta
As duas pessoas, com $\rho = 0,6$
d^2 = \frac{z^2 - 2\rho zw + w^2}{1 - \rho^2} | a mesma conta, com os escores z de altura e peso
\text{190 e 90: } z = 2,5,\ w = 2 | $\frac{20}{8}$ e $\frac{20}{10}$
d^2 = \frac{6,25 - 6 + 4}{0,64} \approx 6,6 \Rightarrow d \approx 2,6 | $2 \cdot 0,6 \cdot 2,5 \cdot 2 = 6$: o termo do meio desconta
\text{155 e 90: } z = -1,875,\ w = 2 | $\frac{-15}{8}$ e $\frac{20}{10}$
d^2 = \frac{3,52 + 4,5 + 4}{0,64} \approx 18,8 \Rightarrow d \approx 4,3 | sinais opostos: o termo do meio soma
```

É um [escore z](/conceitos/escore-z) para vários números de uma vez. Todos os pontos de uma mesma elipse têm o mesmo $d$.

> [!atencao] Um a um não basta
>
> Duas variáveis podem ser normais sozinhas e o par **não ser** normal bivariado. O sino em cada sombra não garante o monte de areia.

> [!nao] A regra dos 68% muda
>
> Em duas dimensões, dentro de $d \le 1$ cabem só **39%** dos pontos, e em $d \le 2$, 86%. Há mais espaço para fugir.

## Treine

**1.** Na mesma população, peso esperado de quem tem 162 cm?

> [!resposta] Ver a resposta
>
> $z = \frac{162 - 170}{8} = -1$ desvio de altura.
>
> Vezes a correlação: $0{,}6 \cdot (-1) = -0{,}6$ desvio de peso.
>
> $$
> 70 - 0{,}6 \cdot 10 = 70 - 6 = 64 \text{ kg}
> $$

**2.** Se a correlação fosse 0, qual seria o peso esperado de quem tem 186 cm?

> [!resposta] Ver a resposta
>
> $0 \cdot 2 = 0$ desvio de peso.
>
> $$
> 70 + 0 \cdot 10 = 70 \text{ kg}
> $$
>
> A altura não informaria nada.

**3.** O que acontece com a elipse quando $\rho$ se aproxima de 1?

> [!resposta] Ver a resposta
>
> Ela afina até virar uma reta.
