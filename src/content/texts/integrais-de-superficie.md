> [!definicao]
>
> A **integral de superfície** soma $f$ sobre uma casca $S$:

$$
\iint_S f\, dS = \iint_D f\big(\vec{r}(u, v)\big)\, \lVert \vec{r}_u \times \vec{r}_v \rVert\, du\, dv
$$

> [!analogia] O telhado com neve
>
> Nevou em um telhado de forma complicada. No alto, o vento varreu, e a neve é fina. Nas dobras, ela se acumulou. Quanta neve há? Divida o telhado em pedacinhos, meça em cada um “área vezes espessura” e some. Atenção: a área é a **do telhado**, inclinada, e não a da sombra no chão.

```figura
titulo: O pedacinho da casca e a sombra dele
plano: -3 3 -1.8 2.8
altura: igual
eixos: nenhum
passo: Uma casca em cima do chão.
superficie lilas: 2-0.35*x^2-0.35*y^2 -1.5 1.5 -1.5 1.5
poligono3 neutro: -1.5 -1.5 0 1.5 -1.5 0 1.5 1.5 0 -1.5 1.5 0
passo: O pedacinho inclinado, dS, é maior que a sombra, dA.
superficie neutro: 2-0.35*x^2-0.35*y^2 -1.5 1.5 -1.5 1.5
poligono3 neutro: -1.5 -1.5 0 1.5 -1.5 0 1.5 1.5 0 -1.5 1.5 0
poligono3 ambar: 0.7 0.7 0 1.2 0.7 0 1.2 1.2 0 0.7 1.2 0
poligono3 verde: 0.7 0.7 1.657 1.2 0.7 1.325 1.2 1.2 0.992 0.7 1.2 1.325
tracejado3 neutro: 0.7 0.7 0 0.7 0.7 1.657
tracejado3 neutro: 1.2 1.2 0 1.2 1.2 0.992
tracejado3 neutro: 1.2 0.7 0 1.2 0.7 1.325
tracejado3 neutro: 0.7 1.2 0 0.7 1.2 1.325
```

## Quando a superfície é um gráfico

Se $z = g(x, y)$, o fator sai direto:

$$
\iint_S f\, dS = \iint_D f\big(x, y, g\big)\sqrt{1 + g_x^2 + g_y^2}\, dA
$$

**$\iint_S z\, dS$, no pedaço do plano $z = 2 - x - y$ no primeiro octante.**

### 1. O fator

$g_x = g_y = -1$: $\sqrt{3}$

### 2. A sombra

Triângulo $x + y \le 2$

### 3. Monte

$\sqrt{3}\int_0^2\int_0^{2-x} (2 - x - y)\, dy\, dx$

### 4. Calcule

$\sqrt{3} \cdot \frac{4}{3} = \frac{4\sqrt{3}}{3}$

## Quando a superfície é redonda

Use os ângulos. **$\iint_S z\, dS$ na metade de cima da esfera de raio 1:**

$$
\int_0^{2\pi}\int_0^{\frac{\pi}{2}} \cos\varphi \cdot \operatorname{sen}\varphi\, d\varphi\, d\theta = 2\pi \cdot \frac{1}{2} = \pi
$$

**Altura média da casca:** divida pela área, $2\pi$. Dá $\frac{1}{2}$. É o centro de massa de uma tigela: fica bem no meio da altura.

## O paralelo com as curvas

| | [Curva](/conceitos/integral-de-linha-de-um-campo-escalar) | Superfície |
| --- | --- | --- |
| letras | $t$ | $u, v$ |
| pedaço | $ds$ | $dS$ |
| fator | $\lVert \vec{r}\,' \rVert$ | $\lVert \vec{r}_u \times \vec{r}_v \rVert$ |
| $f = 1$ | distância | área |

> [!sim] Olhe antes de calcular
>
> Se $f$ é **constante na superfície**, ela sai da integral. $\iint (x^2 + y^2 + z^2)\, dS$ na esfera de raio 3 é $9 \cdot 36\pi$: nenhuma integral.

> [!sim] Simetria
>
> Na esfera inteira, $\iint x\, dS = 0$. E $\iint x^2\, dS = \iint y^2\, dS = \iint z^2\, dS$: cada uma é um terço de $\iint R^2\, dS$.

> [!nao] Confundir dS com dA
>
> $dA$ é a sombra no chão. $dS$ é a casca. Só são iguais quando a superfície é horizontal.

> [!nao] Deixar z na integral
>
> No fim, só podem sobrar as duas variáveis da região. Troque $z$ pela fórmula da superfície.

> [!atencao] Superfície com vários lados
>
> Um cubo, uma lata com tampa: faça **cada face** e some.

## Indo mais fundo: por que dentro de uma casca não se sente a gravidade

Imagine a Terra oca, uma casca fina e perfeita, e você lá dentro, fora do centro. A parte da casca perto de você puxa forte, porque está perto. A parte do outro lado puxa fraco, mas é **muito maior**. Quem ganha? Somando todas as puxadas com uma integral de superfície, sai **zero**. Exatamente zero, em qualquer lugar lá dentro. Você flutuaria.

O segredo: a força cai com $\frac{1}{r^2}$, e a área de casca que você vê em um mesmo ângulo de visão cresce com $r^2$. Um cancela o outro. **Newton** provou isso no *Principia*, junto com o complemento: por **fora**, a casca puxa como se toda a massa estivesse no centro. É por isso que podemos tratar planetas como pontos. Com cargas elétricas acontece o mesmo, e é a razão de um carro metálico, atingido por um raio, proteger quem está dentro.

## Treine

**1.** $\iint_S 5\, dS$ em uma esfera de raio 1.

> [!resposta] Ver a resposta
>
> $20\pi$.

**2.** $\iint_S (x^2 + y^2)\, dS$ na lateral do cilindro de raio 2 e altura 3.

> [!resposta] Ver a resposta
>
> $4 \cdot 12\pi = 48\pi$.

**3.** $\iint_S x^2\, dS$ na esfera de raio 1.

> [!resposta] Ver a resposta
>
> Um terço de $4\pi$: $\frac{4\pi}{3}$.
