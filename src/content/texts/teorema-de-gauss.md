> [!definicao]
>
> Se $S$ é uma superfície **fechada** que cerca o sólido $E$, com a normal para **fora**:

$$
\iint_S \vec{F} \cdot \vec{n}\, dS = \iiint_E \nabla \cdot \vec{F}\, dV
$$

> [!analogia] A festa com porteiro
>
> Quer saber quantas pessoas saíram, no saldo, de um salão com muitas portas? Um jeito é pôr um porteiro em **cada porta** e somar. Outro é contar **lá dentro**: quantas a menos há agora? Os dois jeitos têm de concordar, porque ninguém desaparece. O fluxo é a conta nas portas. A integral do [divergente](/conceitos/divergente) é a conta lá dentro.

```figura
titulo: O que passa pela parede comum se cancela
plano: -2.6 3.2 -1.9 2.6
altura: igual
eixos: nenhum
passo: Um cubinho: o que sai pelas faces nasceu nele.
poligono3 lilas: 1 0 0 1 1 0 1 1 1 1 0 1
poligono3 lilas: 0 1 0 1 1 0 1 1 1 0 1 1
poligono3 lilas: 0 0 1 1 0 1 1 1 1 0 1 1
seta3 verde: 1 0.5 0.5 1.7 0.5 0.5
seta3 verde: 0.5 0.5 1 0.5 0.5 1.7
seta3 verde: 0.5 1 0.5 0.5 1.7 0.5
passo: Dois cubinhos: na parede comum, sai de um e entra no outro.
poligono3 lilas: 1 0 0 1 1 0 1 1 1 1 0 1
poligono3 lilas: 0 1 0 1 1 0 1 1 1 0 1 1
poligono3 lilas: 0 0 1 1 0 1 1 1 1 0 1 1
poligono3 ambar: 1 1 0 1 2 0 1 2 1 1 1 1
poligono3 ambar: 0 2 0 1 2 0 1 2 1 0 2 1
poligono3 ambar: 0 1 1 1 1 1 1 2 1 0 2 1
seta3 erro: 0.5 1 0.5 0.5 1.45 0.5
seta3 erro: 0.5 1 0.5 0.5 0.55 0.5
passo: Junte todos: só sobram as faces de fora.
poligono3 lilas: 1 0 0 1 2 0 1 2 1 1 0 1
poligono3 lilas: 0 2 0 1 2 0 1 2 1 0 2 1
poligono3 lilas: 0 0 1 1 0 1 1 2 1 0 2 1
seta3 verde: 1 0.5 0.5 1.7 0.5 0.5
seta3 verde: 1 1.5 0.5 1.7 1.5 0.5
seta3 verde: 0.5 0.5 1 0.5 0.5 1.7
seta3 verde: 0.5 1.5 1 0.5 1.5 1.7
seta3 verde: 0.5 2 0.5 0.5 2.7 0.5
```

## De onde vem, em um cubo

Faça o cubo de lado 1, com cantos em $(0, 0, 0)$ e $(1, 1, 1)$. Comece pelas duas faces que olham para o eixo $x$:

```conta
O par de faces em $x$
\text{face } x = 1,\; \vec{n} = (1, 0, 0): \; \iint P(1, y, z)\, dy\, dz | só a casa $P$ atravessa essa parede
\text{face } x = 0,\; \vec{n} = (-1, 0, 0): \; -\iint P(0, y, z)\, dy\, dz | a normal para fora aponta para trás
P(1, y, z) - P(0, y, z) = \int_0^1 P_x\, dx | teorema fundamental, na direção $x$
\text{as duas juntas} = \iiint P_x\, dV | a diferença entre as paredes é a soma lá dentro
\text{seis faces} = \iiint (P_x + Q_y + R_z)\, dV | os pares em $y$ e em $z$ dão $Q_y$ e $R_z$
```

Um sólido qualquer se enche de cubinhos, e as paredes comuns se cancelam, como na figura.

## Usar: seis faces de uma vez

**Fluxo de $\vec{F} = (x, 2y, 3z)$ para fora do cubo de lado 1.**

### 1. Direto

