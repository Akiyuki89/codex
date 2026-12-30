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

**$(6, -4)$ e $(-9, 6)$ são paralelos?** Em xis: $6 \cdot 6 - (-4)(-9) = 36 - 36 = 0$. **Sim.** O número é $k = -1,5$, negativo: sentidos opostos, e mesmo assim paralelos.

> [!sim] Por que o xis e não a fração
>
> $\frac{-9}{6} = \frac{6}{-4}$ também funciona, mas trava se houver um zero embaixo. Multiplicar em xis nunca trava.

## Perpendiculares

O produto escalar dá zero, porque o cosseno de 90° é zero.

**$(6, -4)$ e $(2, 3)$ são perpendiculares?** $12 - 12 = 0$. **Sim.**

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

Confira: $a(-b) + b \cdot a = 0$. **Sempre** dá zero. Trocar o sinal do outro, $(b, -a)$, gira para o lado contrário.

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

$\overrightarrow{AB} = (4, 2)$ e $\overrightarrow{DC} = (4, 2)$: iguais, então é paralelogramo. $\overrightarrow{AD} = (-1, 2)$, e $(4, 2) \cdot (-1, 2) = -4 + 4 = 0$: um canto reto. **É um retângulo.**

## Indo mais fundo: o vetor nulo

O $\vec{0}$ passa nos **dois** testes, com qualquer seta. Por combinação, ele é considerado paralelo e perpendicular a todos. Parece estranho, mas evita escrever “exceto o zero” em cada teorema.

## Treine

**1.** $(2, 5)$ e $(10, -4)$: paralelos, perpendiculares ou nada?

> [!resposta] Ver a resposta
>
> $20 - 20 = 0$ no escalar: **perpendiculares**.

**2.** $(3, 7)$ e $(6, 15)$?

> [!resposta] Ver a resposta
>
> Xis: $45 - 42 = 3$. Escalar: $18 + 105 \neq 0$. **Nada**, quase paralelos.

**3.** Dê um vetor perpendicular a $(-5, 2)$.

> [!resposta] Ver a resposta
>
> $(-2, -5)$ ou $(2, 5)$, ou qualquer múltiplo.
