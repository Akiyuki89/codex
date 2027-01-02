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

```conta
A série, casa por casa
D^k = \begin{pmatrix} 2^k & 0 \\ 0 & (-1)^k \end{pmatrix} | cada potência fica na diagonal
1 + 2 + \frac{2^2}{2!} + \frac{2^3}{3!} + \dots = e^2 | a soma da primeira casa é a série de $e^x$ em 2
1 - 1 + \frac{1}{2!} - \frac{1}{3!} + \dots = e^{-1} | a da segunda casa, em $-1$
0 + 0 + 0 + \dots = 0 | fora da diagonal nunca entra nada
```

E, se $A = PDP^{-1}$, então $e^A = Pe^DP^{-1}$: a mesma história das [potências](/conceitos/potencias-de-matrizes).

```conta
Por que o $P$ sai para fora
e^A = I + PDP^{-1} + \frac{PD^2P^{-1}}{2!} + \dots | troque cada $A^k$ por $PD^kP^{-1}$
= P\left(I + D + \frac{D^2}{2!} + \dots\right)P^{-1} | $P$ em evidência à esquerda, e $P^{-1}$ à direita
= Pe^DP^{-1} | dentro do parêntese está a série de $e^D$
```

```conta
Com $A = \begin{pmatrix} 2 & 1 \\ 1 & 2 \end{pmatrix}$
3 \text{ em } (1, 1) \quad 1 \text{ em } (1, -1) | os autovalores e as direções
Pe^D = \begin{pmatrix} e^3 & e \\ e^3 & -e \end{pmatrix} | coluna 1 vezes $e^3$, coluna 2 vezes $e$
\frac{1}{2}\begin{pmatrix} e^3 & e \\ e^3 & -e \end{pmatrix}\begin{pmatrix} 1 & 1 \\ 1 & -1 \end{pmatrix} | vezes $P^{-1}$
e^A = \frac{1}{2}\begin{pmatrix} e^3+e & e^3-e \\ e^3-e & e^3+e \end{pmatrix} | multiplique
\frac{e^3 + e}{2} \approx 11,4 \quad \frac{e^3 - e}{2} \approx 8,7 | em números: nada a ver com $e^2 \approx 7,4$ e $e^1 \approx 2,7$
```

> [!nao] Não é casa por casa
>
> Fora da diagonal, $e^A$ **não** é a tabela com $e$ elevado a cada número. $e^0 = I$, e não uma matriz cheia de 1.

## Resolver um sistema que muda

A equação $x' = kx$ tem solução $x = x_0e^{kt}$. Com várias variáveis:

$$
\vec{x}\,' = A\vec{x} \;\Rightarrow\; \vec{x}(t) = e^{At}\,\vec{x}_0
$$

É a **mesma** fórmula.

```conta
Por que resolve
e^{At} = I + At + \frac{A^2t^2}{2!} + \frac{A^3t^3}{3!} + \dots | a série, com $At$ no lugar de $A$
(e^{At})' = A + A^2t + \frac{A^3t^2}{2!} + \dots | derive em $t$, termo a termo: $\frac{2t}{2!} = t$, $\frac{3t^2}{3!} = \frac{t^2}{2!}$
= A\left(I + At + \frac{A^2t^2}{2!} + \dots\right) = Ae^{At} | $A$ em evidência: voltou a mesma série
\vec{x}\,' = Ae^{At}\vec{x}_0 = A\vec{x} | cumpre a equação
\vec{x}(0) = e^{0}\vec{x}_0 = \vec{x}_0 | e começa no lugar certo
```

**$x' = 4x + y$, $y' = 2x + 3y$, começando em $(3, 0)$.**

### 1. Autovalores e autovetores

$5$: $(1, 1)$. $2$: $(1, -2)$

### 2. Parta o começo

$(3, 0) = 2(1, 1) + (1, -2)$

### 3. Cada um no seu ritmo

$\vec{x}(t) = 2e^{5t}(1, 1) + e^{2t}(1, -2)$

