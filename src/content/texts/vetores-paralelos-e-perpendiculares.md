> [!definicao]
>
> Para $\vec{u} = (a, b)$ e $\vec{v} = (c, d)$, não nulos:

$$
\text{paralelos: } ad - bc = 0 \qquad\qquad \text{perpendiculares: } ac + bd = 0
$$

> [!analogia] Trilhos e cruzamento
>
> Os dois trilhos do trem vão sempre para o mesmo lado: são **paralelos**, e um nunca encontra o outro. No cruzamento da cidade, uma rua corta a outra de frente: são **perpendiculares**, e andar em uma não faz você avançar nada na outra. Entre esses dois extremos ficam todas as esquinas tortas.

```figura
titulo: Os dois testes ao mesmo tempo
plano: -5 5 -4.4 4.4
altura: igual
controle: c -4 4 2 1
controle: d -4 4 3 1
leitura: escalar: 4·{c} + 2·{d} = {4*c+2*d}   em xis: 4·{d} − 2·{c} = {4*d-2*c}
tracejado neutro: -5 -2.5 5 2.5
tracejado neutro: -2.2 4.4 2.2 -4.4
seta verde: 0 0 4 2
seta lilas: 0 0 c d
```

Leve a seta lilás às linhas tracejadas. Em uma, o xis zera. Na outra, o escalar zera. Tente $(-2, 4)$ e $(2, 1)$.

## Paralelos

São múltiplos: $\vec{v} = k\vec{u}$.

```conta
De onde vem o teste em xis
c = ka \qquad d = kb | $\vec{v} = k\vec{u}$, em cada componente
ad - bc = a(kb) - b(ka) | troque $d$ e $c$ pelo que eles valem
= kab - kab = 0 | as duas parcelas são iguais: dá zero
```

O contrário também vale. Se $ad = bc$, com $a$ e $b$ diferentes de zero, divida os dois lados por $ab$: sai $\frac{d}{b} = \frac{c}{a}$. As duas componentes foram multiplicadas pelo mesmo número.

**$(6, -4)$ e $(-9, 6)$ são paralelos?** Em xis: $6 \cdot 6 - (-4)(-9) = 36 - 36 = 0$. **Sim.** O número é $k = -1,5$, negativo: sentidos opostos, e mesmo assim paralelos.

> [!sim] Por que o xis e não a fração
>
> $\frac{-9}{6} = \frac{6}{-4}$ também funciona, mas trava se houver um zero embaixo. Multiplicar em xis nunca trava.

## Perpendiculares

```conta
De onde vem o teste do escalar
ac + bd = \lVert \vec{u} \rVert \lVert \vec{v} \rVert \cos\theta | as duas formas do produto escalar
\theta = 90° \;\Rightarrow\; \cos\theta = 0 | o cosseno do ângulo reto é zero
ac + bd = \lVert \vec{u} \rVert \lVert \vec{v} \rVert \cdot 0 = 0 | qualquer coisa vezes zero é zero
```

**$(6, -4)$ e $(2, 3)$ são perpendiculares?** $6 \cdot 2 + (-4) \cdot 3 = 12 - 12 = 0$. **Sim.**

A palavra **ortogonal** quer dizer a mesma coisa e é a preferida em Álgebra Linear.

## Virar uma seta 90°

Troque os números de lugar e troque o sinal de **um** deles:

$$
(a, b) \;\to\; (-b, a)
$$

```figura
titulo: De (3, 1) para (−1, 3)
plano: -3 4.4 -0.8 4
altura: igual
passo: A seta (3, 1): 3 de lado, 1 para cima.
seta verde: 0 0 3 1 | (3, 1) @ 3.4 1.5
poligono verde: 0 0 3 0 3 1
passo: Gire o triângulo inteiro: agora 3 para cima e 1 para trás.
seta verde: 0 0 3 1 | (3, 1) @ 3.4 1.5
poligono verde: 0 0 3 0 3 1
seta lilas: 0 0 -1 3 | (−1, 3) @ -1 3.5
poligono lilas: 0 0 0 3 -1 3
```

```conta
Sempre dá 90° e o mesmo tamanho
(a, b) \cdot (-b, a) = a(-b) + b \cdot a | o produto escalar da seta com a virada
= -ab + ab = 0 | zero: fazem ângulo reto
\sqrt{(-b)^2 + a^2} = \sqrt{a^2 + b^2} | o tamanho não mudou: são os mesmos quadrados
(3, 1) \cdot (-1, 3) = -3 + 3 = 0 | com os números da figura
```

Trocar o sinal do outro, $(b, -a)$, gira para o lado contrário.

## Achar o valor que falta

**Para que $k$ os vetores $(k, 6)$ e $(3, -2)$ são…**

### 1. Perpendiculares: escalar zero

$3k - 12 = 0$

### 2. Resolva

$k = 4$

### 3. Paralelos: xis zero

$-2k - 18 = 0$

### 4. Resolva

$k = -9$

> [!nao] O erro de prova
>
> Os dois testes são parecidos e a pressa troca um pelo outro. **Perpendicular é o que soma** ($ac + bd$, reto na mesma ordem). **Paralelo é o que cruza** ($ad - bc$, em xis).

## Descobrir um retângulo

**$A = (1, 1)$, $B = (5, 3)$, $C = (4, 5)$, $D = (0, 3)$ é um retângulo?**

```conta
Dois testes bastam
\overrightarrow{AB} = (5 - 1,\; 3 - 1) = (4, 2) | um lado: chegada menos saída
\overrightarrow{DC} = (4 - 0,\; 5 - 3) = (4, 2) | o lado oposto é o mesmo vetor: é paralelogramo
\overrightarrow{AD} = (0 - 1,\; 3 - 1) = (-1, 2) | o outro lado que sai de $A$
(4, 2) \cdot (-1, 2) = -4 + 4 = 0 | o canto em $A$ é reto
\text{paralelogramo com}\allowbreak \text{ um canto reto} | é um **retângulo**
```

## Indo mais fundo: o vetor nulo

O $\vec{0}$ passa nos **dois** testes, com qualquer seta. Por combinação, ele é considerado paralelo e perpendicular a todos. Parece estranho, mas evita escrever “exceto o zero” em cada teorema.

## Treine

**1.** $(2, 5)$ e $(10, -4)$: paralelos, perpendiculares ou nada?

> [!resposta] Ver a resposta
>
> Escalar: $2 \cdot 10 + 5 \cdot (-4) = 20 - 20 = 0$.
>
> Deu zero: são **perpendiculares**.

**2.** $(3, 7)$ e $(6, 15)$?

> [!resposta] Ver a resposta
>
> Xis: $3 \cdot 15 - 7 \cdot 6 = 45 - 42 = 3$. Não é zero, então não são paralelos.
>
> Escalar: $3 \cdot 6 + 7 \cdot 15 = 18 + 105 = 123$. Não são perpendiculares.
>
> **Nada**, mas quase paralelos.

**3.** Dê um vetor perpendicular a $(-5, 2)$.

> [!resposta] Ver a resposta
>
> Troque os números de lugar e o sinal de um: $(-5, 2) \to (-2, -5)$.
>
> Confira: $(-5)(-2) + 2(-5) = 10 - 10 = 0$.
>
> **$(-2, -5)$**, ou $(2, 5)$, ou qualquer múltiplo.
