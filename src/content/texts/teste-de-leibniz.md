> [!definicao]
>
> Uma série **alternada** troca de sinal a cada termo. O **teste de Leibniz** diz que $\sum (-1)^{n+1} b_n$, com $b_n > 0$, **converge** se:

$$
\text{1) } b_{n+1} \le b_n \qquad\qquad \text{2) } \lim_{n \to \infty} b_n = 0
$$

> [!analogia] O pêndulo cansado
>
> Um passo para a frente. Um passo **menor** para trás. Outro, menor ainda, para a frente. Você fica preso entre o último avanço e o último recuo, e esse espaço **encolhe até zero**. Não dá para fugir: você vai parar em algum ponto.

```figura
titulo: As somas pulam em volta do limite, cada vez mais perto
plano: -0.12 1.15 -0.6 5
altura: 270
eixos: x
marcas: 0.5 1
tracejado lilas: 0.6931 -0.3 0.6931 4.8
texto lilas: 0.69 -0.5 | ln 2
passo: + 1
seta verde: 0 4.4 1 4.4
passo: − 1/2
seta verde: 0 4.4 1 4.4
seta erro: 1 3.6 0.5 3.6
passo: + 1/3
seta verde: 0 4.4 1 4.4
seta erro: 1 3.6 0.5 3.6
seta verde: 0.5 2.8 0.8333 2.8
passo: − 1/4, + 1/5… e vai fechando.
seta verde: 0 4.4 1 4.4
seta erro: 1 3.6 0.5 3.6
seta verde: 0.5 2.8 0.8333 2.8
seta erro: 0.8333 2 0.5833 2
seta verde: 0.5833 1.2 0.7833 1.2
seta erro: 0.7833 0.4 0.6167 0.4
```

## De onde vem

```conta
Por que as somas ficam presas
S_4 = S_2 + (b_3 - b_4) \ge S_2 | $b_3 \ge b_4$: de duas em duas, as somas **pares sobem**
S_4 = b_1 - (b_2 - b_3) - b_4 \le b_1 | agrupe de outro jeito: só se desconta de $b_1$, que é um **teto**
S_{2m} \to S | quem só sobe e tem teto converge
S_{2m+1} = S_{2m} + b_{2m+1} \to S + 0 | as ímpares diferem das pares por um termo que vai a zero
S_n \to S | pares e ímpares vão para o mesmo lugar
```

Com a harmônica alternada: $1$; $0,5$; $0,833$; $0,583$; $0,783$; $0,617$. As pares sobem ($0,5$; $0,583$; $0,617$), e as ímpares descem ($1$; $0,833$; $0,783$). O valor está preso no meio.

## Usar

**$\sum_{n=1}^{\infty} \frac{(-1)^{n+1}}{\sqrt{n}}$.**

```conta
Conferir as duas condições
b_n = \frac{1}{\sqrt{n}} | tire o sinal
\sqrt{n + 1} > \sqrt{n} \Rightarrow \frac{1}{\sqrt{n + 1}} < \frac{1}{\sqrt{n}} | raiz maior embaixo, fração menor: **diminui**
\lim_{n \to \infty} \frac{1}{\sqrt{n}} = 0 | com $n = 10.000$, já é $0,01$: **vai a zero**
\sum \frac{(-1)^{n+1}}{\sqrt{n}} \text{ converge} | as duas condições valem
```

Sem os sinais, $p = \frac{1}{2}$ divergiria. Foram os cancelamentos que salvaram.

## A harmônica alternada

$$
1 - \frac{1}{2} + \frac{1}{3} - \frac{1}{4} + \ldots = \ln 2 \approx 0,693
$$

```conta
De onde vem o $\ln 2$
1 - \frac{1}{2} + \frac{1}{3} - \frac{1}{4} = \left(1 + \frac{1}{2} + \frac{1}{3} + \frac{1}{4}\right) - 2\left(\frac{1}{2} + \frac{1}{4}\right) | troque cada menos por mais e desconte duas vezes
= H_4 - \left(1 + \frac{1}{2}\right) = H_4 - H_2 | o 2 cancela com os pares; $H_n$ é a soma da harmônica até $n$
S_{2n} = H_{2n} - H_n | o mesmo truque vale para qualquer quantidade par
\approx (\ln 2n + 0,577) - (\ln n + 0,577) | a harmônica cresce como $\ln n + 0,577$
= \ln\frac{2n}{n} = \ln 2 | as constantes cancelam, e diferença de logaritmos é logaritmo da divisão
```

A mesma lista da harmônica, com sinais, e uma vai para o infinito e a outra para um número.

## Reconhecer o sinal

