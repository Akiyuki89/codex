> [!definicao]
>
> Uma série é **telescópica** quando cada termo é uma **diferença**, $b_n - b_{n+1}$. Na soma, o meio todo se cancela:

$$
\sum_{n=1}^{\infty} (b_n - b_{n+1}) = \verde{b_1} - \lim_{n \to \infty} \lilas{b_n}
$$

> [!analogia] A luneta de pirata
>
> Uma luneta aberta é comprida, feita de vários tubos. Empurre uma ponta: cada tubo entra **dentro** do seguinte, e ela fica do tamanho de um só. A soma telescópica parece longa. Quando você a fecha, sobram só as duas pontas.

```figura
titulo: O meio se cancela
plano: 0 10 0 6
altura: 240
eixos: nenhum
passo: Cada termo é uma diferença.
texto verde: 2.6 5.2 | 1 − 1/2
texto verde: 5 4.2 | + 1/2 − 1/3
texto verde: 6.6 3.2 | + 1/3 − 1/4
texto verde: 8 2.2 | + 1/4 − 1/5
passo: O −1/2 mata o +1/2. O −1/3 mata o +1/3.
texto verde: 2.2 5.2 | 1
texto erro: 3.2 5.2 | − 1/2
texto erro: 4.4 4.2 | + 1/2
texto erro: 5.7 4.2 | − 1/3
texto erro: 6 3.2 | + 1/3
texto erro: 7.3 3.2 | − 1/4
texto erro: 7.4 2.2 | + 1/4
texto lilas: 8.7 2.2 | − 1/5
passo: Sobram o primeiro e o último.
texto verde: 2.2 5.2 | 1
texto lilas: 8.7 2.2 | − 1/5
texto ambar: 5 0.8 | soma = 1 − 1/5
```

## Usar

**$\sum_{n=1}^{\infty} \frac{1}{n(n + 1)}$.**

```conta
Virar uma diferença (frações parciais)
\frac{1}{n(n + 1)} = \frac{A}{n} + \frac{B}{n + 1} | quebre: uma fração para cada fator
1 = A(n + 1) + Bn | tire os denominadores
n = 0: \; A = 1 \qquad n = -1: \; B = -1 | cada valor apaga uma letra
\frac{1}{n(n + 1)} = \frac{1}{n} - \frac{1}{n + 1} | teste com $n = 2$: $\frac{1}{6} = \frac{1}{2} - \frac{1}{3}$
```

```conta
Somar e fechar a luneta
S_n = \left(1 - \erro{\frac{1}{2}}\right) + \left(\erro{\frac{1}{2}} - \ambar{\frac{1}{3}}\right) + \ldots + \left(\frac{1}{n} - \frac{1}{n + 1}\right) | escreva cada termo como diferença
S_n = 1 - \frac{1}{n + 1} | cada negativo cancela com o positivo seguinte; sobram as pontas
S_4 = \frac{1}{2} + \frac{1}{6} + \frac{1}{12} + \frac{1}{20} = 0,8 | confira com 4 termos: $1 - \frac{1}{5} = 0,8$
\lim_{n \to \infty} S_n = 1 - 0 = 1 | $\frac{1}{n + 1}$ vai a zero: a série vale **1**
```

A diferença do primeiro passo vem das [frações parciais](/conceitos/fracoes-parciais).

## Quando o vizinho está mais longe

**$\sum_{n=1}^{\infty} \frac{2}{n(n + 2)}$.** Agora cada termo cancela com o **segundo** seguinte.

```conta
Virar uma diferença
2 = A(n + 2) + Bn | de $\frac{2}{n(n + 2)} = \frac{A}{n} + \frac{B}{n + 2}$, sem os denominadores
n = 0: \; A = 1 \qquad n = -2: \; B = -1 | $2 = 2A$ e $2 = -2B$
\frac{2}{n(n + 2)} = \frac{1}{n} - \frac{1}{n + 2} | a diferença pula um
```

```conta
Ver quem sobra
\left(\verde{1} - \frac{1}{3}\right) + \left(\verde{\frac{1}{2}} - \frac{1}{4}\right) + \left(\frac{1}{3} - \frac{1}{5}\right) + \ldots | o $-\frac{1}{3}$ só cancela com o terceiro termo
S_n = \verde{1 + \frac{1}{2}} - \frac{1}{n + 1} - \frac{1}{n + 2} | sobram **dois** no começo e dois no fim
\lim_{n \to \infty} S_n = 1 + \frac{1}{2} = \frac{3}{2} | os dois do fim vão a zero
```

> [!sim] Escreva sempre os quatro primeiros termos
>
> Só assim dá para **ver** quem sobra. Não tente adivinhar.

## Com logaritmo e com raiz

```conta
$\sum_{n=1}^{\infty} \ln\frac{n + 1}{n}$
\ln\frac{n + 1}{n} = \ln(n + 1) - \ln n | o logaritmo de uma divisão é uma subtração
S_n = (\ln 2 - \ln 1) + (\ln 3 - \ln 2) + \ldots | o $\ln 2$ cancela, depois o $\ln 3$, e assim por diante
S_n = \ln(n + 1) - \ln 1 = \ln(n + 1) | sobram as pontas; $\ln 1 = 0$
\ln(n + 1) \to \infty | **diverge**, embora os termos vão a $\ln 1 = 0$
```

