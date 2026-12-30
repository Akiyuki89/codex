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

$$
a r^2 e^{rx} + b r e^{rx} + c e^{rx} = 0 \qquad\Rightarrow\qquad ar^2 + br + c = 0
$$

A exponencial nunca é zero, então pode ser cancelada.

## Os três casos

| Raízes | Solução geral |
| --- | --- |
| reais, $r_1 \ne r_2$ | $C_1 e^{r_1 x} + C_2 e^{r_2 x}$ |
| dupla, $r$ | $(C_1 + C_2 x)e^{rx}$ |
| $\alpha \pm \beta i$ | $e^{\alpha x}(C_1\cos\beta x + C_2\operatorname{sen}\beta x)$ |

Quem decide o caso é o $\Delta = b^2 - 4ac$, como em toda [equação do segundo grau](/conceitos/equacoes-do-segundo-grau).

**Caso 1: $y'' - 5y' + 6y = 0$.** $r^2 - 5r + 6 = 0$: $r = 2$ e $r = 3$. $y = C_1 e^{2x} + C_2 e^{3x}$.

**Caso 2: $y'' - 4y' + 4y = 0$.** $(r - 2)^2 = 0$. $y = (C_1 + C_2 x)e^{2x}$.

**Caso 3: $y'' + 2y' + 5y = 0$.** $r = -1 \pm 2i$. $y = e^{-x}(C_1\cos 2x + C_2\operatorname{sen} 2x)$.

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

> [!nao] Usar y'(0) sem derivar
>
> Escreva $y'$ inteira **antes** de pôr $x = 0$. No caso complexo, é a regra do produto.

> [!nao] Raiz dupla com duas exponenciais iguais
>
> $C_1 e^{2x} + C_2 e^{2x}$ é $(C_1 + C_2)e^{2x}$: uma constante só, disfarçada. Falta o $x$.

## Superposição: por que basta somar

Se $y_1$ e $y_2$ são soluções, $C_1 y_1 + C_2 y_2$ também é. A equação é **linear**: derivada de soma é soma das derivadas, e zero mais zero é zero.

Mas as duas precisam ser **diferentes de verdade**: uma não pode ser múltipla da outra. O teste é o **wronskiano**:

$$
W = y_1 y_2' - y_2 y_1' \ne 0
$$

Para $e^{2x}$ e $e^{3x}$: $3e^{5x} - 2e^{5x} = e^{5x}$. Nunca zero. Serve.

> [!atencao] Por que exatamente duas?
>
> A equação de segunda ordem precisa de duas informações para começar: posição e velocidade. Duas constantes para ajustar duas informações. Nem mais, nem menos, pelo [teorema de unicidade](/conceitos/teorema-de-existencia-e-unicidade).

## Ordem maior

A receita é a mesma. $y''' - y' = 0$: $r^3 - r = 0$, raízes $0, 1, -1$. $y = C_1 + C_2 e^x + C_3 e^{-x}$.

## Indo mais fundo: onde foi parar o i?

Com $r = \pm 3i$, o chute dá $e^{3ix}$. Um número imaginário no expoente, em um problema de molas de verdade? Euler mostrou o que isso significa:

$$
e^{i\theta} = \cos\theta + i\operatorname{sen}\theta
$$

Somar $e^{3ix}$ e $e^{-3ix}$ cancela a parte imaginária: sobra $2\cos 3x$. Os números complexos entram, fazem o trabalho e saem sem deixar rastro.

A fórmula diz algo profundo: **oscilar e crescer são a mesma coisa**. Uma exponencial real cresce para a frente. Uma imaginária **gira** em círculo, e a sombra de um giro é um seno. Por isso os engenheiros elétricos tratam a corrente alternada com números complexos: um seno, que é difícil de somar e derivar, vira uma exponencial, que é fácil. A conta inteira é feita girando, e só no fim se olha a sombra.

## Treine

**1.** $y'' - y = 0$.

> [!resposta] Ver a resposta
>
> $C_1 e^x + C_2 e^{-x}$.

**2.** $y'' + 9y = 0$, $y(0) = 2$, $y'(0) = 0$.

> [!resposta] Ver a resposta
>
> $y = 2\cos 3x$.

**3.** $y'' + 6y' + 9y = 0$.

> [!resposta] Ver a resposta
>
> $(C_1 + C_2 x)e^{-3x}$.
