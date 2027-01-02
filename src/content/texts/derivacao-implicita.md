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

```conta
Do círculo à inclinação
(x^2)' + (y^2)' = (25)' | derive a equação inteira, termo a termo
2x + 2y \cdot y' = 0 | $y^2$ é “algo ao quadrado”: $2y$, vezes a derivada do algo, $y'$
2y \cdot y' = -2x | passe para o outro lado o que não tem $y'$
y' = -\frac{2x}{2y} = -\frac{x}{y} | divida por $2y$ e corte o 2
(3, 4): \; y' = -\frac{3}{4} | use os **dois** números do ponto
```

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

```conta
A última linha: derivar $x^2y^3$
f = x^2 \qquad g = y^3 | são duas funções de $x$ multiplicadas
f' = 2x \qquad g' = 3y^2 \cdot y' | na segunda, a cadeia traz o $y'$
2x \cdot y^3 + x^2 \cdot 3y^2y' | regra do produto
= 2xy^3 + 3x^2y^2y' | arrume
```

> [!nao] Esquecer o produto em xy
>
> $xy$ é a multiplicação de **duas funções** de $x$. A derivada é $1 \cdot y + x \cdot y'$, e não só $y'$.

## Um exemplo completo

**Tangente a $x^3 + y^3 = 6xy$ no ponto $(3, 3)$.** Essa curva, o **fólio de Descartes**, tem um laço, e isolar $y$ seria um pesadelo.

```conta
Tangente ao fólio em $(3, 3)$
3x^2 + 3y^2y' = 6(1 \cdot y + x \cdot y') | derive; em $xy$, regra do produto
3x^2 + 3y^2y' = 6y + 6xy' | distribua o 6
3y^2y' - 6xy' = 6y - 3x^2 | tudo com $y'$ de um lado, o resto do outro
y'(3y^2 - 6x) = 6y - 3x^2 | $y'$ em evidência
y' = \frac{6y - 3x^2}{3y^2 - 6x} = \frac{2y - x^2}{y^2 - 2x} | isole e divida tudo por 3
(3, 3): \; y' = \frac{6 - 9}{9 - 6} = -1 | troque $x$ e $y$ por 3
y - 3 = -1(x - 3) \Rightarrow x + y = 6 | a reta tangente
```

```figura
titulo: O fólio de Descartes e a tangente em (3, 3)
plano: -4 6 -4 5
altura: igual
nivel verde: x^3+y^3-6*x*y 0
curva lilas: 6-x
ponto ambar: 3 3 | (3, 3) @ 4.1 3.4
```

## Por que não isolar?

No círculo, dá: $y = \pm\sqrt{25 - x^2}$. Mas são **duas** funções, a de cima e a de baixo, e a derivada tem raiz. Na metade de cima, pela cadeia:

$$
y' = \frac{-2x}{2\sqrt{25 - x^2}} = -\frac{x}{\sqrt{25 - x^2}}
$$

Em $x = 3$: $-\frac{3}{\sqrt{16}} = -\frac{3}{4}$, igual ao de antes. Pela implícita, uma conta só serve para as duas metades. O sinal de $y$ no resultado escolhe a certa.

> [!atencao] Precisa do ponto inteiro
>
> Em $x = 3$ há dois pontos no círculo, $(3, 4)$ e $(3, -4)$, com inclinações $-\frac{3}{4}$ e $\frac{3}{4}$. Só o $x$ não basta.

## Segunda derivada

Derive $y' = -\frac{x}{y}$ de novo, pelo quociente, e troque o $y'$ que aparecer:

```conta
Derivar outra vez
y'' = -\frac{1 \cdot y - x \cdot y'}{y^2} | regra do quociente em $\frac{x}{y}$
= -\frac{y - x\left(-\frac{x}{y}\right)}{y^2} | troque $y'$ por $-\frac{x}{y}$
= -\frac{y + \frac{x^2}{y}}{y^2} | menos com menos dá mais
= -\frac{y^2 + x^2}{y^3} | multiplique em cima e embaixo por $y$
= -\frac{25}{y^3} | a equação do círculo diz que $x^2 + y^2 = 25$
```

Em $(3, 4)$: $-\frac{25}{64}$. Negativa: a metade de cima tem forma de boné.

## Indo mais fundo: curvas que não são funções

Um gráfico de função não pode ter dois $y$ para o mesmo $x$. O círculo, a elipse e o fólio têm. Ainda assim, cada um deles **tem tangentes**. A implícita funciona porque, bem de perto, um pedacinho da curva **é** o gráfico de uma função, menos em alguns pontos especiais.

Quais? Aqueles em que o denominador de $y'$ zera. No círculo, $y = 0$: os pontos da esquerda e da direita, onde a tangente fica em pé. No fólio, também a **origem**, onde a curva passa por cima de si mesma e há duas tangentes. O [teorema da função implícita](/conceitos/teorema-da-funcao-implicita) transforma essa observação em uma garantia.

## Treine

**1.** Ache $y'$ em $xy = 12$.

> [!resposta] Ver a resposta
>
> Produto à esquerda, constante à direita: $1 \cdot y + x \cdot y' = 0$.
>
> $xy' = -y$, então **$y' = -\frac{y}{x}$**.
>
> Confira em $(3, 4)$: dá $-\frac{4}{3}$. E $y = \frac{12}{x}$ tem $y' = -\frac{12}{9} = -\frac{4}{3}$.

**2.** Ache $y'$ em $x^2 + 3y^2 = 7$, no ponto $(2, 1)$.

> [!resposta] Ver a resposta
>
> Derive: $2x + 6y \cdot y' = 0$. Isole: $y' = -\frac{2x}{6y} = -\frac{x}{3y}$.
>
> Em $(2, 1)$: $-\frac{2}{3 \cdot 1}$ = **$-\frac{2}{3}$**.

**3.** Ache $y'$ em $e^y = x + y$.

> [!resposta] Ver a resposta
>
> Derive: $e^y \cdot y' = 1 + y'$.
>
> Junte: $e^yy' - y' = 1$. Evidência: $y'(e^y - 1) = 1$.
>
> $$
> y' = \frac{1}{e^y - 1}
> $$
