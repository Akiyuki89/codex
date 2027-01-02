> [!definicao]
>
> As **propriedades** permitem achar transformadas novas a partir das antigas, sem integrar. A mais importante:

$$
\mathcal{L}\{f'\} = sF(s) - f(0)
$$

> [!analogia] O dicionário de expressões
>
> Um dicionário traz palavras. Um bom dicionário traz também **regras**: como formar o plural, como negar, como pôr no passado. Com a tabela você traduz palavras. Com as propriedades, traduz **frases**: “a derivada de…”, “a mesma função, atrasada…”, “uma vez a outra…”.

```figura
titulo: Ligar mais tarde: a função atrasada
plano: -0.4 8 -0.4 2.4
altura: 280
controle: a 0 4 2 0.5
leitura: atraso {a}: multiplica F(s) por e^(−{a}s)
tracejado neutro: 0 0 a 0
curva neutro: 2*x*exp(-x)*1.35 0 8
curva verde: 2*(x-a)*exp(-(x-a))*1.35 a 8
segmento verde: 0 0 a 0
ponto ambar: a 0
```

## A lista

| Em $t$ | Em $s$ |
| --- | --- |
| $af + bg$ | $aF + bG$ |
| $f'$ | $sF - f(0)$ |
| $f''$ | $s^2F - sf(0) - f'(0)$ |
| $\int_0^t f$ | $\frac{F}{s}$ |
| $e^{at}f$ | $F(s - a)$ |
| $u(t-a)f(t-a)$ | $e^{-as}F$ |
| $t f$ | $-F'(s)$ |

Repare no par central: **derivar** multiplica por $s$, **integrar** divide por $s$. As duas operações inversas do cálculo viraram as duas operações inversas da tabuada.

## De onde vem a da derivada

De uma [integração por partes](/conceitos/integracao-por-partes):

```conta
A derivada
\mathcal{L}\{f'\} = \int_0^{\infty} e^{-st} f'\, dt | a definição, com $f'$ no lugar de $f$
u = e^{-st} \qquad dv = f'\, dt | integre o $f'$, que volta a ser $f$; $du = -s\,e^{-st}dt$
= \Big[e^{-st} f\Big]_0^{\infty} + s\int_0^{\infty} e^{-st} f\, dt | $uv - \int v\, du$; menos com menos dá mais
= (0 - f(0)) + sF(s) | no infinito o abafador zera; em 0, $e^0 = 1$
\mathcal{L}\{f'\} = sF(s) - f(0) | a regra
```

A condição inicial entra **sozinha** na conta, e é isso que torna o método tão prático.

```conta
A segunda derivada, e um teste com $f = e^{3t}$
\mathcal{L}\{f''\} = s\,\mathcal{L}\{f'\} - f'(0) | $f''$ é a derivada de $f'$: use a regra de novo
= s(sF - f(0)) - f'(0) = s^2F - sf(0) - f'(0) | troque e distribua
\mathcal{L}\{3e^{3t}\} = \frac{3}{s - 3} | teste: $f' = 3e^{3t}$, direto da tabela
sF - f(0) = \frac{s}{s - 3} - 1 = \frac{s - (s - 3)}{s - 3} = \frac{3}{s - 3} | pela regra: deu igual
```

A da **integral** sai de graça. Chame $g = \int_0^t f$. Então $g' = f$ e $g(0) = 0$, logo $sG = F$ e $G = \frac{F}{s}$.

> [!nao] Esquecer f(0)
>
> $\mathcal{L}\{f'\} = sF$ só vale se $f(0) = 0$.

## Deslocar em s

```conta
Por que a exponencial desloca
\mathcal{L}\{e^{at}f\} = \int_0^{\infty} e^{-st}e^{at}f(t)\, dt | a definição
= \int_0^{\infty} e^{-(s - a)t}f(t)\, dt | junte os expoentes
= F(s - a) | é a mesma integral de $F$, com $s - a$ no lugar do $s$
```

**$\mathcal{L}\{e^{2t}\cos 3t\}$:** a do cosseno é $\frac{s}{s^2 + 9}$. Troque **todo** $s$ por $s - 2$:

$$
\frac{s - 2}{(s - 2)^2 + 9}
$$

```conta
Ao contrário: a inversa de $\frac{1}{s^2 + 2s + 5}$
s^2 + 2s + 5 = (s^2 + 2s + 1) + 4 | complete o quadrado: metade de 2, ao quadrado, é 1
= (s + 1)^2 + 2^2 | parece o seno com $b = 2$, deslocado
\frac{1}{(s+1)^2 + 4} = \frac{1}{2} \cdot \frac{2}{(s + 1)^2 + 4} | o seno pede um 2 em cima: ponha e compense
f = \frac{1}{2}e^{-t}\operatorname{sen} 2t | $s + 1 = s - (-1)$: o deslocamento é $a = -1$
```

## Atrasar no tempo

A **função degrau** $u(t - a)$ vale 0 antes de $a$ e 1 depois. É um interruptor. A transformada dela é $\frac{e^{-as}}{s}$.

$$
\mathcal{L}\{u(t - a)\, f(t - a)\} = e^{-as}F(s)
$$

```conta
De onde vem o $e^{-as}$
\int_0^{\infty} e^{-st}u(t - a)f(t - a)\, dt = \int_a^{\infty} e^{-st}f(t - a)\, dt | antes de $a$, o degrau é zero
\tau = t - a \Rightarrow t = \tau + a | conte o tempo a partir da hora de ligar
= \int_0^{\infty} e^{-s(\tau + a)}f(\tau)\, d\tau | quando $t = a$, $\tau = 0$
= e^{-as}\int_0^{\infty} e^{-s\tau}f(\tau)\, d\tau = e^{-as}F(s) | o $e^{-as}$ não tem $\tau$: sai da integral
```

Com $f = 1$, é a transformada do degrau: $e^{-as} \cdot \frac{1}{s}$.

> [!nao] Atrasar só o degrau
>
> Em $u(t - 2)\, t$, a função é $t$, e não $t - 2$. Reescreva: $t = (t - 2) + 2$. A transformada é $e^{-2s}\left(\frac{1}{s^2} + \frac{2}{s}\right)$.

> [!sim] Montar funções por partes com interruptores
>
> “Vale 3 entre 1 e 4, e zero fora”: liga em 1, desliga em 4. $3u(t - 1) - 3u(t - 4)$.

## Multiplicar por t

```conta
De onde vem, e um exemplo
F'(s) = \int_0^{\infty} (-t)\,e^{-st}f(t)\, dt | derive em $s$ por dentro da integral: desce um $-t$
\mathcal{L}\{tf\} = -F'(s) | passe o sinal para o outro lado
f = \operatorname{sen} t \Rightarrow F = (s^2 + 1)^{-1} | o exemplo: $\mathcal{L}\{t\operatorname{sen} t\}$
F' = -(s^2 + 1)^{-2} \cdot 2s | regra da cadeia
\mathcal{L}\{t\operatorname{sen} t\} = \frac{2s}{(s^2 + 1)^2} | menos com menos dá mais
```

## Convolução: o produto do lado de lá

$$
F(s)\, G(s) = \mathcal{L}\{f * g\} \qquad (f * g)(t) = \int_0^t f(\tau)\, g(t - \tau)\, d\tau
$$

```conta
Por que o produto vira essa integral
F\,G = \int_0^{\infty}\!\!\int_0^{\infty} e^{-s\tau}f(\tau)\,e^{-sv}g(v)\, dv\, d\tau | duas integrais com letras diferentes
t = \tau + v | os expoentes se somam: $e^{-s\tau}e^{-sv} = e^{-st}$
F\,G = \int_0^{\infty} e^{-st}\left[\int_0^t f(\tau)\,g(t - \tau)\, d\tau\right]dt | para cada $t$, junte todos os pares que somam $t$
F\,G = \mathcal{L}\{f * g\} | o colchete é a convolução
```

```conta
Exemplo: a inversa de $\frac{1}{s^2} \cdot \frac{1}{s - 1}$
t * e^t = \int_0^t \tau\, e^{t - \tau}\, d\tau | $f = t$ e $g = e^t$
= e^t\int_0^t \tau\, e^{-\tau}\, d\tau | o $e^t$ não tem $\tau$: sai
= e^t\Big[-\tau e^{-\tau} - e^{-\tau}\Big]_0^t | partes, com $u = \tau$
= e^t\left(-te^{-t} - e^{-t} + 1\right) | em cima menos embaixo
= e^t - t - 1 | distribua o $e^t$
```

Confira de volta: $\frac{1}{s - 1} - \frac{1}{s^2} - \frac{1}{s} = \frac{s^2 - (s - 1) - s(s - 1)}{s^2(s - 1)} = \frac{1}{s^2(s - 1)}$.

O que significa: a resposta de agora é a soma dos **ecos** de tudo o que aconteceu antes, cada um enfraquecido conforme a idade.

## Começo e fim sem voltar

$$
f(0) = \lim_{s \to \infty} sF(s) \qquad\qquad f(\infty) = \lim_{s \to 0} sF(s)
$$

Os dois saem de $sF(s) - f(0) = \int_0^{\infty} e^{-st}f'\, dt$. Com $s \to \infty$, o abafador zera a integral, e sobra $sF = f(0)$. Com $s \to 0$, não há abafador: a integral de $f'$ é $f(\infty) - f(0)$.

```conta
Testar em $F = \frac{6}{s(s + 2)}$, que é $f = 3 - 3e^{-2t}$
sF(s) = \frac{6}{s + 2} | o $s$ cancela
s \to \infty: \; \frac{6}{s + 2} \to 0 | e de fato $f(0) = 3 - 3 = 0$
s \to 0: \; \frac{6}{2} = 3 | e de fato $f$ se acalma em 3
```

O segundo só vale se $f$ realmente **se acalma**. Para $\operatorname{sen} t$, dá 0, mas o seno não tem limite.

## Indo mais fundo: um estalo que grava uma catedral

O **delta de Dirac**, $\delta(t)$, é um empurrão infinitamente curto e infinitamente forte, com área 1. Uma martelada ideal. A transformada dele é a mais simples de todas:

$$
\mathcal{L}\{\delta\} = 1
$$

```conta
De um empurrão curto ao delta
f = \frac{1}{h} \text{ de } 0 \text{ a } h | um empurrão de duração $h$ e altura $\frac{1}{h}$: área 1
\int_0^h \frac{1}{h}e^{-st}\, dt = \frac{1 - e^{-sh}}{sh} | integre: $\left[-\frac{e^{-st}}{sh}\right]_0^h$
sh = 0,1: \; \frac{1 - 0,9048}{0,1} \approx 0,952 | um empurrão curto
sh = 0,01: \; \frac{1 - 0,99005}{0,01} \approx 0,995 | mais curto
h \to 0: \; 1 | o limite é 1, para qualquer $s$
```

O número 1 é o elemento neutro: multiplicar por ele não muda nada. Então, se você dá uma martelada em um sistema linear, a resposta é a **assinatura pura** dele. E, por causa da convolução, quem conhece essa assinatura sabe a resposta a **qualquer** entrada.

Engenheiros de som usam isso literalmente. Vão a uma catedral, estouram um balão e gravam os ecos por alguns segundos. De volta ao estúdio, fazem a convolução dessa gravação com uma voz seca, cantada em uma sala pequena. O resultado soa como se a pessoa tivesse cantado **dentro da catedral**. Um estalo carregava a igreja inteira.

## Treine

**1.** $\mathcal{L}\{e^{-t}t^2\}$

> [!resposta] Ver a resposta
>
> Sem a exponencial: $\mathcal{L}\{t^2\} = \frac{2}{s^3}$.
>
> $e^{-t}$ é $a = -1$: troque $s$ por $s - (-1) = s + 1$.
>
> **$\frac{2}{(s + 1)^3}$**.

**2.** $\mathcal{L}\{y''\}$, com $y(0) = 1$ e $y'(0) = 0$.

> [!resposta] Ver a resposta
>
> $\mathcal{L}\{y''\} = s^2Y - s\,y(0) - y'(0)$.
>
> $= s^2Y - s \cdot 1 - 0$.
>
> **$s^2 Y - s$**.

**3.** Inversa de $\frac{e^{-3s}}{s^2}$.

> [!resposta] Ver a resposta
>
> Sem o atraso: $\frac{1}{s^2}$ volta como $t$.
>
> O $e^{-3s}$ atrasa 3: troque $t$ por $t - 3$ e ponha o degrau.
>
> **$u(t - 3)(t - 3)$**: zero até 3, depois uma rampa.
