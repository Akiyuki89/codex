> [!definicao]
>
> A **mediatriz** do segmento $AB$ reúne os pontos à mesma distância de $A$ e de $B$. A **bissetriz** reúne os pontos à mesma distância de **duas retas**.

> [!analogia] Cortar o bolo com justiça
>
> Dois postos de saúde, $A$ e $B$: quem deve ir a qual? Trace a linha em que tanto faz. De um lado, $A$ é mais perto; do outro, $B$. Essa fronteira é a **mediatriz**. Agora um pedaço de pizza para dois: a faca passa no meio da ponta, com a mesma distância às duas bordas. É a **bissetriz**.

```figura
titulo: Tanto faz ir para A ou para B
plano: -1 9 -1 7
altura: igual
controle: t -2 2 1 0.25
leitura: até A: {raiz((4+t+0-1)^2+(3-1.5*t-1)^2)}   até B: {raiz((4+t-7)^2+(3-1.5*t-5)^2)}
segmento neutro: 1 1 7 5
curva verde: 3-1.5*(x-4)
ponto neutro: 1 1 | A @ 0.6 1.5
ponto neutro: 7 5 | B @ 7.4 5.5
tracejado lilas: 1 1 4+t 3-1.5*t
tracejado lilas: 7 5 4+t 3-1.5*t
ponto ambar: 4+t 3-1.5*t
```

## Achar a mediatriz

**De $A = (1, 1)$ e $B = (7, 5)$.**

### 1. O meio

$(4, 3)$

### 2. Inclinação de AB

$\frac{4}{6} = \frac{2}{3}$

### 3. Perpendicular

$m = -\frac{3}{2}$

### 4. Monte

$y - 3 = -\frac{3}{2}(x - 4)$

Arrumando: $y = -1,5x + 9$. Teste um ponto dela, $(2, 6)$: até $A$ há $\sqrt{1 + 25}$, até $B$ há $\sqrt{25 + 1}$. Iguais.

## O outro caminho: a definição

Escreva “a distância até $A$ é igual à distância até $B$”, ao quadrado:

$$
(x - 1)^2 + (y - 1)^2 = (x - 7)^2 + (y - 5)^2
$$

Os quadrados se cancelam dos dois lados, e sobra $12x + 8y = 72$, isto é, $3x + 2y = 18$. É a **mesma** reta. Este caminho não precisa de meio nem de inclinação, e funciona até com $AB$ em pé.

> [!atencao] Lugar geométrico
>
> É o nome de “todos os pontos que cumprem uma regra”. Escreve-se a regra com $x$ e $y$, simplifica-se, e a figura aparece. A [circunferência](/conceitos/equacao-reduzida-da-circunferencia) e as [cônicas](/conceitos/de-onde-vem-as-conicas) nascem assim.

## Achar a bissetriz

A regra é igualar as **distâncias às duas retas**. Para $3x + 4y - 10 = 0$ e $4x - 3y - 5 = 0$:

$$
\frac{|3x + 4y - 10|}{5} = \frac{|4x - 3y - 5|}{5}
$$

Tirar o módulo dá **dois** casos, com $+$ e com $-$:

- $3x + 4y - 10 = 4x - 3y - 5$, ou $x - 7y + 5 = 0$;
- $3x + 4y - 10 = -(4x - 3y - 5)$, ou $7x + y - 15 = 0$.

As duas passam em $(2, 1)$, que é onde as retas se cruzam. E são perpendiculares: $1 \cdot 7 + (-7) \cdot 1 = 0$.

```figura
titulo: Duas retas, duas bissetrizes
plano: -4 4 -3 3
altura: igual
curva neutro: 0.25*x
curva neutro: 2*x
curva verde: tan((atan(0.25)+atan(2))/2)*x
curva lilas: tan((atan(0.25)+atan(2))/2+pi/2)*x
arco ambar: 0 0 1.2 atan(0.25)*180/pi (atan(0.25)+atan(2))*90/pi
arco ambar: 0 0 1.4 (atan(0.25)+atan(2))*90/pi atan(2)*180/pi
```

Uma divide o ângulo apertado, a outra divide o aberto.

> [!nao] A média das inclinações não é a bissetriz
>
> Entre $m = 0$ e $m = 2$, a bissetriz não tem $m = 1$. O ângulo de $m = 2$ é 63,4°, a metade é 31,7°, e a inclinação é $0,62$.

## Com vetores

Some os **unitários** das duas direções: o resultado aponta para o meio do ângulo. Os tamanhos precisam ser iguais antes, senão a soma puxa para o mais comprido.

## Os centros do triângulo

- As três **mediatrizes** se cruzam no centro do círculo que passa pelos **vértices**.
- As três **bissetrizes** se cruzam no centro do círculo que encosta nos **lados**, por dentro.

Onde instalar uma antena à mesma distância de três cidades? No cruzamento das mediatrizes. Os dois círculos têm conta própria em [circunferência por três pontos](/conceitos/circunferencia-por-tres-pontos).

## Treine

**1.** Mediatriz de $(0, 0)$ e $(6, 0)$.

> [!resposta] Ver a resposta
>
> $x = 3$, em pé.

**2.** Mediatriz de $(1, 2)$ e $(5, 4)$.

> [!resposta] Ver a resposta
>
> Meio $(3, 3)$, $m = -2$: $y = -2x + 9$.

**3.** Bissetrizes dos eixos $x$ e $y$.

> [!resposta] Ver a resposta
>
> $y = x$ e $y = -x$.
