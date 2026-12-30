> [!definicao]
>
> Uma **superfície paramétrica** é uma função de **dois** parâmetros que devolve um ponto do espaço:

$$
\vec{r}(u, v) = \big(x(u, v),\; y(u, v),\; z(u, v)\big)
$$

> [!analogia] Papel quadriculado que vira qualquer coisa
>
> Pegue uma folha quadriculada. Enrole: **cilindro**. Enrole em bico: **cone**. Se a folha for de borracha, dá para fazer esfera e rosquinha. Cada ponto da folha tem dois números, $u$ e $v$, e vai parar em um lugar do espaço. As linhas do quadriculado viram as linhas desenhadas na superfície. É assim que os desenhos 3D desta página são feitos.

```figura
titulo: A folha se enrola até virar um cilindro
plano: -3 3 -1.8 2.6
altura: igual
eixos: nenhum
controle: k 0.05 1 0.5 0.05
leitura: enrolada: {100*k}%
superficie3 lilas: sen(u*k)/k (1-cos(u*k))/k-1.6*(1-k)-k v -3.14 3.14 0 1.8
```

## As mais usadas

| Superfície | $\vec{r}(u, v)$ |
| --- | --- |
| gráfico | $(u, v, f(u, v))$ |
| cilindro | $(R\cos u, R\operatorname{sen} u, v)$ |
| cone | $(v\cos u, v\operatorname{sen} u, v)$ |

**Esfera** de raio $R$, com $\varphi$ a partir do alto e $\theta$ girando:

$$
x = R\operatorname{sen}\varphi\cos\theta \qquad y = R\operatorname{sen}\varphi\operatorname{sen}\theta \qquad z = R\cos\varphi
$$

**Rosquinha,** ou toro: um círculo de raio $r$, girando a uma distância $R$ do centro:

$$
\big((R + r\cos v)\cos u,\; (R + r\cos v)\operatorname{sen} u,\; r\operatorname{sen} v\big)
$$

```figura
titulo: A rosquinha e as duas direções
plano: -3 3 -2 2
altura: igual
eixos: nenhum
vista: 30 38
superficie3 neutro: (1.9+0.75*cos(v))*cos(u) (1.9+0.75*cos(v))*sen(u) 0.75*sen(v) 0 2*pi 0 2*pi
curva3 verde: 2.65*cos(t) 2.65*sen(t) 0 0 2*pi
curva3 ambar: (1.9+0.75*cos(t))*0.707 (1.9+0.75*cos(t))*0.707 0.75*sen(t) 0 2*pi
```

Verde: $u$ varia, a volta grande. Âmbar: $v$ varia, a volta pequena.

## As duas setas tangentes

Mexa só em $u$: a seta $\vec{r}_u$ aponta ao longo da superfície. Mexa só em $v$: $\vec{r}_v$. As duas definem o [plano tangente](/conceitos/plano-tangente).

O **produto vetorial** $\vec{r}_u \times \vec{r}_v$ faz duas coisas de uma vez:

- aponta na **perpendicular** à superfície;
- tem tamanho igual à **área** do paralelogramo entre as duas setas.

$$
(a, b, c) \times (d, e, f) = (bf - ce,\; cd - af,\; ae - bd)
$$

## A área

$$
S = \iint_D \lVert \vec{r}_u \times \vec{r}_v \rVert\, du\, dv
$$

O tamanho do produto vetorial diz **quanto a folha esticou** naquele ponto. É o [jacobiano](/conceitos/jacobiano) das superfícies.

**Cone $z = \sqrt{x^2 + y^2}$, até a altura 1.**

### 1. Parametrize

$(v\cos u, v\operatorname{sen} u, v)$, com $0 \le v \le 1$

### 2. As setas

$\vec{r}_u = (-v\operatorname{sen} u, v\cos u, 0)$, $\vec{r}_v = (\cos u, \operatorname{sen} u, 1)$

### 3. Produto vetorial

$(v\cos u,\; v\operatorname{sen} u,\; -v)$, de tamanho $v\sqrt{2}$

### 4. Integre

$\int_0^{2\pi}\int_0^1 v\sqrt{2}\, dv\, du = \pi\sqrt{2}$

Confere com a fórmula da escola, $\pi r g$, com geratriz $\sqrt{2}$.

## Os fatores prontos

| Superfície | $dS$ |
| --- | --- |
| cilindro | $R\, du\, dv$ |
| esfera | $R^2\operatorname{sen}\varphi\, d\varphi\, d\theta$ |
| gráfico | $\sqrt{1 + f_x^2 + f_y^2}\, dA$ |

**Esfera inteira:** $\int_0^{2\pi}\int_0^{\pi} R^2\operatorname{sen}\varphi\, d\varphi\, d\theta = 4\pi R^2$.

> [!nao] Usar só du dv
>
> Isso mede a área da **folha**, antes de esticar. Falta o fator.

> [!nao] Cobrir duas vezes
>
> Na esfera, $\varphi$ vai só até $\pi$. Com os dois ângulos até $2\pi$, a conta sai errada.

> [!atencao] Mais de um jeito
>
> Uma mesma superfície tem infinitas parametrizações. A área sai igual em todas, desde que cada ponto seja coberto uma vez.

## Indo mais fundo: o túmulo de Arquimedes

Corte uma esfera de raio $R$ com dois planos paralelos, a uma distância $h$. Qual a área da faixa de casca entre eles? Com o fator da esfera:

$$
2\pi R\int_a^b R\operatorname{sen}\varphi\, d\varphi = 2\pi R\, (R\cos a - R\cos b) = 2\pi R h
$$

Só depende da **altura** $h$. Uma faixa de 1 cm perto do polo tem a mesma área que uma de 1 cm no equador: lá em cima, a volta é menor, mas a casca é mais deitada, e as duas coisas se compensam **exatamente**. Fatie uma laranja em rodelas da mesma grossura: todas levam a mesma quantidade de casca.

E $2\pi R h$ é a área lateral do **cilindro** que embrulha a esfera. Arquimedes descobriu isso no século III a.C., sem integrais, e ficou tão orgulhoso que pediu uma esfera dentro de um cilindro gravada no próprio túmulo. Mais de cem anos depois, Cícero procurou o túmulo abandonado no meio do mato e o reconheceu pelo desenho.

## Treine

**1.** Parametrize o cilindro $x^2 + y^2 = 9$, com $0 \le z \le 2$.

> [!resposta] Ver a resposta
>
> $(3\cos u, 3\operatorname{sen} u, v)$, $0 \le u \le 2\pi$, $0 \le v \le 2$.

**2.** Qual é a área dele?

> [!resposta] Ver a resposta
>
> $\int_0^{2\pi}\int_0^2 3\, dv\, du = 12\pi$.

**3.** Área do plano $z = 2x + 2y$ em cima do quadrado $[0, 1] \times [0, 1]$.

> [!resposta] Ver a resposta
>
> $\sqrt{1 + 4 + 4} = 3$.
