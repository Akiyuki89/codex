> [!definicao]
>
> Se $f$ é **positiva**, **contínua** e **decrescente**, e $a_n = f(n)$, então a série e a integral têm o **mesmo destino**:

$$
\sum_{n=1}^{\infty} a_n \text{ converge} \quad\Leftrightarrow\quad \int_1^{\infty} f(x)\, dx \text{ converge}
$$

> [!analogia] Os degraus e a rampa
>
> Ao lado de uma escada infinita que desce, há uma **rampa** com o mesmo formato. Se a área embaixo da rampa é finita, a dos degraus, encaixados embaixo dela, também é. A rampa é a integral. Os degraus são a série. E, com rampas, você já sabe fazer conta.

```figura
titulo: Os degraus cabem embaixo da rampa
plano: -0.3 9.4 -0.12 1.25
altura: 270
marcas: 1 0.5
curva verde: 1/x 0.8 9.2
passo: Termos como retângulos que passam por cima: a soma é maior que a área.
retangulos ambar: 1/x 1 9 8 0
area verde: 1/x 1 9
passo: Empurre um passo para a esquerda: agora cabem embaixo.
retangulos lilas: 1/x 1 9 8 1
```

## Por que funciona

```conta
Um degrau preso entre a rampa dos dois lados
f(n + 1) \le \int_n^{n+1} f(x)\, dx \le f(n) | $f$ desce: de $n$ a $n + 1$, a maior altura é $f(n)$, e a menor, $f(n + 1)$
a_2 + a_3 + \ldots \le \int_1^{\infty} f \le a_1 + a_2 + \ldots | some de $n = 1$ em diante; cada largura é 1
\int_1^{\infty} f \le S \le a_1 + \int_1^{\infty} f | some $a_1$ na primeira parte e junte as duas
```

A soma está **presa** entre a área e a área mais um termo. Uma não pode ser infinita sem a outra.

Com $f(x) = \frac{1}{x^2}$: a área é 1, e $a_1 = 1$. Então $1 \le S \le 2$. A soma verdadeira é $1,645$: cabe.

## Usar

**$\sum_{n=2}^{\infty} \frac{1}{n\ln n}$.**

```conta
Trocar a soma por uma área
f(x) = \frac{1}{x\ln x} | para $x \ge 2$: positiva, contínua, e desce, porque o de baixo cresce
u = \ln x \qquad du = \frac{1}{x}\, dx | a derivada do logaritmo está ali
\int \frac{1}{u}\, du = \ln u = \ln(\ln x) | tabela; volte para $x$
\int_2^b \frac{1}{x\ln x}\, dx = \ln(\ln b) - \ln(\ln 2) | ponha as pontas
b \to \infty \Rightarrow \ln(\ln b) \to \infty | cresce devagar, mas não para: a integral e a série **divergem**
```

Os termos são **menores** que os da harmônica, e ainda assim a soma é infinita. Já com o logaritmo ao quadrado:

```conta
$\sum_{n=2}^{\infty} \frac{1}{n(\ln n)^2}$
\int \frac{1}{x(\ln x)^2}\, dx = \int u^{-2}\, du = -\frac{1}{u} | a mesma troca, $u = \ln x$; regra da potência
\left[-\frac{1}{\ln x}\right]_2^b = \frac{1}{\ln 2} - \frac{1}{\ln b} | ponha as pontas
\to \frac{1}{\ln 2} \approx 1,44 | $\frac{1}{\ln b}$ vai a zero: área finita, a série **converge**
```

A fronteira é fina.

## Provar a regra das séries p

$$
\int_1^{\infty} \frac{1}{x^p}\, dx = \begin{cases} \frac{1}{p - 1} & \text{se } p > 1 \\ \infty & \text{se } p \le 1 \end{cases}
$$

```conta
A conta por trás
\int_1^b x^{-p}\, dx = \left[\frac{x^{1-p}}{1 - p}\right]_1^b = \frac{b^{1-p} - 1}{1 - p} | regra da potência, para $p \neq 1$
p > 1: \; b^{1-p} \to 0 \Rightarrow \frac{-1}{1 - p} = \frac{1}{p - 1} | expoente negativo: a potência some
p < 1: \; b^{1-p} \to \infty | expoente positivo: cresce sem parar
p = 1: \; \int_1^b \frac{1}{x}\, dx = \ln b \to \infty | o caso especial também diverge
```

