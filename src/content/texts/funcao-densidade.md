> [!definicao]
>
> Uma variável contínua $X$ tem uma **função densidade** $f(x) \ge 0$, com área total 1. A chance de $X$ cair entre $a$ e $b$ é a área nesse pedaço:

$$
P(a \le X \le b) = \int_a^b f(x)\,dx \qquad \int_{-\infty}^{\infty} f(x)\,dx = 1
$$

> [!analogia] Manteiga no pão
>
> Você tem um tablete de manteiga (1 inteiro) e espalha no pão, mais grosso em uns lugares, mais fino em outros. Quanta manteiga há **em um ponto**? Nenhuma: um ponto não tem tamanho. Quanta há **em uma fatia** do pão? Aí sim: espessura vezes largura. A densidade é a **espessura**. A chance é a **manteiga** da fatia.

```figura
titulo: A chance é a área da fatia
plano: -0.4 4.4 -0.06 0.62
altura: 260
controle: a 0 3 0.5 0.25
controle: d 0 1 1 0.25
leitura: entre {a} e {a+d}: área {(a+d)^2*(12-(a+d)*2)/64-a^2*(12-a*2)/64}
area verde: 3*x*(4-x)/32 a a+d
curva lilas: 3*x*(4-x)/32 0 4
```

## Passo a passo

**O tempo (em horas) de uma tarefa tem densidade $f(x) = \frac{x}{2}$, para $x$ de 0 a 2.**

### 1. É densidade mesmo?

$\int_0^2 \frac{x}{2}\,dx = \left[\frac{x^2}{4}\right]_0^2 = 1$ ✓

### 2. Chance de demorar menos de 1 hora

$\left[\frac{x^2}{4}\right]_0^1 = \frac{1}{4}$

### 3. Entre 1 e 2 horas

$1 - \frac{1}{4} = \frac{3}{4}$

```conta
As três contas, abertas
\int \frac{x}{2}\,dx = \frac{1}{2} \cdot \frac{x^2}{2} = \frac{x^2}{4} | o $\frac{1}{2}$ sai; a integral de $x$ é $\frac{x^2}{2}$
\frac{2^2}{4} - \frac{0^2}{4} = 1 - 0 = 1 | de 0 a 2: a área toda, como se exige
P(X < 1) = \frac{1^2}{4} - 0 = \frac{1}{4} | de 0 a 1
P(1 \le X \le 2) = \frac{2^2}{4} - \frac{1^2}{4} = \frac{3}{4} | de 1 a 2: o mesmo que $1 - \frac{1}{4}$
```

Como a curva sobe, os tempos longos são mais prováveis.

## A altura não é a chance

Uma variável espalhada por igual entre 0 e $0{,}5$ tem densidade $f(x) = 2$: a altura **passa de 1**. Sem problema: a área é $2 \cdot 0{,}5 = 1$. A altura diz “quanta chance **por unidade**”, como quilômetros **por hora** não são quilômetros.

Para uma faixinha estreita, vale a aproximação

$$
P(x \le X \le x + \Delta) \approx f(x) \cdot \Delta
$$

```conta
Testar a aproximação com $f(x) = \frac{x}{2}$
f(1) \cdot 0,1 = 0,5 \cdot 0,1 = 0,05 | altura em 1 vezes a largura $0,1$
\frac{1,1^2}{4} - \frac{1^2}{4} = \frac{1,21 - 1}{4} = 0,0525 | a área de verdade entre 1 e 1,1
0,05 \approx 0,0525 | bem perto; com fatia mais fina, mais perto ainda
```

> [!atencao] P(X = 1,70) é zero
>
> A chance de alguém ter **exatamente** 1,7000000... m é zero. O que se mede é “entre 1,695 e 1,705”, e isso tem área. Por isso, nas contínuas, $<$ e $\le$ dão o mesmo resultado.

## Discreta e contínua, lado a lado

| | Discreta | Contínua |
| --- | --- | --- |
| Tem | $p(x)$ | $f(x)$ |
| Total 1 | soma | integral |
| Chance | some barras | área |
| Altura passa de 1? | nunca | pode |

## Achar a constante

**$f(x) = c(4x - x^2)$ de 0 a 4. Quanto vale $c$?**

```conta
Exigir que a área seja 1
\int_0^4 c(4x - x^2)\,dx = 1 | toda densidade tem área total 1
c\left[2x^2 - \frac{x^3}{3}\right]_0^4 = 1 | $4x$ integra para $2x^2$, e $x^2$, para $\frac{x^3}{3}$
c\left(2 \cdot 16 - \frac{64}{3}\right) = 1 | ponha 4; em 0 tudo some
c\left(\frac{96 - 64}{3}\right) = \frac{32c}{3} = 1 | $32 = \frac{96}{3}$: mesmo denominador
c = \frac{3}{32} | multiplique por 3 e divida por 32
```

É a curva da figura.

> [!sim] Se você ainda não viu integral
>
> Pense só em **área**. Para retângulos e triângulos, a geometria resolve. No exemplo de cima, a área até 1 é um triângulo de base 1 e altura $\frac{1}{2}$: $\frac{1}{4}$ ✓.

## Treine

**1.** $f(x) = 2x$ entre 0 e 1. Ache $P(X < 0{,}5)$.

> [!resposta] Ver a resposta
>
> A integral de $2x$ é $x^2$.
>
> $$
> \big[x^2\big]_0^{0,5} = 0{,}5^2 - 0^2 = 0{,}25
> $$
>
> Pelo desenho: triângulo de base $0{,}5$ e altura $2 \cdot 0{,}5 = 1$. A área é $\frac{0{,}5 \cdot 1}{2} = 0{,}25$ ✓

**2.** $f(x) = c$ entre 3 e 7. Quanto vale $c$?

> [!resposta] Ver a resposta
>
> É um retângulo de largura $7 - 3 = 4$ e altura $c$. A área tem de ser 1:
>
> $$
> 4c = 1 \quad\Rightarrow\quad c = \frac{1}{4} = 0{,}25
> $$

**3.** Na questão 1, $P(X > 0{,}9)$.

> [!resposta] Ver a resposta
>
> De $0{,}9$ até 1:
>
> $$
> \big[x^2\big]_{0,9}^{1} = 1^2 - 0{,}9^2 = 1 - 0{,}81 = 0{,}19
> $$
