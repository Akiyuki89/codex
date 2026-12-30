> [!definicao]
>
> A **exponencial** de uma matriz quadrada é definida pela [série](/conceitos/series-de-taylor-e-maclaurin) de $e^x$:

$$
e^A = I + A + \frac{A^2}{2!} + \frac{A^3}{3!} + \dots
$$

Essa soma sempre converge.

> [!analogia] Juros a cada instante
>
> Juro anual é [potência](/conceitos/potencias-de-matrizes): $A^k$, de ano em ano. Juro **contínuo** é exponencial: cresce a cada piscar de olhos. Quando várias contas emprestam umas às outras o tempo todo, a taxa é uma matriz, e o saldo no instante $t$ é $e^{At}$ vezes o saldo de hoje.

```figura
titulo: Exponencial do giro e da escala
plano: -4 4 -3.2 3.2
altura: igual
controle: a -0.4 0.3 -0.1 0.05
controle: c 0 9 3 0.25
leitura: em t = {c}: cresceu {exp(a*c)} vezes e girou {c} radianos
parametrica neutro: 2*exp(a*t)*cos(t) 2*exp(a*t)*sen(t) 0 9
ponto lilas: 2 0
seta ambar: 0 0 2*exp(a*c)*cos(c) 2*exp(a*c)*sen(c)
```

## Se é diagonal, é fácil

$$
e^{\begin{pmatrix} 2 & 0 \\ 0 & -1 \end{pmatrix}} = \begin{pmatrix} e^2 & 0 \\ 0 & e^{-1} \end{pmatrix}
$$

E, se $A = PDP^{-1}$, então $e^A = Pe^DP^{-1}$: a mesma história das [potências](/conceitos/potencias-de-matrizes).

> [!nao] Não é casa por casa
>
> Fora da diagonal, $e^A$ **não** é a tabela com $e$ elevado a cada número. $e^0 = I$, e não uma matriz cheia de 1.

## Resolver um sistema que muda

A equação $x' = kx$ tem solução $x = x_0e^{kt}$. Com várias variáveis:

$$
\vec{x}\,' = A\vec{x} \;\Rightarrow\; \vec{x}(t) = e^{At}\,\vec{x}_0
$$

É a **mesma** fórmula.

**$x' = 4x + y$, $y' = 2x + 3y$, começando em $(3, 0)$.**

### 1. Autovalores e autovetores

$5$: $(1, 1)$. $2$: $(1, -2)$

### 2. Parta o começo

$(3, 0) = 2(1, 1) + (1, -2)$

### 3. Cada um no seu ritmo

$\vec{x}(t) = 2e^{5t}(1, 1) + e^{2t}(1, -2)$

Compare com as potências: lá, $5^k$. Aqui, $e^{5t}$. Passo a passo contra tempo corrido.

## Quando estabiliza

| | Passo a passo, $A^k$ | Contínuo, $e^{At}$ |
| --- | --- | --- |
| Morre se | $\lvert\lambda\rvert < 1$ | parte real $< 0$ |
| Gira se | $\lambda$ complexo | $\lambda$ complexo |

> [!nao] Não confunda os dois testes
>
> $\lambda = 0,5$ encolhe no passo a passo e **cresce** no contínuo, porque $e^{0,5t}$ cresce.

## O giro mais elegante

Com $J = \begin{pmatrix} 0 & -1 \\ 1 & 0 \end{pmatrix}$, tem-se $J^2 = -I$, como o $i$. A série se separa em cosseno e seno:

$$
e^{\theta J} = \begin{pmatrix} \cos\theta & -\operatorname{sen}\theta \\ \operatorname{sen}\theta & \cos\theta \end{pmatrix}
$$

É a fórmula de Euler em matrizes. A ordem “ande sempre de lado” repetida o tempo todo dá uma **rotação**.

## Quando a soma do expoente não separa

$e^{A + B} = e^Ae^B$ só vale se $AB = BA$. Virar à direita e andar não é o mesmo que andar e virar à direita. Mas sempre vale:

- $e^{A}e^{-A} = I$: exponencial **sempre** tem inversa.
- $\det(e^A) = e^{\text{traço de } A}$.

> [!sim] Se A se anula, a série acaba
>
> Com $N^2 = 0$, $e^{N} = I + N$, exato. Por isso $e^{t\begin{pmatrix} 0 & 1 \\ 0 & 0 \end{pmatrix}} = \begin{pmatrix} 1 & t \\ 0 & 1 \end{pmatrix}$: posição que aumenta em linha reta, com velocidade constante.

## Treine

**1.** $e^{A}$ para $A = \begin{pmatrix} 0 & 0 \\ 0 & \ln 3 \end{pmatrix}$.

> [!resposta] Ver a resposta
>
> $\begin{pmatrix} 1 & 0 \\ 0 & 3 \end{pmatrix}$.

**2.** Autovalores de $A$: $-1$ e $-3$. O que faz $e^{At}\vec{x}_0$ quando $t$ cresce?

> [!resposta] Ver a resposta
>
> Vai a **zero**.

**3.** Traço de $A$ é zero. Quanto é $\det(e^A)$?

> [!resposta] Ver a resposta
>
> $1$: a área se conserva.
