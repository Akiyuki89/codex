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

## Newton: acrescentar um ponto

$$
p(x) = 2 + 1(x - 1) + 1(x - 1)(x - 2)
$$

O 2 acerta o primeiro ponto. O segundo termo acerta o segundo sem estragar o primeiro. O terceiro acerta o terceiro sem estragar os dois. Chegou um ponto novo? **Some** um termo, sem refazer.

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
> $5 + 2x$.

**2.** Parábola por $(0, 0)$, $(1, 1)$, $(2, 4)$.

> [!resposta] Ver a resposta
>
> $x^2$.

**3.** Interpolei 4 pontos que estavam em uma reta. Que grau sai?

> [!resposta] Ver a resposta
>
> **1**: o polinômio é único, e a reta já serve.
