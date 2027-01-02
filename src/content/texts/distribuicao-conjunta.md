> [!definicao]
>
> A **distribuição conjunta** de $X$ e $Y$ dá a chance de cada **par**: $p(x, y) = P(X = x \text{ e } Y = y)$. As **marginais** são os totais das linhas e das colunas:

$$
p_X(x) = \sum_y p(x, y) \qquad p_Y(y) = \sum_x p(x, y)
$$

> [!analogia] A planilha do cinema
>
> Cada linha é um filme, cada coluna, um dia da semana, e em cada casa, a fatia do público. Quer saber só dos filmes? Some cada linha e escreva na **margem** direita. Só dos dias? Some as colunas e escreva na margem de baixo. É daí que vem o nome “marginal”.

```figura
titulo: Casas, linhas e colunas
plano: 0 10 -0.6 6.6
altura: 290
eixos: nenhum
passo: A conjunta: seis casas que somam 1.
retangulo verde: 2.4 3 2 2 | 0,10 @ 3.4 4
retangulo verde: 4.4 3 2 2 | 0,20 @ 5.4 4
retangulo verde: 6.4 3 2 2 | 0,10 @ 7.4 4
retangulo verde: 2.4 1 2 2 | 0,30 @ 3.4 2
retangulo verde: 4.4 1 2 2 | 0,20 @ 5.4 2
retangulo verde: 6.4 1 2 2 | 0,10 @ 7.4 2
texto neutro: 1.2 4 | X = 0
texto neutro: 1.2 2 | X = 1
texto neutro: 3.4 5.6 | Y = 0
texto neutro: 5.4 5.6 | Y = 1
texto neutro: 7.4 5.6 | Y = 2
passo: Some cada linha: a marginal de X.
retangulo neutro: 2.4 3 2 2 | 0,10 @ 3.4 4
retangulo neutro: 4.4 3 2 2 | 0,20 @ 5.4 4
retangulo neutro: 6.4 3 2 2 | 0,10 @ 7.4 4
retangulo neutro: 2.4 1 2 2 | 0,30 @ 3.4 2
retangulo neutro: 4.4 1 2 2 | 0,20 @ 5.4 2
retangulo neutro: 6.4 1 2 2 | 0,10 @ 7.4 2
texto neutro: 1.2 4 | X = 0
texto neutro: 1.2 2 | X = 1
texto lilas: 9.2 4 | 0,40
texto lilas: 9.2 2 | 0,60
passo: Some cada coluna: a marginal de Y.
retangulo neutro: 2.4 3 2 2 | 0,10 @ 3.4 4
retangulo neutro: 4.4 3 2 2 | 0,20 @ 5.4 4
retangulo neutro: 6.4 3 2 2 | 0,10 @ 7.4 4
retangulo neutro: 2.4 1 2 2 | 0,30 @ 3.4 2
retangulo neutro: 4.4 1 2 2 | 0,20 @ 5.4 2
retangulo neutro: 6.4 1 2 2 | 0,10 @ 7.4 2
texto neutro: 3.4 5.6 | Y = 0
texto neutro: 5.4 5.6 | Y = 1
texto neutro: 7.4 5.6 | Y = 2
texto ambar: 3.4 0.3 | 0,40
texto ambar: 5.4 0.3 | 0,40
texto ambar: 7.4 0.3 | 0,20
```

## Ler a tabela da figura

**$P(X = 1 \text{ e } Y = 0)$:** a casa, $0{,}30$.

**$P(X = 1)$:** a linha inteira, $0{,}60$.

**$P(X + Y = 2)$:** as casas (0, 2) e (1, 1): $0{,}10 + 0{,}20 = 0{,}30$.

**$P(Y = 0 \mid X = 1)$:** só a linha de baixo, $\frac{0{,}30}{0{,}60} = 50\%$.

