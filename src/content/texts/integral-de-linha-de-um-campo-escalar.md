> [!definicao]
>
> A **integral de linha** de uma função soma $f$ ao longo de uma curva $C$. Se a curva é percorrida por $\vec{r}(t)$, com $a \le t \le b$:

$$
\int_C f\, ds = \int_a^b f\big(\vec{r}(t)\big)\, \lVert \vec{r}\,'(t) \rVert\, dt
$$

> [!analogia] A cortina do palco curvo
>
> Um palco tem a frente em curva. Do trilho, no chão, sobe uma cortina cuja **altura muda** de lugar para lugar. Quanto pano foi usado? Corte em tirinhas: cada uma tem a altura dali vezes um pedacinho **do trilho**. Some todas. Note que a largura da tirinha se mede ao longo do trilho torto, e não em linha reta.

```figura
titulo: A cortina sobre um meio círculo
plano: -3 3 -1.6 2.8
altura: igual
eixos: nenhum
passo: O trilho: um meio círculo no chão.
eixos3 neutro: 2.7 2.7 2.4 | x y z
curva3 ambar: 2*cos(t) 2*sen(t) 0 0 pi
passo: Uma tirinha: altura f vezes um pedaço ds do trilho.
eixos3 neutro: 2.7 2.7 2.4 | x y z
curva3 ambar: 2*cos(t) 2*sen(t) 0 0 pi
superficie3 verde: 2*cos(u) 2*sen(u) v*2*sen(u) 0.8 1 0 1
passo: A cortina inteira: a integral é a área dela.
eixos3 neutro: 2.7 2.7 2.4 | x y z
superficie3 verde: 2*cos(u) 2*sen(u) v*2*sen(u) 0 pi 0 1
curva3 ambar: 2*cos(t) 2*sen(t) 0 0 pi
```

## O roteiro

**$\int_C y\, ds$, com $C$ o meio círculo de cima, de raio 2.**

### 1. Percorra

$x = 2\cos t$, $y = 2\operatorname{sen} t$, $0 \le t \le \pi$

### 2. A velocidade

$\sqrt{(-2\operatorname{sen} t)^2 + (2\cos t)^2} = 2$

### 3. Troque tudo

$\int_0^{\pi} 2\operatorname{sen} t \cdot 2\, dt$

### 4. Calcule

$4 \cdot 2 = 8$

É a área da cortina da figura.

## Por que aparece a velocidade

$ds$ é um pedacinho de **caminho**, e $dt$, um pedacinho de **tempo**. Caminho é velocidade vezes tempo:

$$
ds = \lVert \vec{r}\,'(t) \rVert\, dt
$$

É a mesma conta do [comprimento de arco](/conceitos/comprimento-de-arco). E é ela que garante a justiça: se você percorre a curva duas vezes mais rápido, o $dt$ cai pela metade e a velocidade dobra. O total não muda.

## O que dá para somar

| $f$ | $\int_C f\, ds$ |
| --- | --- |
| $1$ | comprimento |
| altura | área da cortina |
| densidade | massa do fio |
| $f$, dividindo pelo comprimento | valor médio |

**Um fio de $(0, 0)$ a $(3, 4)$, com densidade $\rho = x$ g/cm.** Reta: $\vec{r} = (3t, 4t)$, velocidade 5:

$$
\int_0^1 3t \cdot 5\, dt = 7,5 \text{ g}
$$

## Curvas prontas

| Curva | Percurso |
| --- | --- |
| segmento de $A$ a $B$ | $A + t(B - A)$, $0 \le t \le 1$ |
| círculo de raio $R$ | $(R\cos t, R\operatorname{sen} t)$ |
| gráfico $y = g(x)$ | $(t, g(t))$ |

Curva com quinas? Quebre em pedaços e some.

## Propriedades

- **Sentido:** ir ou voltar dá o **mesmo** valor. O fio pesa igual dos dois lados.
- **Emenda:** $\int_{C_1 + C_2} = \int_{C_1} + \int_{C_2}$.
- **Soma e múltiplo:** como em [toda integral](/conceitos/propriedades-das-integrais).

> [!nao] Trocar ds por dt direto
>
> Falta multiplicar pela velocidade. É a versão, em curvas, de esquecer o $r$ das polares.

> [!nao] Deixar x e y na conta
>
> Depois de trocar, só pode sobrar $t$. Se ainda há um $x$, ponha a fórmula dele.

## Indo mais fundo: por que um fio pendurado não é uma parábola

Um fio preso pelas duas pontas pesa mais onde está mais **inclinado**: ali há mais fio por metro de chão. Quem conta isso é o $ds = \sqrt{1 + y'^2}\, dx$. Galileu achava que a curva era quase uma parábola. Seria, se o peso se espalhasse igualmente pelo **chão**, como em uma ponte pênsil, em que o que pesa é a pista.

Com o peso espalhado pelo **fio**, a resposta é outra curva, a **catenária**: $y = \frac{e^x + e^{-x}}{2}$. De cabeça para baixo, ela vira o arco perfeito, em que todas as pedras só se comprimem. Antoni Gaudí projetava igrejas pendurando correntes no teto e olhando a maquete por um **espelho**. O $ds$ fazia os cálculos por ele.

## Treine

**1.** $\int_C 3\, ds$, com $C$ um círculo de raio 2.

> [!resposta] Ver a resposta
>
> $3 \cdot 4\pi = 12\pi$.

**2.** $\int_C (x + y)\, ds$ no segmento de $(0, 0)$ a $(1, 1)$.

> [!resposta] Ver a resposta
>
> $\int_0^1 2t\sqrt{2}\, dt = \sqrt{2}$.

**3.** $\int_C (x^2 + y^2)\, ds$ no círculo de raio 3.

> [!resposta] Ver a resposta
>
> A função vale 9 em toda a curva: $9 \cdot 6\pi = 54\pi$.
