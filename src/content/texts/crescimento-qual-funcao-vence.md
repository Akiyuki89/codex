> [!definicao]
>
> Comparar o **crescimento** de funções é perguntar qual fica maior quando $x$ é **enorme**. A resposta não depende do começo da corrida nem dos números que multiplicam.

> [!analogia] A lebre, a tartaruga e o foguete
>
> A lebre larga na frente. A tartaruga anda devagar, mas sempre. O foguete passa os primeiros segundos parado, só fazendo fumaça, e parece uma piada. Quem olhar a corrida por três segundos aposta na lebre. Quem esperar um minuto não verá mais o foguete.

```figura
titulo: A corrida, vista de mais longe a cada passo
plano: 0 10 0 60
altura: 280
marcas: 1 10
passo: Logaritmo: sobe sempre, mas quase não sai do chão.
curva neutro: log2(x) 1 10 | log₂ x @ 8.8 8
passo: Reta: 5x. Larga na frente de todo mundo.
curva neutro: log2(x) 1 10
curva verde: 5*x | 5x @ 9 38
passo: Quadrado: x². Empata com a reta em x = 5 e vai embora.
curva neutro: log2(x) 1 10
curva neutro: 5*x
curva lilas: x^2 | x² @ 8.6 56
ponto ambar: 5 25
passo: Exponencial: 2ˣ. Parece tímida, alcança o quadrado em x = 4 e some do gráfico.
curva neutro: log2(x) 1 10
curva neutro: 5*x
curva neutro: x^2
curva ambar: 2^x | 2ˣ @ 4.9 50
ponto ambar: 4 16
```

## A ordem de chegada

$$
1 \;\prec\; \log x \;\prec\; \sqrt{x} \;\prec\; x \;\prec\; x \log x \;\prec\; x^2 \;\prec\; x^3 \;\prec\; 2^x \;\prec\; x!
$$

O sinal $\prec$ se lê “cresce mais devagar que”. Veja os números:

| $x$ | $\log_2 x$ | $x$ | $x^2$ | $2^x$ |
| --- | --- | --- | --- | --- |
| 10 | 3,3 | 10 | 100 | 1.024 |
| 20 | 4,3 | 20 | 400 | cerca de 1 milhão |
| 50 | 5,6 | 50 | 2.500 | cerca de $10^{15}$ |
| 100 | 6,6 | 100 | 10.000 | cerca de $10^{30}$ |

Na última linha, o $x$ dobrou em relação à anterior. O logaritmo ganhou **1**. O quadrado **quadruplicou**. E a exponencial foi multiplicada por ela mesma.

## Como comparar duas

Divida uma pela outra e imagine $x$ enorme:

| $\frac{f(x)}{g(x)}$ vai para | Quem ganha |
| --- | --- |
| $0$ | $g$ cresce mais |
| um número positivo | empate no ritmo |
| $+\infty$ | $f$ cresce mais |

**$x^2$ contra $1000x$:**

$$
\frac{x^2}{1000x} = \frac{x}{1000} \to +\infty
$$

O quadrado vence, mesmo com o mil jogando contra. A ultrapassagem só demora mais: acontece em $x = 1000$.

**$3x^2 + 5x$ contra $x^2$:**

$$
\frac{3x^2 + 5x}{x^2} = 3 + \frac{5}{x} \to 3
$$

Mesmo ritmo. O $5x$ virou poeira.

> [!sim] Guarde só o termo mais forte
>
> Para saber como algo cresce, apague os termos menores e a constante que multiplica. $7x^3 + 100x^2 + 5000$ cresce como $x^3$. É essa ideia que a notação [Big O](/conceitos/complexidade-big-o) usa para comparar algoritmos.

> [!nao] No começo pode ser o contrário
>
> Com $x = 10$, $1000x$ vale 10.000, e $x^2$, só 100. Se o seu problema nunca passa de $x = 10$, a “pior” função é a melhor. A ordem fala do **longo prazo**.

## As ultrapassagens famosas

**Qualquer exponencial vence qualquer potência.** Até $1,01^x$ vence $x^{100}$, só que muito tarde. A ultrapassagem definitiva fica perto de $x = 118.000$.

**Qualquer potência vence o logaritmo.** Até $x^{0,01}$ vence $\log x$, também muito tarde.

**O fatorial vence a exponencial.** Em $\frac{2^n}{n!}$, cada passo multiplica em cima por 2 e embaixo por um número cada vez maior:

$$
\frac{2^n}{n!} = \frac{2}{1} \cdot \frac{2}{2} \cdot \frac{2}{3} \cdot \frac{2}{4} \cdots \frac{2}{n}
$$

A partir do terceiro fator, todos são menores que 1 e encolhem.

## O tabuleiro de xadrez

Diz a lenda que o inventor do xadrez pediu 1 grão de trigo pela primeira casa, 2 pela segunda, 4 pela terceira, sempre dobrando. O rei riu do pedido. O total das 64 casas é:

$$
2^{64} - 1 \approx 1,8 \cdot 10^{19} \text{ grãos}
$$

Contando 25 mil grãos por quilo, são mais de 700 bilhões de toneladas, muito mais que toda a colheita anual do mundo.

## Indo mais fundo: por que a exponencial sempre vence

Compare $2^x$ com $x^2$ e veja o que acontece com cada um quando $x$ aumenta 1.

- A exponencial é multiplicada por **2**, sempre.
- O quadrado é multiplicado por $\left(\frac{x + 1}{x}\right)^2$. Com $x = 10$, isso dá $1,21$. Com $x = 100$, dá $1,02$.

O multiplicador da potência vai **caindo para 1**, e o da exponencial fica parado em 2. Em algum momento o dela é maior, e, dali em diante, a distância só aumenta.

O argumento vale para qualquer expoente $k$ e qualquer base $b > 1$:

$$
\left(\frac{x + 1}{x}\right)^k = \left(1 + \frac{1}{x}\right)^k \to 1 < b
$$

## Treine

**1.** Ponha em ordem de crescimento: $x^3$, $500x$, $1,5^x$, $\log x$.

> [!resposta] Ver a resposta
>
> $\log x \prec 500x \prec x^3 \prec 1,5^x$.

**2.** A partir de que $x$ positivo $x^2$ passa $50x$?

> [!resposta] Ver a resposta
>
> $x^2 > 50x$ dá $x > 50$, para $x$ positivo.

**3.** Em $\dfrac{4x^2 + 9x}{2x^2 + 1}$, para que número o resultado vai quando $x$ cresce?

> [!resposta] Ver a resposta
>
> Mesmo grau: fica a divisão dos líderes, $\frac{4}{2} = 2$.
