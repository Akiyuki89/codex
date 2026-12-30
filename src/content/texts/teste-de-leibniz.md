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

## Usar

**$\sum_{n=1}^{\infty} \frac{(-1)^{n+1}}{\sqrt{n}}$.**

### 1. Tire o sinal

$b_n = \frac{1}{\sqrt{n}}$

### 2. Diminui?

$\frac{1}{\sqrt{n + 1}} < \frac{1}{\sqrt{n}}$: sim

### 3. Vai a zero?

Sim

### 4. Conclua

**Converge**

Sem os sinais, $p = \frac{1}{2}$ divergiria. Foram os cancelamentos que salvaram.

## A harmônica alternada

$$
1 - \frac{1}{2} + \frac{1}{3} - \frac{1}{4} + \ldots = \ln 2 \approx 0,693
$$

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

$\frac{1}{8!} \approx 0,000025$ já é pequeno. Basta somar até $\frac{1}{6!}$: $0,54028$. O exato é $\cos 1 = 0,54030$.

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

Os ímpares, com sinais trocados, dão **pi**. Já era conhecida na Índia uns três séculos antes, pela escola de **Madhava**, em Kerala.

É linda e quase inútil para calcular. O erro é menor que o próximo termo, mas os termos encolhem devagar demais: para 3 casas de $\pi$, são precisos cerca de **mil** termos. Para 10 casas, bilhões. Madhava sabia disso e somava um pequeno termo de **correção** no fim, que multiplicava as casas certas. Convergir é uma coisa. Convergir **rápido** é outra, e quase toda a arte de calcular $\pi$ está na segunda.

## Treine

**1.** $\sum \frac{(-1)^n}{\ln n}$, a partir de 2.

> [!resposta] Ver a resposta
>
> $\frac{1}{\ln n}$ diminui e vai a 0: converge.

**2.** $\sum \frac{(-1)^n n^2}{n^2 + 5}$

> [!resposta] Ver a resposta
>
> Os tamanhos vão a 1: diverge.

**3.** Quantos termos da harmônica alternada dão erro menor que 0,01?

> [!resposta] Ver a resposta
>
> $\frac{1}{n + 1} \le 0,01$: **99** termos.
