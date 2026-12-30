> [!definicao]
>
> Um **limite infinito** acontece quando $f(x)$ **cresce sem parar**, ou desce sem parar, perto de um ponto. A reta em pé nesse ponto é uma **assíntota vertical**: a curva corre ao lado dela e nunca a toca.

> [!analogia] Repartir o bolo
>
> Divida um bolo por 1 pessoa: 1 bolo para cada. Agora imagine “meia pessoa”: seriam 2 bolos por pessoa. Um décimo de pessoa: 10. Um milésimo: 1000. Quanto **menor** o número embaixo, **maior** o resultado, sem limite. Só não existe resposta para zero pessoas.

```figura
titulo: 1/(x − 2) perto da parede
plano: -2 6 -6 6
altura: 280
tracejado lilas: 2 -6 2 6
passo: Um pouco à direita do 2, embaixo há um positivo minúsculo. Sobe.
curva verde: 1/(x-2) 2.15 6
ponto ambar: 3 1
ponto ambar: 2.25 4
passo: Um pouco à esquerda, embaixo há um negativo minúsculo. Despenca.
curva verde: 1/(x-2) 2.15 6
curva erro: 1/(x-2) -2 1.85
ponto ambar: 1 -1
ponto ambar: 1.75 -4
```

## A conta

$$
\frac{1}{0,1} = 10 \qquad \frac{1}{0,001} = 1000 \qquad \frac{1}{0,000001} = 1.000.000
$$

Escreve-se $\lim_{x \to 2^+} \frac{1}{x - 2} = +\infty$. É uma forma de dizer **como** o limite falha: os valores passam de qualquer número que você escolher.

> [!nao] Infinito não é um lugar
>
> Dizer que o limite “é” infinito não quer dizer que ele existe. Quer dizer que **não** existe, e que sabemos o motivo.

## O sinal é tudo o que falta descobrir

Quando a substituição dá $\frac{\text{número}}{0}$, com o número diferente de zero, a explosão é certa. Falta saber se é para cima ou para baixo.

**$\lim_{x \to 3} \frac{x + 1}{x - 3}$.**

### 1. Substitua

$\frac{4}{0}$: explode.

### 2. Direita

Com $x = 3,01$: $\frac{4,01}{0,01}$, positivo.

### 3. Esquerda

Com $x = 2,99$: $\frac{3,99}{-0,01}$, negativo.

### 4. Conclua

$+\infty$ pela direita, $-\infty$ pela esquerda.

Como os lados não concordam, o limite sem lado não existe, nem como infinito.

> [!sim] Não calcule, olhe o sinal
>
> Você não precisa do valor. Basta saber se o de cima é positivo ou negativo, e se o de baixo é um pouquinho acima ou abaixo de zero.

| Em cima | Embaixo | Vai para |
| --- | --- | --- |
| $+$ | $0^+$ | $+\infty$ |
| $+$ | $0^-$ | $-\infty$ |
| $-$ | $0^+$ | $-\infty$ |
| $-$ | $0^-$ | $+\infty$ |

## Potência par, os dois lados iguais

Em $\frac{1}{(x - 2)^2}$, o quadrado nunca é negativo. Os dois lados sobem:

$$
\lim_{x \to 2} \frac{1}{(x - 2)^2} = +\infty
$$

```figura
titulo: O expoente decide a forma
plano: -2 6 -6 6
altura: 270
tracejado lilas: 2 -6 2 6
passo: Expoente ímpar: um lado sobe, o outro desce.
curva verde: 1/(x-2) -2 1.84
curva verde: 1/(x-2) 2.16 6
passo: Expoente par: os dois sobem juntos.
curva verde: 1/(x-2)^2 -2 1.6
curva verde: 1/(x-2)^2 2.4 6
```

## Achar as assíntotas verticais

1. **Fatore** em cima e embaixo.
2. **Corte** o que for comum. Cada corte é um **buraco**, e não uma parede.
3. O que **ainda** zera embaixo é assíntota.

$$
f(x) = \frac{x^2 - 1}{x^2 - 4x + 3} = \frac{\cancel{(x - 1)}(x + 1)}{\cancel{(x - 1)}(x - 3)}
$$

- Em $x = 1$: buraco. O limite é $\frac{2}{-2} = -1$.
- Em $x = 3$: sobrou $\frac{4}{0}$. **Assíntota vertical.**

> [!nao] “Zerou embaixo, tem assíntota”
>
> Só se o de cima **não** zerar junto. $\frac{0}{0}$ pede mais trabalho antes de qualquer conclusão.

## Outras funções que explodem

| Função | Onde | Para onde |
| --- | --- | --- |
| $\ln x$ | $x \to 0^+$ | $-\infty$ |
| $\tg x$ | $x \to \frac{\pi}{2}^-$ | $+\infty$ |
| $\tg x$ | $x \to \frac{\pi}{2}^+$ | $-\infty$ |

## Indo mais fundo: a fila do caixa

Um caixa atende em média 20 pessoas por hora. Chegam, em média, $c$ pessoas por hora. Um modelo clássico de filas diz que o tempo médio que cada uma passa ali, em horas, é:

$$
T = \frac{1}{20 - c}
$$

| Chegam por hora | $10$ | $15$ | $19$ | $19,9$ |
| --- | --- | --- | --- | --- |
| Tempo | 6 min | 12 min | 1 h | 10 h |

Perto do limite, uma pessoa a mais **desmorona** o sistema: há uma assíntota vertical em $c = 20$. É por isso que mercados, estradas e servidores não funcionam bem a 100% da capacidade. A folga não é desperdício. É distância da parede.

## Treine

**1.** $\lim_{x \to 5^-} \frac{2}{x - 5}$

> [!resposta] Ver a resposta
>
> Em cima positivo, embaixo negativo e minúsculo: $-\infty$.

**2.** $\lim_{x \to 0} \frac{x - 4}{x^2}$

> [!resposta] Ver a resposta
>
> $\frac{-4}{0^+}$ dos dois lados: $-\infty$.

**3.** Ache as assíntotas verticais de $\frac{x}{x^2 - 5x}$.

> [!resposta] Ver a resposta
>
> $\frac{x}{x(x - 5)} = \frac{1}{x - 5}$. Em 0 há um buraco. A assíntota é $x = 5$.