Seis integrais, uma por face

### 2. Com Gauss: o divergente

$1 + 2 + 3 = 6$

### 3. Integre no cubo

$6 \cdot \text{volume}$

### 4. Resultado

6

Agora pelo caminho longo, para ver os dois lados baterem:

```conta
As seis faces, uma por uma
x = 1: \; \vec{F} \cdot (1, 0, 0) = x = 1 | na face, $x$ vale 1; área 1, fluxo 1
x = 0: \; \vec{F} \cdot (-1, 0, 0) = -x = 0 | nesta, $x$ vale 0
y = 1: \; \vec{F} \cdot (0, 1, 0) = 2y = 2 | fluxo 2
y = 0: \; \vec{F} \cdot (0, -1, 0) = -2y = 0 | nada passa
z = 1: \; \vec{F} \cdot (0, 0, 1) = 3z = 3 | fluxo 3
z = 0: \; \vec{F} \cdot (0, 0, -1) = -3z = 0 | nada passa
1 + 0 + 2 + 0 + 3 + 0 = 6 | o **mesmo** 6 do divergente
```

## Com esfera

**$\vec{F} = (x^3, y^3, z^3)$, para fora da esfera de raio 1.** Por dentro, em [esféricas](/conceitos/coordenadas-cilindricas-e-esfericas):

```conta
Lado 1: o divergente na bola
\nabla \cdot \vec{F} = 3x^2 + 3y^2 + 3z^2 = 3\rho^2 | derive cada casa na sua letra
\iiint 3\rho^2 \cdot \ambar{\rho^2\operatorname{sen}\varphi}\, d\rho\, d\varphi\, d\theta | com o fator das esféricas
\int_0^1 3\rho^4\, d\rho = \left[\frac{3\rho^5}{5}\right]_0^1 = \frac{3}{5} | do centro à casca
\int_0^{\pi} \operatorname{sen}\varphi\, d\varphi \cdot \int_0^{2\pi} d\theta = 2 \cdot 2\pi = 4\pi | os dois ângulos
\frac{3}{5} \cdot 4\pi = \frac{12\pi}{5} | o total
```

```conta
Lado 2: o fluxo na casca
\vec{n} = (x, y, z) | na esfera de raio 1, a normal é o próprio ponto
\vec{F} \cdot \vec{n} = x^4 + y^4 + z^4 | multiplique casa por casa
\iint z^4\, dS = 2\pi\int_0^{\pi} \cos^4\varphi\operatorname{sen}\varphi\, d\varphi | $z = \cos\varphi$ na esfera de raio 1
= 2\pi\left[-\frac{\cos^5\varphi}{5}\right]_0^{\pi} = 2\pi \cdot \frac{2}{5} = \frac{4\pi}{5} | $\cos\pi = -1$ e $\cos 0 = 1$
3 \cdot \frac{4\pi}{5} = \frac{12\pi}{5} | por simetria, $x^4$ e $y^4$ dão o mesmo: **bateu**
```

## Quando a superfície é aberta

Fluxo por uma cúpula, sem o chão? **Tampe**, use Gauss e **subtraia** a tampa:

$$
\text{cúpula} = \iiint \operatorname{div} \vec{F}\, dV - \text{chão}
$$

```conta
$(y, x, z)$ pela cúpula $z = 1 - x^2 - y^2$
\nabla \cdot \vec{F} = 0 + 0 + 1 = 1 | $y$ não tem $x$; $x$ não tem $y$; $z$ em $z$ dá 1
\iiint 1\, dV = \int_0^{2\pi}\int_0^1 (1 - r^2)\, r\, dr\, d\theta | é o volume embaixo da cúpula
= 2\pi\left(\frac{1}{2} - \frac{1}{4}\right) = \frac{\pi}{2} | o fluxo **total**, cúpula mais chão
\text{chão: } \vec{F} \cdot (0, 0, -1) = -z = 0 | no chão $z = 0$, e a normal para fora aponta para baixo
\text{cúpula} = \frac{\pi}{2} - 0 = \frac{\pi}{2} | subtraia a tampa
```