```conta
As duas margens, somadas
P(X = 1) = 0,30 + 0,20 + 0,10 = 0,60 | a linha $X = 1$: somamos todos os valores de $Y$
P(X = 0) = 0,10 + 0,20 + 0,10 = 0,40 | a linha $X = 0$
0,40 + 0,60 = 1 | a margem das linhas fecha
P(Y = 0 \mid X = 1) = \frac{0,30}{0,60} = 0,5 | a casa sobre o total da linha
```

## Na contínua

A casa vira um ponto do plano, e a tabela, uma **superfície** $f(x, y)$ de volume total 1. A chance de cair em uma região é o volume em cima dela, uma [integral dupla](/conceitos/integrais-duplas):

$$
P\big((X, Y) \in R\big) = \iint_R f(x, y)\,dA
$$

A marginal: integre a **outra** variável.

$$
f_X(x) = \int f(x, y)\,dy
$$

**Exemplo:** $f(x, y) = x + y$ no quadrado de 0 a 1.

### 1. Volume total

$\int_0^1\int_0^1 (x + y)\,dy\,dx = 1$ ✓

### 2. Marginal de X

$\int_0^1 (x + y)\,dy = x + \frac{1}{2}$

### 3. $P(X < 0{,}5)$

$\left[\frac{x^2}{2} + \frac{x}{2}\right]_0^{0,5} = 0{,}375$

```conta
As integrais, abertas
\int_0^1 (x + y)\,dy = \left[xy + \frac{y^2}{2}\right]_{y=0}^{y=1} | integre em $y$; o $x$ fica parado, como se fosse um número
= x + \frac{1}{2} | em $y = 1$; em $y = 0$ tudo é zero: é a marginal de $X$
\int_0^1 \left(x + \frac{1}{2}\right)dx = \left[\frac{x^2}{2} + \frac{x}{2}\right]_0^1 | agora integre em $x$
= \frac{1}{2} + \frac{1}{2} = 1 | o volume total: é densidade mesmo
P(X < 0,5) = \frac{0,25}{2} + \frac{0,5}{2} = 0,375 | a mesma antiderivada, de 0 até $0,5$
```

```conta
Mesmas margens, recheios diferentes
\begin{matrix} 0,25 & 0,25 \\ 0,25 & 0,25 \end{matrix} | tabela 1: cada linha e cada coluna soma $0,5$
\begin{matrix} 0,5 & 0 \\ 0 & 0,5 \end{matrix} | tabela 2: cada linha e cada coluna também soma $0,5$
0,25 \ne 0,5 | a chance de os dois serem 0 muda: a margem não viu a diferença
```

> [!atencao] As margens não contam a história toda
>
> Duas tabelas podem ter as **mesmas** margens e recheios diferentes. Saber quantos alunos fazem música e quantos fazem inglês não diz quantos fazem os dois.

> [!sim] Conferência rápida
>
> A margem direita soma 1, a de baixo soma 1, e o recheio soma 1. São três chances de achar um erro de conta.

## Treine

**1.** Na tabela, $P(Y \ge 1)$.

> [!resposta] Ver a resposta
>
> Some as colunas $Y = 1$ e $Y = 2$:
>
> $$
> 0{,}40 + 0{,}20 = 0{,}60
> $$
>
> Ou pelo contrário: $1 - P(Y = 0) = 1 - 0{,}40 = 0{,}60$ ✓

**2.** Na tabela, $E(X)$ e $E(Y)$.

> [!resposta] Ver a resposta
>
> Use as margens.
>
> $$
> E(X) = 0 \cdot 0{,}4 + 1 \cdot 0{,}6 = 0{,}6
> $$
>
> $$
> E(Y) = 0 \cdot 0{,}4 + 1 \cdot 0{,}4 + 2 \cdot 0{,}2 = 0{,}8
> $$

**3.** $f(x, y) = 4xy$ no quadrado de 0 a 1. Ache a marginal de $X$.

> [!resposta] Ver a resposta
>
> Integre a **outra** variável, com $x$ parado:
>
> $$
> \int_0^1 4xy\,dy = 4x\left[\frac{y^2}{2}\right]_0^1
> $$
>
> $$
> 4x \cdot \frac{1}{2} = 2x
> $$
