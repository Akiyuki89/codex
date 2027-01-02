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

```conta
Arrumar a equação
y - 3 = -\frac{3}{2}(x - 4) | ponto $(4, 3)$, inclinação $-\frac{3}{2}$
y - 3 = -1,5x + 6 | $-1,5 \cdot (-4) = 6$
y = -1,5x + 9 | passe o $-3$ para a direita
```

Teste um ponto dela, $(2, 6)$: até $A$ há $\sqrt{1 + 25}$, até $B$ há $\sqrt{25 + 1}$. Iguais.

## O outro caminho: a definição

Escreva “a distância até $A$ é igual à distância até $B$”, ao quadrado:

$$
(x - 1)^2 + (y - 1)^2 = (x - 7)^2 + (y - 5)^2
$$

```conta
Abrir e cancelar
x^2 - 2x + 1 + y^2 - 2y + 1 | o lado esquerdo, aberto
x^2 - 14x + 49 + y^2 - 10y + 25 | o lado direito, aberto
-2x - 2y + 2 = -14x - 10y + 74 | iguale: $x^2$ e $y^2$ estão nos dois lados e cancelam
12x + 8y = 72 | passe as letras para a esquerda e o 2 para a direita
3x + 2y = 18 | divida tudo por 4
y = -1,5x + 9 | isole o $y$: é a **mesma** reta
```

Este caminho não precisa de meio nem de inclinação, e funciona até com $AB$ em pé.

> [!atencao] Lugar geométrico
>
> É o nome de “todos os pontos que cumprem uma regra”. Escreve-se a regra com $x$ e $y$, simplifica-se, e a figura aparece. A [circunferência](/conceitos/equacao-reduzida-da-circunferencia) e as [cônicas](/conceitos/de-onde-vem-as-conicas) nascem assim.

## Achar a bissetriz

A regra é igualar as **distâncias às duas retas**. Para $3x + 4y - 10 = 0$ e $4x - 3y - 5 = 0$:

$$
\frac{|3x + 4y - 10|}{5} = \frac{|4x - 3y - 5|}{5}
$$

Tirar o módulo dá **dois** casos, com $+$ e com $-$:

```conta
Os dois casos do módulo
3x + 4y - 10 = 4x - 3y - 5 | com $+$; o 5 de baixo cancelou, porque é igual nos dois lados
-x + 7y - 5 = 0 | passe tudo para a esquerda
x - 7y + 5 = 0 | troque os sinais: a primeira bissetriz
3x + 4y - 10 = -4x + 3y + 5 | com $-$: todos os sinais da direita trocam
7x + y - 15 = 0 | passe tudo para a esquerda: a segunda bissetriz
```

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

```conta
A bissetriz de $(3, 4)$ e $(1, 0)$
\frac{(3, 4)}{5} = (0,6;\; 0,8) | o unitário da primeira direção
(1, 0) | a segunda já mede 1
(0,6;\; 0,8) + (1, 0) = (1,6;\; 0,8) | a soma dos unitários
m = \frac{0,8}{1,6} = 0,5 | a inclinação da bissetriz
\arctan 0,5 \approx 26,6° | é a metade de $\arctan\frac{4}{3} \approx 53,1°$
```

## Os centros do triângulo

- As três **mediatrizes** se cruzam no centro do círculo que passa pelos **vértices**.
- As três **bissetrizes** se cruzam no centro do círculo que encosta nos **lados**, por dentro.

Onde instalar uma antena à mesma distância de três cidades? No cruzamento das mediatrizes. Os dois círculos têm conta própria em [circunferência por três pontos](/conceitos/circunferencia-por-tres-pontos).

## Treine

**1.** Mediatriz de $(0, 0)$ e $(6, 0)$.

> [!resposta] Ver a resposta
>
> O meio é $(3, 0)$, e $AB$ está deitado.
>
> A perpendicular a uma reta deitada fica em pé.
>
> **$x = 3$**.

**2.** Mediatriz de $(1, 2)$ e $(5, 4)$.

> [!resposta] Ver a resposta
>
> Meio: $\left(\frac{1 + 5}{2},\; \frac{2 + 4}{2}\right) = (3, 3)$.
>
> Inclinação de $AB$: $\frac{2}{4} = \frac{1}{2}$; a perpendicular tem $m = -2$.
>
> $y - 3 = -2(x - 3)$, e então **$y = -2x + 9$**.

**3.** Bissetrizes dos eixos $x$ e $y$.

> [!resposta] Ver a resposta
>
> A distância até o eixo $x$ é $|y|$, e até o eixo $y$ é $|x|$.
>
> Iguale: $|y| = |x|$.
>
> São dois casos: **$y = x$ e $y = -x$**.