Deu o mesmo da [conta direta](/conceitos/fluxo-de-um-campo).

## Volume pela casca

Com $\vec{F} = (x, y, z)$, o divergente é 3:

$$
V = \frac{1}{3}\iint_S (x, y, z) \cdot \vec{n}\, dS
$$

```conta
O volume da bola, sem integral tripla
(x, y, z) \cdot \vec{n} = R | na esfera, o vetor e a normal têm a mesma direção
\iint_S R\, dS = R \cdot 4\pi R^2 | constante vezes a área
V = \frac{1}{3} \cdot 4\pi R^3 = \frac{4}{3}\pi R^3 | divida por 3: a fórmula conhecida
```

É o primo do [planímetro](/conceitos/teorema-de-green): programas de modelagem 3D calculam o volume de uma peça percorrendo só os triângulos da **superfície**.

> [!nao] Superfície aberta
>
> Gauss só vale para superfícies **fechadas**. Tampe primeiro.

> [!nao] Fonte escondida
>
> $\frac{(x, y, z)}{r^3}$ tem divergente zero fora da origem, mas o fluxo pela esfera é $4\pi$. O campo não existe no centro, e o teorema não se aplica com ele lá dentro.

```conta
De onde vem esse $4\pi$
\vec{F} \cdot \vec{n} = \frac{(x, y, z)}{R^3} \cdot \frac{(x, y, z)}{R} | na esfera de raio $R$, $r = R$
= \frac{R^2}{R^4} = \frac{1}{R^2} | a soma dos quadrados é $R^2$: constante
\frac{1}{R^2} \cdot 4\pi R^2 = 4\pi | vezes a área: o raio cancela, e qualquer esfera dá o mesmo
```

> [!sim] Divergente zero
>
> Então o fluxo total é zero, e o fluxo por **duas** superfícies com a mesma borda é igual. Troque a difícil pela fácil.

## O que a lei de Gauss diz

Para a eletricidade, o fluxo que sai de uma caixa fechada conta as cargas lá dentro:

$$
\iint_S \vec{E} \cdot \vec{n}\, dS = \frac{q_{\text{dentro}}}{\varepsilon_0}
$$

A forma da caixa não importa, nem onde está a carga. Cargas de **fora** não contam: o que entra por um lado sai pelo outro.

## Indo mais fundo: por que o navio flutua

A água empurra o casco em cada ponto, na perpendicular, com pressão que cresce com a profundidade: $p = \rho g h$. A força total é a soma de todos os empurrões na superfície torta do casco, um pesadelo. Agora use uma versão de Gauss: a soma dos empurrões na casca é a soma, no volume, da **variação da pressão**. E a pressão varia igual em toda parte: $\rho g$ por metro. Resultado:

$$
\text{empuxo} = \rho\, g\, V
$$

Densidade da água, vezes gravidade, vezes **volume** submerso. É o peso da água que caberia ali: o **princípio de Arquimedes**. A forma do casco sumiu da conta. Um navio de aço flutua porque, oco, ocupa muito volume. Derreta-o em um bloco, e ele afunda. Arquimedes chegou a isso pensando na banheira. Dois mil anos depois, virou um caso particular de um teorema sobre qualquer campo.

## Treine

**1.** Fluxo de $(2x, 3y, -z)$ para fora de uma esfera de volume 10.

> [!resposta] Ver a resposta
>
> Divergente: $2 + 3 - 1 = 4$, constante.
>
> $\iiint 4\, dV = 4 \cdot 10$ = **40**.

**2.** Fluxo de $(yz, xz, xy)$ para fora de um cubo.

> [!resposta] Ver a resposta
>
> $yz$ em $x$: 0. $xz$ em $y$: 0. $xy$ em $z$: 0.
>
> O divergente é $0$, e a integral dele também. Fluxo **zero**: tudo o que entra sai.

**3.** O fluxo de $(x, y, z)$ para fora de um sólido é 36. Qual é o volume?

> [!resposta] Ver a resposta
>
> O divergente é $1 + 1 + 1 = 3$.
>
> Então $3V = 36$.
>
> $V = \frac{36}{3}$ = **12**.
