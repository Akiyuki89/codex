> [!definicao]
>
> A **integração por partes** troca a integral de um produto por outra, em que um fator foi **derivado** e o outro, **integrado**:

$$
\int \verde{u}\, \lilas{dv} = \verde{u}\,\lilas{v} - \int \lilas{v}\, \verde{du}
$$

> [!analogia] Trocar de tarefa com um colega
>
> Você tem uma caixa pesada para carregar e um relatório. Um colega troca: ele leva a caixa, e você faz duas coisas menores. O trabalho não **sumiu**, mudou de forma. Partes é uma troca. Ela só vale a pena se o que você recebe em troca for **mais fácil** do que o que entregou.

```figura
titulo: O retângulo grande menos um pedaço
plano: -0.6 7.4 -0.8 5.6
altura: 280
marcas: 0 0
curva neutro: 0.6*x+0.05*x^2 0 6.6
passo: O retângulo inteiro tem área u·v.
retangulo neutro: 0 0 6 5.4 | u · v
passo: Embaixo da curva está ∫ v du.
retangulo neutro: 0 0 6 5.4
area lilas: 0.6*x+0.05*x^2 0 6
texto lilas: 4.2 1.2 | ∫ v du
passo: O que sobra em cima é ∫ u dv.
retangulo neutro: 0 0 6 5.4
area lilas: 0.6*x+0.05*x^2 0 6
entre verde: 5.4 0.6*x+0.05*x^2 0 6
texto lilas: 4.2 1.2 | ∫ v du
texto verde: 1.7 3.8 | ∫ u dv
```

## O roteiro

**$\int x e^x\, dx$.**

### 1. Escolha

$u = x$ e $dv = e^x\, dx$

### 2. Derive u, integre dv

$du = dx$ e $v = e^x$

### 3. Monte

$x e^x - \int e^x\, dx$

### 4. Termine

$x e^x - e^x + C$

A integral que sobrou é mais fácil que a original: a troca valeu.

## Quem é o u? LIATE

Dos dois fatores, chame de $u$ o que aparece **primeiro** nesta lista:

| Letra | Tipo | Exemplo |
| --- | --- | --- |
| **L** | logaritmo | $\ln x$ |
| **I** | inversa trigonométrica | $\arctg x$ |
| **A** | algébrica | $x$, $x^2$ |
| **T** | trigonométrica | $\operatorname{sen} x$ |
| **E** | exponencial | $e^x$ |

A lógica: os de cima ficam **mais simples** ao derivar. Os de baixo são fáceis de integrar.

> [!nao] Escolher ao contrário
>
> Com $u = e^x$ e $dv = x\, dx$, viria $\int \frac{x^2}{2}e^x\, dx$. **Pior** que o começo. Se piorou, volte e troque.

## Logaritmo sozinho

**$\int \ln x\, dx$.** Onde está o produto? $\ln x \cdot 1$. $u = \ln x$, $dv = dx$:

$$
x\ln x - \int x \cdot \frac{1}{x}\, dx = x\ln x - x + C
$$

O mesmo truque resolve $\int \arctg x\, dx$ e $\int \arcsen x\, dx$.

## Repetir

**$\int x^2 e^x\, dx$.** Cada volta baixa o expoente em 1:

$$
x^2 e^x - 2\int x e^x\, dx = x^2 e^x - 2x e^x + 2e^x + C
$$

Para polinômios, organize em **tabela**. À esquerda, derive até zerar. À direita, integre. Multiplique na diagonal, alternando os sinais:

| Sinal | Derive | Integre |
| --- | --- | --- |
| $+$ | $x^2$ | $\operatorname{sen} x$ |
| $-$ | $2x$ | $-\cos x$ |
| $+$ | $2$ | $-\operatorname{sen} x$ |
| | $0$ | $\cos x$ |

Cada linha multiplica pelo **integrado da linha de baixo**:

$$
\int x^2\operatorname{sen} x\, dx = -x^2\cos x + 2x\operatorname{sen} x + 2\cos x + C
$$

## Quando ela volta para você

**$I = \int e^x \cos x\, dx$.** Partes duas vezes:

$$
I = e^x\cos x + e^x\operatorname{sen} x - I
$$

A mesma integral apareceu do outro lado. Trate-a como uma incógnita: $2I = e^x(\cos x + \operatorname{sen} x)$.

$$
I = \frac{e^x(\cos x + \operatorname{sen} x)}{2} + C
$$

> [!atencao] Mantenha a escolha
>
> Na segunda volta, a exponencial precisa ter o **mesmo papel** da primeira. Se trocar, tudo se cancela e sobra $I = I$.

## Com limites

$$
\int_a^b u\, dv = \big[u v\big]_a^b - \int_a^b v\, du
$$

**$\int_0^{\pi} x\operatorname{sen} x\, dx = \big[-x\cos x\big]_0^{\pi} + \int_0^{\pi} \cos x\, dx = \pi + 0 = \pi$.**

## Indo mais fundo: o fatorial escondido em uma integral

De onde vem a fórmula? Da regra do produto, $(uv)' = u'v + uv'$. Integre e isole. Só isso.

Agora aplique em $I_n = \int_0^{\infty} x^n e^{-x}\, dx$. O termo $\left[-x^n e^{-x}\right]$ dá zero nas duas pontas, e sobra:

$$
I_n = n \cdot I_{n-1}
$$

$I_0 = 1$. Então $I_1 = 1$, $I_2 = 2$, $I_3 = 6$, $I_4 = 24$. São os **fatoriais**:

$$
n! = \int_0^{\infty} x^n e^{-x}\, dx
$$

E a fórmula da direita aceita $n$ quebrado. Quanto é “meio fatorial”? $\left(\frac{1}{2}\right)! = \frac{\sqrt{\pi}}{2} \approx 0,886$. Uma conta que era de contar filas passa a ter resposta para números que não contam nada, com um $\pi$ que ninguém chamou. É a **função gama**, de Euler, e a estatística a usa todos os dias.

## Treine

**1.** $\int x\cos x\, dx$

> [!resposta] Ver a resposta
>
> $x\operatorname{sen} x + \cos x + C$.

**2.** $\int x\ln x\, dx$

> [!resposta] Ver a resposta
>
> $u = \ln x$: $\frac{x^2}{2}\ln x - \frac{x^2}{4} + C$.

**3.** $\int_0^1 x e^{2x}\, dx$

> [!resposta] Ver a resposta
>
> $\left[\frac{x e^{2x}}{2} - \frac{e^{2x}}{4}\right]_0^1 = \frac{e^2 + 1}{4}$.