---

```conta
Separar e conferir
x = 2e^{5t} + e^{2t} \quad y = 2e^{5t} - 2e^{2t} | as duas coordenadas da solução
x' = 10e^{5t} + 2e^{2t} | derive o $x$
4x + y = (8 + 2)e^{5t} + (4 - 2)e^{2t} | o lado direito da primeira equação
= 10e^{5t} + 2e^{2t} | **igual** a $x'$
x(0) = 2 + 1 = 3 \quad y(0) = 2 - 2 = 0 | e em $t = 0$ dá $(3, 0)$
```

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

```conta
Como a série se separa
J^2 = -I \quad J^3 = -J \quad J^4 = I | as potências andam em roda, como as do $i$
e^{\theta J} = I + \theta J - \frac{\theta^2}{2!}I - \frac{\theta^3}{3!}J + \frac{\theta^4}{4!}I + \dots | troque na série
\left(1 - \frac{\theta^2}{2!} + \frac{\theta^4}{4!} - \dots\right)I = \cos\theta\,I | junte o que multiplica $I$: é a série do cosseno
\left(\theta - \frac{\theta^3}{3!} + \dots\right)J = \operatorname{sen}\theta\,J | e o que multiplica $J$: a do seno
e^{\theta J} = \cos\theta\,I + \operatorname{sen}\theta\,J | escrito em tabela, é a matriz do giro
```

É a fórmula de Euler em matrizes. A ordem “ande sempre de lado” repetida o tempo todo dá uma **rotação**.

## Quando a soma do expoente não separa

$e^{A + B} = e^Ae^B$ só vale se $AB = BA$. Virar à direita e andar não é o mesmo que andar e virar à direita. Mas sempre vale:

- $e^{A}e^{-A} = I$: exponencial **sempre** tem inversa.
- $\det(e^A) = e^{\text{traço de } A}$.

```conta
As duas últimas, conferidas
e^Ae^{-A} = e^{A - A} = e^0 = I | $A$ e $-A$ comutam: o expoente pode somar
\det(Pe^DP^{-1}) = \det(e^D) | os determinantes de $P$ e $P^{-1}$ se cancelam
= e^{\lambda_1} \cdot e^{\lambda_2} = e^{\lambda_1 + \lambda_2} | a diagonal de $e^D$; produto de potências soma expoentes
= e^{\text{traço}} | a soma dos autovalores é o traço
```

> [!sim] Se A se anula, a série acaba
>
> Com $N^2 = 0$, $e^{N} = I + N$, exato. Por isso $e^{t\begin{pmatrix} 0 & 1 \\ 0 & 0 \end{pmatrix}} = \begin{pmatrix} 1 & t \\ 0 & 1 \end{pmatrix}$: posição que aumenta em linha reta, com velocidade constante.

## Treine

**1.** $e^{A}$ para $A = \begin{pmatrix} 0 & 0 \\ 0 & \ln 3 \end{pmatrix}$.

> [!resposta] Ver a resposta
>
> É diagonal: $e^0 = 1$ e $e^{\ln 3} = 3$.
>
> $$
> \begin{pmatrix} 1 & 0 \\ 0 & 3 \end{pmatrix}
> $$

**2.** Autovalores de $A$: $-1$ e $-3$. O que faz $e^{At}\vec{x}_0$ quando $t$ cresce?

> [!resposta] Ver a resposta
>
> $\vec{x}(t) = c_1e^{-t}\vec{v}_1 + c_2e^{-3t}\vec{v}_2$.
>
> $e^{-t}$ e $e^{-3t}$ vão a zero quando $t$ cresce.
>
> Vai a **zero**, e no fim pela direção do $-1$, que é mais lenta.

**3.** Traço de $A$ é zero. Quanto é $\det(e^A)$?

> [!resposta] Ver a resposta
>
> $\det(e^A) = e^{\text{traço}} = e^0 = 1$: a área se conserva.