Com $p = 3$: a área é $\frac{1}{3 - 1} = 0,5$. Logo, $0,5 \le \sum \frac{1}{n^3} \le 1,5$. A soma é $1,202$.

É a prova da regra das [séries p](/conceitos/serie-harmonica-e-series-p), inteira.

> [!nao] A integral não é a soma
>
> $\int_1^{\infty} \frac{1}{x^2}\, dx = 1$, e $\sum \frac{1}{n^2} = \frac{\pi^2}{6} \approx 1,64$. O teste diz **se** converge, e não **para quanto**.

> [!atencao] Decrescente basta a partir de um ponto
>
> $n e^{-n}$ sobe no começo e depois só desce. Serve: o começo de uma série não decide nada.

## Quantos termos bastam?

O que falta somar depois do termo $n$ também fica entre duas áreas:

$$
\int_{n+1}^{\infty} f \;\le\; R_n \;\le\; \int_n^{\infty} f
$$

**Quantos termos de $\sum \frac{1}{n^3}$ dão erro menor que 0,001?**

```conta
Achar o $n$
\int_n^{\infty} x^{-3}\, dx = \left[-\frac{1}{2x^2}\right]_n^{\infty} | $-3 + 1 = -2$; divida por $-2$
= 0 - \left(-\frac{1}{2n^2}\right) = \frac{1}{2n^2} | no infinito some; menos com menos dá mais
\frac{1}{2n^2} < 0,001 \Rightarrow 2n^2 > 1.000 | inverta os dois lados
n^2 > 500 \Rightarrow n > 22,4 | divida por 2 e tire a raiz
n = 23 | o primeiro inteiro que serve: **23 termos**
```

> [!sim] Um truque de graça
>
> Some os $n$ termos **mais** a média das duas integrais. Com 10 termos de $\sum \frac{1}{n^3}$ e a correção, chega-se a $1,2021$, com quatro casas certas:
>
> $$
> 1,19753 + \frac{1}{2}\left(\frac{1}{242} + \frac{1}{200}\right) = 1,19753 + 0,00457
> $$
>
> As duas integrais são $\frac{1}{2 \cdot 11^2}$ e $\frac{1}{2 \cdot 10^2}$.

## Indo mais fundo: a constante sem sobrenome

Na harmônica, a soma e a área crescem para sempre, **juntas**. A diferença entre elas, porém, se estabiliza:

$$
\gamma = \lim_{n \to \infty} \left(1 + \frac{1}{2} + \ldots + \frac{1}{n} - \ln n\right) \approx 0,5772
$$

Com $n = 10$: $2,9290 - 2,3026 = 0,6264$. Com $n = 100$: $5,1874 - 4,6052 = 0,5822$. Com $n = 1.000$: $0,5777$.

São os cantinhos que sobram entre os degraus e a rampa, somados até o infinito. É a **constante de Euler-Mascheroni**. Ela aparece em teoria dos números, em estatística e na análise de algoritmos: o tempo médio de ordenar uma lista tem um $\gamma$ dentro.

E ninguém sabe se ela é uma **fração**. Calculada com centenas de bilhões de casas, sem nenhum padrão à vista, falta a prova. Um número que nasce no primeiro teste de séries guarda uma pergunta aberta há quase trezentos anos.

## Treine

**1.** $\sum \frac{1}{n^2 + 1}$ converge?

> [!resposta] Ver a resposta
>
> $f(x) = \frac{1}{x^2 + 1}$ é positiva, contínua e desce.
>
> $$
> \int_1^{\infty} \frac{dx}{x^2 + 1} = \big[\arctg x\big]_1^{\infty} = \frac{\pi}{2} - \frac{\pi}{4} = \frac{\pi}{4}
> $$
>
> Área finita: **converge**.

**2.** $\sum n e^{-n^2}$?

> [!resposta] Ver a resposta
>
> $f(x) = x e^{-x^2}$ desce a partir de 1. Com $u = x^2$, $x\, dx = \frac{du}{2}$:
>
> $$
> \int_1^{\infty} x e^{-x^2}\, dx = \left[-\frac{e^{-x^2}}{2}\right]_1^{\infty} = 0 + \frac{e^{-1}}{2} = \frac{1}{2e}
> $$
>
> Área finita: **converge**.

**3.** O teste serve para $\sum \frac{\operatorname{sen} n}{n}$?

> [!resposta] Ver a resposta
>
> Não. $\operatorname{sen} 4 \approx -0,76$: há termos negativos, e eles sobem e descem.
>
> O teste exige função **positiva** e **decrescente**.
