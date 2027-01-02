> [!definicao]
>
> Dados $n$ pontos com $x$ **diferentes**, existe **um único** polinômio de grau no máximo $n - 1$ que passa por todos. Achá-lo é **interpolar**.

> [!analogia] A cerca viva
>
> Você tem algumas estacas fincadas e quer uma cerca lisa que passe **exatamente** em todas. Com duas estacas, uma reta resolve. Com três, uma curva simples. Quanto mais estacas, mais a cerca precisa se contorcer para não errar nenhuma.

```figura
titulo: Mova o ponto do meio
plano: -0.6 4.6 -1.4 5.4
altura: 300
controle: m -1 5 4 0.25
leitura: parábola por (0, 1), (2, {m}) e (4, 2)
curva verde: 1*(x-2)*(x-4)/8+m*x*(x-4)/(-4)+2*x*(x-2)/8
ponto ambar: 0 1
ponto ambar: 2 m
ponto ambar: 4 2
```

```conta
Por que só existe um
p(x) \text{ e } q(x) | suponha dois polinômios de grau até 2 que passam pelos mesmos 3 pontos
d(x) = p(x) - q(x) | a diferença também tem grau até 2
d(x_1) = d(x_2) = d(x_3) = 0 | nos pontos dados, os dois valem o mesmo $y$
\text{3 raízes, grau até 2} | um polinômio de grau 2 tem no máximo 2 raízes, a não ser que seja o zero
d(x) = 0 \;\Rightarrow\; p = q | os dois eram o mesmo
```

Com $n$ pontos a conta é igual: $n$ raízes são demais para um grau até $n - 1$.

## Pelo sistema

**Por $(1, 2)$, $(2, 3)$, $(3, 6)$, com $y = a + bx + cx^2$.**

### 1. Um ponto, uma equação

$a + b + c = 2$; $a + 2b + 4c = 3$; $a + 3b + 9c = 6$

### 2. Subtraia vizinhas

$b + 3c = 1$; $b + 5c = 3$

### 3. Resolva

$c = 1$, $b = -2$, $a = 3$

### 4. Confira

$3 - 2x + x^2$ em $x = 3$: $6$ ✓

---

```conta
As subtrações dos passos 2 e 3
(a + 2b + 4c) - (a + b + c) = 3 - 2 | segunda menos primeira
b + 3c = 1 | o $a$ some
(a + 3b + 9c) - (a + 2b + 4c) = 6 - 3 | terceira menos segunda
b + 5c = 3 | o $a$ some de novo
2c = 2 \;\Rightarrow\; c = 1 | subtraia as duas linhas novas
b = 1 - 3 \cdot 1 = -2 | volte à segunda linha
a = 2 - b - c = 2 + 2 - 1 = 3 | volte à primeira equação: $p(x) = 3 - 2x + x^2$
```

A matriz desse sistema é a de [Vandermonde](/conceitos/determinante-de-vandermonde), cujo determinante nunca é zero se os $x$ são diferentes. Daí a garantia de “existe e é único”.

## Lagrange: sem sistema

Monte peças que valem **1 em um ponto e 0 nos outros**. Para $x = 1$, entre $1, 2, 3$:

$$
L_1(x) = \frac{(x - 2)(x - 3)}{(1 - 2)(1 - 3)}
$$

Em cima, zera em 2 e em 3. Embaixo, o número que faz dar 1 em $x = 1$. A resposta:

$$
p(x) = 2L_1(x) + 3L_2(x) + 6L_3(x)
$$

É uma [combinação linear](/conceitos/combinacao-linear), e as coordenadas são os próprios $y$. Lagrange escolheu uma **base** em que o sistema já vem resolvido.

```conta
A peça do primeiro ponto
L_1(2) = \frac{(2-2)(2-3)}{(1-2)(1-3)} = 0 | em $x = 2$, o primeiro parêntese de cima zera
L_1(3) = \frac{(3-2)(3-3)}{(1-2)(1-3)} = 0 | em $x = 3$, zera o segundo
L_1(1) = \frac{(1-2)(1-3)}{(1-2)(1-3)} = 1 | em $x = 1$, em cima e embaixo são iguais
L_1(x) = \frac{(x-2)(x-3)}{2} | embaixo: $(-1)(-2) = 2$
```

