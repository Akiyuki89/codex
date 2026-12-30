> [!definicao]
>
> Em $x^2 + y^2 = 25$, o $y$ depende do $x$, mas está **implícito**, misturado. A **derivação implícita** deriva a equação inteira, sem isolar, lembrando que $y$ é uma função de $x$. Por isso, cada $y$ derivado traz um $y'$ junto.

> [!analogia] O casal amarrado pela corda
>
> Duas pessoas andam ligadas por uma corda esticada. Você não tem uma fórmula para a posição de uma em função da outra. Tem só a **regra da corda**: a distância não muda. Mesmo assim, se uma anda para cá, dá para saber quanto a outra **tem** de andar. A equação é a corda.

```figura
titulo: A tangente ao círculo x² + y² = 25
plano: -8 8 -6 6.5
altura: igual
controle: g 10 350 50 10
leitura: em ({5*cos(g*pi/180)}; {5*sen(g*pi/180)}), y' = {-cos(g*pi/180)/sen(g*pi/180)}
circulo neutro: 0 0 5
segmento verde: 0 0 5*cos(g*pi/180) 5*sen(g*pi/180)
segmento lilas: 5*cos(g*pi/180)+4*sen(g*pi/180) 5*sen(g*pi/180)-4*cos(g*pi/180) 5*cos(g*pi/180)-4*sen(g*pi/180) 5*sen(g*pi/180)+4*cos(g*pi/180)
ponto ambar: 5*cos(g*pi/180) 5*sen(g*pi/180)
```

## A receita

**Ache $y'$ em $x^2 + y^2 = 25$.**

### 1. Derive os dois lados

$2x + 2y \cdot y' = 0$

### 2. Junte os y'

$2y \cdot y' = -2x$

### 3. Isole

$y' = -\frac{x}{y}$

### 4. Use no ponto

Em $(3, 4)$: $y' = -\frac{3}{4}$

O passo 1 tem uma [cadeia](/conceitos/regra-da-cadeia) escondida. $y^2$ é “algo ao quadrado”: $2y$, vezes a derivada do algo, $y'$.

> [!sim] Confira com a geometria
>
> O raio até $(3, 4)$ tem inclinação $\frac{4}{3}$. A tangente é perpendicular: $-\frac{3}{4}$. Certo.

## O dicionário

| Termo | Derivada em relação a x |
| --- | --- |
| $x^3$ | $3x^2$ |
| $y^3$ | $3y^2 y'$ |
| $\operatorname{sen} y$ | $\cos y \cdot y'$ |
| $xy$ | $y + x y'$ |
| $x^2 y^3$ | $2xy^3 + 3x^2y^2 y'$ |

> [!nao] Esquecer o produto em xy
>
> $xy$ é a multiplicação de **duas funções** de $x$. A derivada é $1 \cdot y + x \cdot y'$, e não só $y'$.

## Um exemplo completo

**Tangente a $x^3 + y^3 = 6xy$ no ponto $(3, 3)$.** Essa curva, o **fólio de Descartes**, tem um laço, e isolar $y$ seria um pesadelo.

$$
3x^2 + 3y^2 y' = 6y + 6x y'
$$

$$
y'(3y^2 - 6x) = 6y - 3x^2 \quad\Rightarrow\quad y' = \frac{2y - x^2}{y^2 - 2x}
$$

Em $(3, 3)$: $\frac{6 - 9}{9 - 6} = -1$. A tangente é $y - 3 = -(x - 3)$, ou $x + y = 6$.

```figura
titulo: O fólio de Descartes e a tangente em (3, 3)
plano: -4 6 -4 5
altura: igual
nivel verde: x^3+y^3-6*x*y 0
curva lilas: 6-x
ponto ambar: 3 3 | (3, 3) @ 4.1 3.4
```

## Por que não isolar?

No círculo, dá: $y = \pm\sqrt{25 - x^2}$. Mas são **duas** funções, a de cima e a de baixo, e a derivada tem raiz. Pela implícita, uma conta só serve para as duas metades. O sinal de $y$ no resultado escolhe a certa.

> [!atencao] Precisa do ponto inteiro
>
> Em $x = 3$ há dois pontos no círculo, $(3, 4)$ e $(3, -4)$, com inclinações $-\frac{3}{4}$ e $\frac{3}{4}$. Só o $x$ não basta.

## Segunda derivada

Derive $y' = -\frac{x}{y}$ de novo, pelo quociente, e troque o $y'$ que aparecer:

$$
y'' = -\frac{y - x y'}{y^2} = -\frac{y + \frac{x^2}{y}}{y^2} = -\frac{x^2 + y^2}{y^3} = -\frac{25}{y^3}
$$

## Indo mais fundo: curvas que não são funções

Um gráfico de função não pode ter dois $y$ para o mesmo $x$. O círculo, a elipse e o fólio têm. Ainda assim, cada um deles **tem tangentes**. A implícita funciona porque, bem de perto, um pedacinho da curva **é** o gráfico de uma função, menos em alguns pontos especiais.

Quais? Aqueles em que o denominador de $y'$ zera. No círculo, $y = 0$: os pontos da esquerda e da direita, onde a tangente fica em pé. No fólio, também a **origem**, onde a curva passa por cima de si mesma e há duas tangentes. O [teorema da função implícita](/conceitos/teorema-da-funcao-implicita) transforma essa observação em uma garantia.

## Treine

**1.** Ache $y'$ em $xy = 12$.

> [!resposta] Ver a resposta
>
> $y + xy' = 0$, então $y' = -\frac{y}{x}$.

**2.** Ache $y'$ em $x^2 + 3y^2 = 7$, no ponto $(2, 1)$.

> [!resposta] Ver a resposta
>
> $2x + 6yy' = 0$, $y' = -\frac{x}{3y} = -\frac{2}{3}$.

**3.** Ache $y'$ em $e^y = x + y$.

> [!resposta] Ver a resposta
>
> $e^y y' = 1 + y'$, então $y' = \frac{1}{e^y - 1}$.
