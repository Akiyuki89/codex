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

## Com esfera

**$\vec{F} = (x^3, y^3, z^3)$, para fora da esfera de raio 1.** O divergente é $3(x^2 + y^2 + z^2) = 3\rho^2$. Em [esféricas](/conceitos/coordenadas-cilindricas-e-esfericas):

$$
4\pi\int_0^1 3\rho^2 \cdot \rho^2\, d\rho = \frac{12\pi}{5}
$$

## Quando a superfície é aberta

Fluxo por uma cúpula, sem o chão? **Tampe**, use Gauss e **subtraia** a tampa:

$$
\text{cúpula} = \iiint \operatorname{div} \vec{F}\, dV - \text{chão}
$$

**$(y, x, z)$ pela cúpula $z = 1 - x^2 - y^2$.** Divergente 1: a integral é o volume, $\frac{\pi}{2}$. No chão, $z = 0$ e a normal aponta para baixo: fluxo $-z = 0$. Logo, a cúpula leva $\frac{\pi}{2}$, como na [conta direta](/conceitos/fluxo-de-um-campo).

## Volume pela casca

Com $\vec{F} = (x, y, z)$, o divergente é 3:

$$
V = \frac{1}{3}\iint_S (x, y, z) \cdot \vec{n}\, dS
$$

É o primo do [planímetro](/conceitos/teorema-de-green): programas de modelagem 3D calculam o volume de uma peça percorrendo só os triângulos da **superfície**.

> [!nao] Superfície aberta
>
> Gauss só vale para superfícies **fechadas**. Tampe primeiro.

> [!nao] Fonte escondida
>
> $\frac{(x, y, z)}{r^3}$ tem divergente zero fora da origem, mas o fluxo pela esfera é $4\pi$. O campo não existe no centro, e o teorema não se aplica com ele lá dentro.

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
> $4 \cdot 10 = 40$.

**2.** Fluxo de $(yz, xz, xy)$ para fora de um cubo.

> [!resposta] Ver a resposta
>
> Divergente zero: zero.

**3.** O fluxo de $(x, y, z)$ para fora de um sólido é 36. Qual é o volume?

> [!resposta] Ver a resposta
>
> 12.
