> [!definicao]
>
> A equação $ay'' + by' + cy = 0$ vira uma equação do segundo grau, a **equação característica**:

$$
ar^2 + br + c = 0
$$

As raízes $r$ dizem a solução inteira.

> [!analogia] O DNA da equação
>
> O DNA de uma pessoa são letras em uma célula minúscula, e nele já está escrito se ela terá olhos castanhos. As duas raízes são o **DNA** da equação diferencial. Dois números, e já se sabe se a solução cresce, some ou balança, antes de desenhar qualquer coisa.

```figura
titulo: As raízes contam a história
plano: -0.5 6 -1.6 2.2
altura: 290
eixos: xy
passo: Raízes reais negativas: some, sem balançar.
curva verde: 1.8*exp(-0.5*x)-0.6*exp(-2*x) 0 6
texto verde: 4 1 | r = −0,5 e −2
passo: Uma raiz positiva: explode.
curva erro: 0.2*exp(0.6*x)-0.6*exp(-x) 0 6
texto erro: 1.8 1.4 | r = 0,6 e −1
passo: Raízes complexas: balança.
curva lilas: 1.6*cos(3*x) 0 6
texto lilas: 3 1.95 | r = ±3i
passo: Complexas com parte real negativa: balança e some.
curva ambar: 1.8*exp(-0.4*x)*cos(3*x) 0 6
texto ambar: 3.5 1.2 | r = −0,4 ± 3i
```

## De onde vem o chute

Procuramos uma função que, somada com as próprias derivadas, dê zero. Então as derivadas precisam ser **parecidas** com ela. A campeã disso é $e^{rx}$: cada derivada só multiplica por $r$.

```conta
Da equação diferencial à do segundo grau
y = e^{rx} \quad y' = re^{rx} \quad y'' = r^2e^{rx} | o chute e as duas derivadas: cada uma traz um $r$
ar^2e^{rx} + bre^{rx} + ce^{rx} = 0 | substitua em $ay'' + by' + cy = 0$
e^{rx}(ar^2 + br + c) = 0 | ponha $e^{rx}$ em evidência
ar^2 + br + c = 0 | a exponencial **nunca** é zero, então quem zera é o parêntese
```

## Os três casos

| Raízes | Solução geral |
| --- | --- |
| reais, $r_1 \ne r_2$ | $C_1 e^{r_1 x} + C_2 e^{r_2 x}$ |
| dupla, $r$ | $(C_1 + C_2 x)e^{rx}$ |
| $\alpha \pm \beta i$ | $e^{\alpha x}(C_1\cos\beta x + C_2\operatorname{sen}\beta x)$ |

Quem decide o caso é o $\Delta = b^2 - 4ac$, como em toda [equação do segundo grau](/conceitos/equacoes-do-segundo-grau).

```conta
Caso 1: $y'' - 5y' + 6y = 0$
r^2 - 5r + 6 = 0 | troque $y''$ por $r^2$, $y'$ por $r$ e $y$ por 1
\Delta = 25 - 24 = 1 | $b^2 - 4ac$: positivo, duas raízes reais
r = \frac{5 \pm 1}{2} \Rightarrow r = 2 \text{ e } r = 3 | Bhaskara
y = C_1e^{2x} + C_2e^{3x} | uma exponencial para cada raiz
```

```conta
Caso 2: $y'' - 4y' + 4y = 0$
r^2 - 4r + 4 = (r - 2)^2 = 0 | quadrado perfeito: $\Delta = 16 - 16 = 0$
r = 2 \text{, duas vezes} | só uma exponencial, $e^{2x}$; falta a segunda solução
y = (C_1 + C_2x)e^{2x} | a segunda é a primeira vezes $x$
```

Esse $x$ não é mágica. Teste $y = xe^{2x}$:

