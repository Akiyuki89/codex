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

```conta
A conta inteira
\vec{r}\,'(t) = (-2\operatorname{sen} t,\; 2\cos t) | derive cada coordenada do percurso
\lVert \vec{r}\,' \rVert = \sqrt{4\operatorname{sen}^2 t + 4\cos^2 t} | eleve ao quadrado e some
= \sqrt{4 \cdot 1} = 2 | ponha o 4 em evidência: seno² mais cosseno² dá 1
\int_C y\, ds = \int_0^{\pi} \verde{2\operatorname{sen} t} \cdot \ambar{2}\, dt | em verde, o $y$ na curva; em âmbar, a velocidade
= 4\big[-\cos t\big]_0^{\pi} | a antiderivada do seno é menos cosseno
= 4\big(-(-1) + 1\big) = 4 \cdot 2 = 8 | $\cos\pi = -1$ e $\cos 0 = 1$
```

É a área da cortina da figura.

## Por que aparece a velocidade

$ds$ é um pedacinho de **caminho**, e $dt$, um pedacinho de **tempo**. Caminho é velocidade vezes tempo:

```conta
De onde vem o $ds$
ds^2 = dx^2 + dy^2 | um passinho na curva é quase reto: vale Pitágoras
dx = x'(t)\, dt \qquad dy = y'(t)\, dt | quanto cada coordenada anda no tempo $dt$
ds^2 = \big(x'(t)^2 + y'(t)^2\big)\, dt^2 | ponha $dt^2$ em evidência
ds = \sqrt{x'(t)^2 + y'(t)^2}\; dt | tire a raiz
ds = \lVert \vec{r}\,'(t) \rVert\, dt | a raiz é o tamanho da velocidade
```

É a mesma conta do [comprimento de arco](/conceitos/comprimento-de-arco). E é ela que garante a justiça: se você percorre a curva duas vezes mais rápido, o $dt$ cai pela metade e a velocidade dobra. O total não muda.

```conta
O mesmo meio círculo, com o dobro da pressa
x = 2\cos 2t \qquad y = 2\operatorname{sen} 2t | agora $t$ vai só de 0 a $\frac{\pi}{2}$
\lVert \vec{r}\,' \rVert = \sqrt{16\operatorname{sen}^2 2t + 16\cos^2 2t} = 4 | o dobro da velocidade de antes
\int_0^{\pi/2} 2\operatorname{sen} 2t \cdot 4\, dt = 8\left[-\frac{\cos 2t}{2}\right]_0^{\pi/2} | troque tudo por $t$
= 4(1 + 1) = 8 | $-\cos\pi = 1$ e $\cos 0 = 1$: a área da cortina não mudou
```

## O que dá para somar

| $f$ | $\int_C f\, ds$ |
| --- | --- |
| $1$ | comprimento |
| altura | área da cortina |
| densidade | massa do fio |
| $f$, dividindo pelo comprimento | valor médio |

```conta
Massa de um fio de $(0, 0)$ a $(3, 4)$ cm, com densidade $\rho = x$ g/cm
\vec{r}(t) = (0, 0) + t(3, 4) = (3t,\; 4t) | o segmento, com $t$ de 0 a 1
\lVert \vec{r}\,' \rVert = \sqrt{3^2 + 4^2} = 5 | a velocidade: 5 cm a cada unidade de tempo
\rho = x = 3t | a densidade no ponto em que se está
m = \int_0^1 3t \cdot 5\, dt = \left[\frac{15t^2}{2}\right]_0^1 | densidade vezes pedacinho de fio
m = \frac{15}{2} = 7,5 \text{ g} | em 0 dá zero
```

Confira: a densidade vai de 0 a 3 por igual, média $1,5$ g/cm. O fio mede 5 cm. $1,5 \cdot 5 = 7,5$.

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

## Em um gráfico

Quando a curva é $y = g(x)$, o próprio $x$ serve de $t$:

```conta
$\int_C x\, ds$ na parábola $y = x^2$, de $x = 0$ a $x = 1$
\vec{r}(t) = (t,\; t^2) \Rightarrow \vec{r}\,' = (1,\; 2t) | percurso e velocidade
ds = \sqrt{1 + 4t^2}\, dt | o tamanho da velocidade
\int_0^1 t\sqrt{1 + 4t^2}\, dt | troque $x$ por $t$
u = 1 + 4t^2,\; du = 8t\, dt | substituição: $u$ vai de 1 a 5, e $t\, dt = \frac{du}{8}$
= \frac{1}{8}\int_1^5 \sqrt{u}\, du = \frac{1}{8}\left[\frac{2u^{3/2}}{3}\right]_1^5 | some 1 ao expoente e divida por $\frac{3}{2}$
= \frac{5\sqrt{5} - 1}{12} \approx 0,85 | $5^{3/2} = 5\sqrt{5}$ e $\frac{2}{24} = \frac{1}{12}$
```

## Indo mais fundo: por que um fio pendurado não é uma parábola

Um fio preso pelas duas pontas pesa mais onde está mais **inclinado**: ali há mais fio por metro de chão. Quem conta isso é o $ds = \sqrt{1 + y'^2}\, dx$. Galileu achava que a curva era quase uma parábola. Seria, se o peso se espalhasse igualmente pelo **chão**, como em uma ponte pênsil, em que o que pesa é a pista.

Com o peso espalhado pelo **fio**, a resposta é outra curva, a **catenária**: $y = \frac{e^x + e^{-x}}{2}$. De cabeça para baixo, ela vira o arco perfeito, em que todas as pedras só se comprimem. Antoni Gaudí projetava igrejas pendurando correntes no teto e olhando a maquete por um **espelho**. O $ds$ fazia os cálculos por ele.

## Treine

**1.** $\int_C 3\, ds$, com $C$ um círculo de raio 2.

> [!resposta] Ver a resposta
>
> A função é constante e sai da integral: $3\int_C ds$.
>
> $\int_C ds$ é o comprimento: $2\pi \cdot 2 = 4\pi$.
>
> $3 \cdot 4\pi$ = **$12\pi$**.

**2.** $\int_C (x + y)\, ds$ no segmento de $(0, 0)$ a $(1, 1)$.

> [!resposta] Ver a resposta
>
> Percurso $(t, t)$, velocidade $(1, 1)$, de tamanho $\sqrt{2}$.
>
> Na curva, $x + y = t + t = 2t$.
>
> $$
> \int_0^1 2t\sqrt{2}\, dt = \sqrt{2}\big[t^2\big]_0^1 = \sqrt{2}
> $$
>
> Cerca de **1,41**.

**3.** $\int_C (x^2 + y^2)\, ds$ no círculo de raio 3.

> [!resposta] Ver a resposta
>
> No círculo de raio 3, $x^2 + y^2 = 9$ em todo ponto: a função é constante ali.
>
> O comprimento é $2\pi \cdot 3 = 6\pi$.
>
> $9 \cdot 6\pi$ = **$54\pi$**.
