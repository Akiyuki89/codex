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

O primeiro desenho diz: soma $\ge$ área. O segundo: soma sem o primeiro termo $\le$ área. Juntando:

$$
\int_1^{\infty} f \;\le\; \sum_{n=1}^{\infty} a_n \;\le\; a_1 + \int_1^{\infty} f
$$

A soma está **presa** entre a área e a área mais um termo. Uma não pode ser infinita sem a outra.

## Usar

**$\sum_{n=2}^{\infty} \frac{1}{n\ln n}$.**

### 1. Confira

$\frac{1}{x\ln x}$: positiva, contínua, decrescente

### 2. Monte a integral

$\int_2^{\infty} \frac{1}{x\ln x}\, dx$

### 3. Resolva

$u = \ln x$: $\big[\ln(\ln x)\big]_2^{\infty}$

### 4. Conclua

$\infty$: **diverge**

Os termos são **menores** que os da harmônica, e ainda assim a soma é infinita. Já $\sum \frac{1}{n(\ln n)^2}$ converge. A fronteira é fina.

## Provar a regra das séries p

$$
\int_1^{\infty} \frac{1}{x^p}\, dx = \begin{cases} \frac{1}{p - 1} & \text{se } p > 1 \\ \infty & \text{se } p \le 1 \end{cases}
$$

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

$\int_n^{\infty} \frac{1}{x^3}\, dx = \frac{1}{2n^2} < 0,001$ dá $n^2 > 500$: **23 termos**.

> [!sim] Um truque de graça
>
> Some os $n$ termos **mais** a média das duas integrais. Com 10 termos de $\sum \frac{1}{n^3}$ e a correção, chega-se a $1,2021$, com quatro casas certas.

## Indo mais fundo: a constante sem sobrenome

Na harmônica, a soma e a área crescem para sempre, **juntas**. A diferença entre elas, porém, se estabiliza:

$$
\gamma = \lim_{n \to \infty} \left(1 + \frac{1}{2} + \ldots + \frac{1}{n} - \ln n\right) \approx 0,5772
$$

São os cantinhos que sobram entre os degraus e a rampa, somados até o infinito. É a **constante de Euler-Mascheroni**. Ela aparece em teoria dos números, em estatística e na análise de algoritmos: o tempo médio de ordenar uma lista tem um $\gamma$ dentro.

E ninguém sabe se ela é uma **fração**. Calculada com centenas de bilhões de casas, sem nenhum padrão à vista, falta a prova. Um número que nasce no primeiro teste de séries guarda uma pergunta aberta há quase trezentos anos.

## Treine

**1.** $\sum \frac{1}{n^2 + 1}$ converge?

> [!resposta] Ver a resposta
>
> Sim: $\int_1^{\infty} \frac{dx}{x^2 + 1} = \frac{\pi}{2} - \frac{\pi}{4}$, finita.

**2.** $\sum n e^{-n^2}$?

> [!resposta] Ver a resposta
>
> Converge: $\int_1^{\infty} x e^{-x^2}\, dx = \frac{1}{2e}$.

**3.** O teste serve para $\sum \frac{\operatorname{sen} n}{n}$?

> [!resposta] Ver a resposta
>
> Não: a função não é positiva nem decrescente.
