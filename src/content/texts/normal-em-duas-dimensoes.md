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

Os [autovetores](/conceitos/autovalores-e-autovetores) de $\Sigma$ são os **eixos** da elipse, e as raízes dos autovalores, os tamanhos.

## Três fatos que facilitam tudo

**1. As sombras são normais.** Olhando só $X$, é uma normal comum: a [marginal](/conceitos/distribuicao-conjunta).

**2. As fatias são normais.** Sabendo $X = x$, o $Y$ é normal com

$$
E(Y \mid x) = \mu_Y + \rho\frac{\sigma_Y}{\sigma_X}(x - \mu_X) \qquad \sigma_{Y \mid x} = \sigma_Y\sqrt{1 - \rho^2}
$$

**3. Aqui, correlação zero é independência.** Só nesta família a volta vale.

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

Quem está 2 desvios acima na altura está, em média, só 1,2 acima no peso. É a [regressão à média](/conceitos/regressao-a-media).

## Longe, mas em que direção?

Alguém de 190 cm e 90 kg é comum. Alguém de 155 cm e 90 kg chama atenção, mesmo tendo cada medida possível sozinha. A **distância de Mahalanobis** leva a inclinação em conta:

$$
d^2 = (\vec{x}-\vec{\mu})^T\Sigma^{-1}(\vec{x}-\vec{\mu})
$$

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
> $z = -1$: $70 - 6 = 64$ kg.

**2.** Se a correlação fosse 0, qual seria o peso esperado de quem tem 186 cm?

> [!resposta] Ver a resposta
>
> 70 kg: a altura não informaria nada.

**3.** O que acontece com a elipse quando $\rho$ se aproxima de 1?

> [!resposta] Ver a resposta
>
> Ela afina até virar uma reta.