```conta
Juntar as três peças
L_2(x) = \frac{(x-1)(x-3)}{-1} | feita do mesmo jeito: embaixo, $(2-1)(2-3) = -1$
L_3(x) = \frac{(x-1)(x-2)}{2} | embaixo, $(3-1)(3-2) = 2$
2L_1 = (x-2)(x-3) = x^2 - 5x + 6 | o $y$ do primeiro ponto é 2, que corta com o 2 de baixo
3L_2 = -3(x^2 - 4x + 3) = -3x^2 + 12x - 9 | o $y$ do segundo é 3
6L_3 = 3(x^2 - 3x + 2) = 3x^2 - 9x + 6 | o $y$ do terceiro é 6, e $\frac{6}{2} = 3$
x^2: \; 1 - 3 + 3 = 1 | some os coeficientes de $x^2$
x: \; -5 + 12 - 9 = -2 | os de $x$
\text{sem } x: \; 6 - 9 + 6 = 3 | os números: $p(x) = x^2 - 2x + 3$, o mesmo de antes
```

## Newton: acrescentar um ponto

$$
p(x) = 2 + 1(x - 1) + 1(x - 1)(x - 2)
$$

O 2 acerta o primeiro ponto. O segundo termo acerta o segundo sem estragar o primeiro. O terceiro acerta o terceiro sem estragar os dois. Chegou um ponto novo? **Some** um termo, sem refazer.

```conta
De onde vêm os números 2, 1 e 1
p(x) = c_0 + c_1(x - 1) + c_2(x - 1)(x - 2) | o molde de Newton
p(1) = c_0 = 2 | em $x = 1$, os outros dois termos zeram
p(2) = 2 + c_1 \cdot 1 = 3 \;\Rightarrow\; c_1 = 1 | em $x = 2$, só o terceiro zera
p(3) = 2 + 1 \cdot 2 + c_2 \cdot 2 \cdot 1 = 6 | em $x = 3$, entram todos
4 + 2c_2 = 6 \;\Rightarrow\; c_2 = 1 | passe o 4 e divida por 2
```

> [!nao] Passar por todos não é acertar
>
> Com 11 pontos espaçados por igual em uma curva mansa, o polinômio de grau 10 pode acertar todos e, entre os últimos, dar pulos enormes. É o **fenômeno de Runge**. Mais pontos, pior.

O remédio: juntar os pontos nas pontas (nós de Chebyshev), ou usar vários polinômios curtos emendados, as [splines](/conceitos/splines).

> [!nao] Prever fora dos pontos
>
> Fora do intervalo, o termo de maior grau manda e a curva dispara. Interpolar é ler **entre** os dados.

## Interpolar ou ajustar?

Se os dados são **exatos** (uma tabela de senos), interpole. Se têm **erro** de medida, [ajuste](/conceitos/ajustar-outras-curvas) uma curva simples, que não passa por nenhum e entende todos.

> [!sim] Segredo dividido
>
> Quero que quaisquer 3 de 5 diretores abram o cofre, e 2 não consigam nada. Escolho uma parábola com o segredo em $p(0)$ e dou um ponto a cada um. Três pontos determinam a parábola. Com dois, **qualquer** segredo ainda é possível. É o esquema de Shamir, usado de verdade, com contas em números inteiros que dão a volta.

## Treine

**1.** Reta por $(0, 5)$ e $(2, 9)$.

> [!resposta] Ver a resposta
>
> Use $y = a + bx$. Em $x = 0$: $a = 5$.
>
> Em $x = 2$: $5 + 2b = 9$, então $b = 2$.
>
> **$y = 5 + 2x$**.

**2.** Parábola por $(0, 0)$, $(1, 1)$, $(2, 4)$.

> [!resposta] Ver a resposta
>
> Use $y = a + bx + cx^2$. Em $x = 0$: $a = 0$.
>
> Em 1: $b + c = 1$. Em 2: $2b + 4c = 4$, ou $b + 2c = 2$.
>
> Subtraia: $c = 1$, e então $b = 0$.
>
> **$y = x^2$**.

**3.** Interpolei 4 pontos que estavam em uma reta. Que grau sai?

> [!resposta] Ver a resposta
>
> O polinômio de grau até 3 por 4 pontos é único. A reta já passa pelos 4, e tem grau 1.
>
> Logo ela é o polinômio: sai grau **1**, com os coeficientes de $x^2$ e $x^3$ iguais a zero.