| Escrita | Sinais |
| --- | --- |
| $(-1)^n$ | $-, +, -, +$ (de $n = 1$) |
| $(-1)^{n+1}$ | $+, -, +, -$ |
| $\cos(n\pi)$ | igual a $(-1)^n$ |

## O melhor estimador de erro

Como você está sempre preso entre dois saltos, o erro é menor que o **próximo** salto:

$$
\lvert S - S_n \rvert \le b_{n+1}
$$

**Calcule $1 - \frac{1}{2!} + \frac{1}{4!} - \frac{1}{6!} + \ldots$ com erro menor que 0,0001.**

```conta
Quantos termos, e a soma
\frac{1}{6!} = \frac{1}{720} \approx 0,0014 | ainda maior que 0,0001: este precisa entrar
\frac{1}{8!} = \frac{1}{40.320} \approx 0,000025 | já é pequeno: pode ficar de fora, e é o teto do erro
1 - 0,5 = 0,5 | os dois primeiros
0,5 + 0,041667 = 0,541667 | some $\frac{1}{4!} = \frac{1}{24}$
0,541667 - 0,001389 = 0,540278 | tire $\frac{1}{6!}$
```

O exato é $\cos 1 = 0,540302$. O erro foi $0,000024$, menor que o teto.

> [!sim] E sabe o lado
>
> Se o próximo termo é **positivo**, a soma parcial está abaixo do valor. Se é negativo, está acima.

## Quando falha

> [!nao] Os termos não vão a zero
>
> $\sum (-1)^n\frac{n}{n + 1}$: os tamanhos vão a 1. **Diverge**, pelo [teste da divergência](/conceitos/propriedades-das-series).

> [!atencao] Diminuir também é necessário
>
> Se os tamanhos vão a zero, mas de forma bagunçada, pode divergir. Exemplo: positivos $\frac{1}{n}$ intercalados com negativos $\frac{1}{n^2}$. Os negativos são fracos demais para compensar.

> [!atencao] Para provar que diminui
>
> Compare $b_{n+1}$ com $b_n$, ou derive: se $f'(x) < 0$ a partir de um ponto, serve.

## Indo mais fundo: pi com sinais trocados

A série de **Leibniz** mais famosa, de 1674:

$$
\frac{\pi}{4} = 1 - \frac{1}{3} + \frac{1}{5} - \frac{1}{7} + \frac{1}{9} - \ldots
$$

Os ímpares, com sinais trocados, dão **pi**. Ela sai da [série do arco tangente](/conceitos/derivar-e-integrar-series), $\arctg x = x - \frac{x^3}{3} + \frac{x^5}{5} - \ldots$, com $x = 1$, porque o ângulo de tangente 1 é $\frac{\pi}{4}$. Somando cinco termos: $4(1 - 0,3333 + 0,2 - 0,1429 + 0,1111) = 3,34$. Longe ainda.

Já era conhecida na Índia uns três séculos antes, pela escola de **Madhava**, em Kerala.

É linda e quase inútil para calcular. O erro é menor que o próximo termo, mas os termos encolhem devagar demais: para 3 casas de $\pi$, são precisos cerca de **mil** termos. Para 10 casas, bilhões. Madhava sabia disso e somava um pequeno termo de **correção** no fim, que multiplicava as casas certas. Convergir é uma coisa. Convergir **rápido** é outra, e quase toda a arte de calcular $\pi$ está na segunda.

## Treine

**1.** $\sum \frac{(-1)^n}{\ln n}$, a partir de 2.

> [!resposta] Ver a resposta
>
> $b_n = \frac{1}{\ln n}$. O logaritmo cresce, então a fração diminui. E $\ln n \to \infty$, então $b_n \to 0$.
>
> As duas condições valem: **converge**.

**2.** $\sum \frac{(-1)^n n^2}{n^2 + 5}$

> [!resposta] Ver a resposta
>
> Tire o sinal e divida por $n^2$:
>
> $$
> \frac{n^2}{n^2 + 5} = \frac{1}{1 + \frac{5}{n^2}} \to 1
> $$
>
> Os tamanhos não vão a zero: a série fica pulando perto de 1 e $-1$. **Diverge.**

**3.** Quantos termos da harmônica alternada dão erro menor que 0,01?

> [!resposta] Ver a resposta
>
> O erro é no máximo o próximo termo, $\frac{1}{n + 1}$. Para ele ser menor que $0,01$:
>
> $$
> \frac{1}{n + 1} < \frac{1}{100} \quad\Rightarrow\quad n > 99
> $$
>
> Com $n = 99$, o teto é exatamente $0,01$, e o erro de verdade fica abaixo dele: **99 termos** bastam.