```conta
$\sum_{n=1}^{\infty} \frac{1}{\sqrt{n + 1} + \sqrt{n}}$
\frac{1}{\sqrt{n + 1} + \sqrt{n}} \cdot \frac{\sqrt{n + 1} - \sqrt{n}}{\sqrt{n + 1} - \sqrt{n}} | multiplique pelo conjugado, em cima e embaixo
= \frac{\sqrt{n + 1} - \sqrt{n}}{(n + 1) - n} = \sqrt{n + 1} - \sqrt{n} | soma vezes diferença é diferença de quadrados; embaixo dá 1
S_n = \sqrt{n + 1} - \sqrt{1} | o meio cancela
S_n \to \infty | com $n = 99$, já vale $10 - 1 = 9$: **diverge**
```

> [!nao] Telescópica não quer dizer convergente
>
> O cancelamento dá a soma parcial em uma fórmula curta. Depois disso, ainda é preciso fazer o **limite**.

> [!nao] Esquecer o último termo
>
> A soma é $b_1$ **menos o limite** de $b_n$. Se $b_n \to 5$, a soma é $b_1 - 5$. O final só some quando vai a zero.

## Reconhecer

| Pista | Tente |
| --- | --- |
| fração com fatores vizinhos embaixo | frações parciais |
| $\ln$ de fração | separar em diferença |
| $\sqrt{n + 1}$ e $\sqrt{n}$ | conjugado |
| $\frac{n}{(n + 1)!}$ | $\frac{1}{n!} - \frac{1}{(n + 1)!}$ |

```conta
A última linha, até o fim
\frac{n}{(n + 1)!} = \frac{(n + 1) - 1}{(n + 1)!} | some 1 e tire 1 em cima
= \frac{n + 1}{(n + 1)!} - \frac{1}{(n + 1)!} = \frac{1}{n!} - \frac{1}{(n + 1)!} | $(n + 1)! = (n + 1) \cdot n!$: o $n + 1$ cancela
S_3 = \frac{1}{2} + \frac{2}{6} + \frac{3}{24} = 1 - \frac{1}{24} \approx 0,958 | com 3 termos: só as pontas importam
\sum_{n=1}^{\infty} \frac{n}{(n + 1)!} = 1 - 0 = 1 | $\frac{1}{(n + 1)!}$ vai a zero
```

## Indo mais fundo: é o teorema fundamental, sem curva

Compare as duas frases:

$$
\int_a^b F'(x)\, dx = F(b) - F(a) \qquad\qquad \sum_{k=1}^{n} (b_{k+1} - b_k) = b_{n+1} - b_1
$$

São a **mesma ideia**. Somar todas as pequenas mudanças dá a mudança total: só as pontas importam. O [teorema fundamental do cálculo](/conceitos/teorema-fundamental-do-calculo) é uma soma telescópica com degraus infinitamente finos.

Foi por aqui que **Leibniz** chegou ao Cálculo. Em 1672, em Paris, Christiaan Huygens lhe deu um desafio: somar os inversos dos números triangulares, $1 + \frac{1}{3} + \frac{1}{6} + \frac{1}{10} + \ldots$. Leibniz escreveu cada um como o dobro de uma diferença, viu tudo se cancelar e respondeu: **2**.

```conta
A conta de Leibniz
T_n = 1 + 2 + \ldots + n = \frac{n(n + 1)}{2} | os triangulares: 1, 3, 6, 10…
\frac{1}{T_n} = \frac{2}{n(n + 1)} = 2\left(\frac{1}{n} - \frac{1}{n + 1}\right) | o inverso é o dobro de uma diferença
\sum_{n=1}^{\infty} \frac{1}{T_n} = 2 \cdot 1 = 2 | a soma das diferenças vale 1, como vimos
```

A experiência de que somas e diferenças se desfazem o acompanhou até o símbolo $\int$.

## Treine

**1.** $\sum_{n=2}^{\infty} \left(\frac{1}{n} - \frac{1}{n + 1}\right)$

> [!resposta] Ver a resposta
>
> $S_n = \left(\frac{1}{2} - \frac{1}{3}\right) + \left(\frac{1}{3} - \frac{1}{4}\right) + \ldots$ O meio cancela.
>
> Sobra o primeiro, $\frac{1}{2}$, menos o último, $\frac{1}{n + 1}$, que vai a zero.
>
> A soma é **$\frac{1}{2}$**.

**2.** $\sum_{n=1}^{\infty} \frac{1}{(2n - 1)(2n + 1)}$

> [!resposta] Ver a resposta
>
> Frações parciais: $1 = A(2n + 1) + B(2n - 1)$. Com $n = \frac{1}{2}$: $A = \frac{1}{2}$. Com $n = -\frac{1}{2}$: $B = -\frac{1}{2}$.
>
> $$
> \frac{1}{2}\left[\left(1 - \frac{1}{3}\right) + \left(\frac{1}{3} - \frac{1}{5}\right) + \ldots\right] = \frac{1}{2}\left(1 - \frac{1}{2n + 1}\right)
> $$
>
> O último some, e a soma é **$\frac{1}{2}$**.

**3.** $\sum_{n=1}^{\infty} \left(\frac{n + 1}{n} - \frac{n + 2}{n + 1}\right)$

> [!resposta] Ver a resposta
>
> $b_n = \frac{n + 1}{n} = 1 + \frac{1}{n}$. O primeiro é $b_1 = 2$, e o limite é $1$, que **não** é zero.
>
> $$
> b_1 - \lim b_n = 2 - 1 = 1
> $$
