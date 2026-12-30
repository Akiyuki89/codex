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

[Integração por partes](/conceitos/integracao-por-partes):

$$
\int_0^{\infty} e^{-st} f'\, dt = \Big[e^{-st} f\Big]_0^{\infty} + s\int_0^{\infty} e^{-st} f\, dt
$$

O colchete dá $0 - f(0)$. O resto é $sF$. A condição inicial entra **sozinha** na conta, e é isso que torna o método tão prático.

> [!nao] Esquecer f(0)
>
> $\mathcal{L}\{f'\} = sF$ só vale se $f(0) = 0$.

## Deslocar em s

**$\mathcal{L}\{e^{2t}\cos 3t\}$:** a do cosseno é $\frac{s}{s^2 + 9}$. Troque **todo** $s$ por $s - 2$:

$$
\frac{s - 2}{(s - 2)^2 + 9}
$$

**Ao contrário:** $\frac{1}{s^2 + 2s + 5} = \frac{1}{2} \cdot \frac{2}{(s + 1)^2 + 4}$. Inversa: $\frac{1}{2}e^{-t}\operatorname{sen} 2t$.

## Atrasar no tempo

A **função degrau** $u(t - a)$ vale 0 antes de $a$ e 1 depois. É um interruptor. A transformada dela é $\frac{e^{-as}}{s}$.

$$
\mathcal{L}\{u(t - a)\, f(t - a)\} = e^{-as}F(s)
$$

> [!nao] Atrasar só o degrau
>
> Em $u(t - 2)\, t$, a função é $t$, e não $t - 2$. Reescreva: $t = (t - 2) + 2$. A transformada é $e^{-2s}\left(\frac{1}{s^2} + \frac{2}{s}\right)$.

> [!sim] Montar funções por partes com interruptores
>
> “Vale 3 entre 1 e 4, e zero fora”: liga em 1, desliga em 4. $3u(t - 1) - 3u(t - 4)$.

## Multiplicar por t

**$\mathcal{L}\{t\operatorname{sen} t\}$:** menos a derivada de $\frac{1}{s^2 + 1}$, que dá $\frac{2s}{(s^2 + 1)^2}$.

## Convolução: o produto do lado de lá

$$
F(s)\, G(s) = \mathcal{L}\{f * g\} \qquad (f * g)(t) = \int_0^t f(\tau)\, g(t - \tau)\, d\tau
$$

**$\frac{1}{s^2} \cdot \frac{1}{s - 1}$:** é $t * e^t = \int_0^t \tau e^{t - \tau}\, d\tau = e^t - t - 1$.

O que significa: a resposta de agora é a soma dos **ecos** de tudo o que aconteceu antes, cada um enfraquecido conforme a idade.

## Começo e fim sem voltar

$$
f(0) = \lim_{s \to \infty} sF(s) \qquad\qquad f(\infty) = \lim_{s \to 0} sF(s)
$$

O segundo só vale se $f$ realmente **se acalma**. Para $\operatorname{sen} t$, dá 0, mas o seno não tem limite.

## Indo mais fundo: um estalo que grava uma catedral

O **delta de Dirac**, $\delta(t)$, é um empurrão infinitamente curto e infinitamente forte, com área 1. Uma martelada ideal. A transformada dele é a mais simples de todas:

$$
\mathcal{L}\{\delta\} = 1
$$

O número 1 é o elemento neutro: multiplicar por ele não muda nada. Então, se você dá uma martelada em um sistema linear, a resposta é a **assinatura pura** dele. E, por causa da convolução, quem conhece essa assinatura sabe a resposta a **qualquer** entrada.

Engenheiros de som usam isso literalmente. Vão a uma catedral, estouram um balão e gravam os ecos por alguns segundos. De volta ao estúdio, fazem a convolução dessa gravação com uma voz seca, cantada em uma sala pequena. O resultado soa como se a pessoa tivesse cantado **dentro da catedral**. Um estalo carregava a igreja inteira.

## Treine

**1.** $\mathcal{L}\{e^{-t}t^2\}$

> [!resposta] Ver a resposta
>
> $\frac{2}{(s + 1)^3}$.

**2.** $\mathcal{L}\{y''\}$, com $y(0) = 1$ e $y'(0) = 0$.

> [!resposta] Ver a resposta
>
> $s^2 Y - s$.

**3.** Inversa de $\frac{e^{-3s}}{s^2}$.

> [!resposta] Ver a resposta
>
> $u(t - 3)(t - 3)$.