```conta
Por que $xe^{2x}$ também serve
y' = e^{2x} + 2xe^{2x} | regra do produto
y'' = 2e^{2x} + 2e^{2x} + 4xe^{2x} = (4 + 4x)e^{2x} | derive de novo e junte
y'' - 4y' + 4y = (4 + 4x - 4 - 8x + 4x)e^{2x} | substitua e ponha $e^{2x}$ em evidência
= 0 | os números se cancelam, e os termos com $x$ também
```

```conta
Caso 3: $y'' + 2y' + 5y = 0$
r^2 + 2r + 5 = 0 | a característica
\Delta = 4 - 20 = -16 | negativo: raízes complexas
r = \frac{-2 \pm 4i}{2} = -1 \pm 2i | $\sqrt{-16} = 4i$; logo $\alpha = -1$ e $\beta = 2$
y = e^{-x}(C_1\cos 2x + C_2\operatorname{sen} 2x) | $\alpha$ vai na exponencial, $\beta$ no balanço
```

> [!sim] Leia as raízes complexas
>
> A parte **real** $\alpha$ é o envelope: negativa some, positiva cresce, zero mantém. A parte **imaginária** $\beta$ é a velocidade do balanço.

## Com condições iniciais

**$y'' - 5y' + 6y = 0$, $y(0) = 1$, $y'(0) = 0$.**

### 1. Geral

$y = C_1 e^{2x} + C_2 e^{3x}$

### 2. y(0) = 1

$C_1 + C_2 = 1$

### 3. y'(0) = 0

$2C_1 + 3C_2 = 0$

### 4. Resolva o sistema

$C_1 = 3$, $C_2 = -2$

$$
y = 3e^{2x} - 2e^{3x}
$$

```conta
As contas dos passos 2, 3 e 4
y(0) = C_1e^0 + C_2e^0 = C_1 + C_2 = 1 | ponha $x = 0$; $e^0 = 1$
y' = 2C_1e^{2x} + 3C_2e^{3x} | derive **antes** de pôr o zero
y'(0) = 2C_1 + 3C_2 = 0 | agora sim, $x = 0$
C_1 = 1 - C_2 | isole na primeira
2(1 - C_2) + 3C_2 = 0 \Rightarrow C_2 = -2 | substitua na segunda: $2 + C_2 = 0$
C_1 = 1 - (-2) = 3 | volte à primeira
```

```conta
A prova real
y' = 6e^{2x} - 6e^{3x} \qquad y'' = 12e^{2x} - 18e^{3x} | derive a resposta duas vezes
12 - 5 \cdot 6 + 6 \cdot 3 = 0 | em $y'' - 5y' + 6y$, os números de $e^{2x}$
-18 + 5 \cdot 6 - 6 \cdot 2 = 0 | e os de $e^{3x}$: a equação se cumpre
y(0) = 3 - 2 = 1 \qquad y'(0) = 6 - 6 = 0 | as condições também
```

> [!nao] Usar y'(0) sem derivar
>
> Escreva $y'$ inteira **antes** de pôr $x = 0$. No caso complexo, é a regra do produto.

> [!nao] Raiz dupla com duas exponenciais iguais
>
> $C_1 e^{2x} + C_2 e^{2x}$ é $(C_1 + C_2)e^{2x}$: uma constante só, disfarçada. Falta o $x$.

## Superposição: por que basta somar

Se $y_1$ e $y_2$ são soluções, $C_1 y_1 + C_2 y_2$ também é. A equação é **linear**: derivada de soma é soma das derivadas.

```conta
A soma de duas soluções é solução
y = C_1y_1 + C_2y_2 | ponha a mistura em $ay'' + by' + cy$
a(C_1y_1'' + C_2y_2'') + b(C_1y_1' + C_2y_2') + c(C_1y_1 + C_2y_2) | as constantes saem das derivadas
C_1(ay_1'' + by_1' + cy_1) + C_2(ay_2'' + by_2' + cy_2) | reagrupe por constante
C_1 \cdot 0 + C_2 \cdot 0 = 0 | cada parêntese é zero, porque $y_1$ e $y_2$ são soluções
```

Mas as duas precisam ser **diferentes de verdade**: uma não pode ser múltipla da outra. O teste é o **wronskiano**:

$$
W = y_1 y_2' - y_2 y_1' \ne 0
$$

```conta
O wronskiano de $e^{2x}$ e $e^{3x}$
W = e^{2x} \cdot 3e^{3x} - e^{3x} \cdot 2e^{2x} | $y_1y_2' - y_2y_1'$, com as derivadas $3e^{3x}$ e $2e^{2x}$
= 3e^{5x} - 2e^{5x} | some os expoentes: $2x + 3x = 5x$
= e^{5x} | nunca é zero: as duas servem
```

> [!atencao] Por que exatamente duas?
>
> A equação de segunda ordem precisa de duas informações para começar: posição e velocidade. Duas constantes para ajustar duas informações. Nem mais, nem menos, pelo [teorema de unicidade](/conceitos/teorema-de-existencia-e-unicidade).

## Ordem maior

A receita é a mesma: $y'''$ vira $r^3$, e cada raiz dá uma peça.

```conta
Resolver $y''' - y' = 0$
r^3 - r = 0 | a característica, agora de grau 3
r(r^2 - 1) = r(r - 1)(r + 1) = 0 | fator comum e diferença de quadrados
r = 0 \quad r = 1 \quad r = -1 | um fator zero de cada vez
y = C_1 + C_2e^x + C_3e^{-x} | a raiz 0 dá $e^{0x} = 1$, uma constante
```

## Indo mais fundo: onde foi parar o i?

Com $r = \pm 3i$, o chute dá $e^{3ix}$. Um número imaginário no expoente, em um problema de molas de verdade? Euler mostrou o que isso significa:

$$
e^{i\theta} = \cos\theta + i\operatorname{sen}\theta
$$

```conta
O $i$ some na soma
e^{3ix} = \cos 3x + i\operatorname{sen} 3x | Euler, com $\theta = 3x$
e^{-3ix} = \cos 3x - i\operatorname{sen} 3x | com $\theta = -3x$: o cosseno não muda, o seno troca de sinal
\frac{e^{3ix} + e^{-3ix}}{2} = \cos 3x | some e divida por 2: o $i$ cancela
\frac{e^{3ix} - e^{-3ix}}{2i} = \operatorname{sen} 3x | subtraia e divida por $2i$: as duas soluções são reais
```

Os números complexos entram, fazem o trabalho e saem sem deixar rastro.

A fórmula diz algo profundo: **oscilar e crescer são a mesma coisa**. Uma exponencial real cresce para a frente. Uma imaginária **gira** em círculo, e a sombra de um giro é um seno. Por isso os engenheiros elétricos tratam a corrente alternada com números complexos: um seno, que é difícil de somar e derivar, vira uma exponencial, que é fácil. A conta inteira é feita girando, e só no fim se olha a sombra.

## Treine

**1.** $y'' - y = 0$.

> [!resposta] Ver a resposta
>
> $r^2 - 1 = 0$, então $r^2 = 1$ e $r = \pm 1$.
>
> **$y = C_1 e^x + C_2 e^{-x}$**.
>
> Prova: $y'' = C_1e^x + C_2e^{-x} = y$.

**2.** $y'' + 9y = 0$, $y(0) = 2$, $y'(0) = 0$.

> [!resposta] Ver a resposta
>
> $r^2 = -9$, então $r = \pm 3i$: $\alpha = 0$ e $\beta = 3$.
>
> $y = C_1\cos 3x + C_2\operatorname{sen} 3x$.
>
> $y(0) = C_1 = 2$. Como $y' = -3C_1\operatorname{sen} 3x + 3C_2\cos 3x$, $y'(0) = 3C_2 = 0$.
>
> **$y = 2\cos 3x$**.

**3.** $y'' + 6y' + 9y = 0$.

> [!resposta] Ver a resposta
>
> $r^2 + 6r + 9 = (r + 3)^2 = 0$: $r = -3$, raiz dupla.
>
> A segunda solução ganha um $x$: **$y = (C_1 + C_2 x)e^{-3x}$**.
