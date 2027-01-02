> [!definicao]
>
> Para séries de termos **positivos**, compare com uma cujo destino você já sabe. Se $0 \le a_n \le b_n$:

$$
\sum b_n \text{ converge} \Rightarrow \sum a_n \text{ converge} \qquad \sum a_n \text{ diverge} \Rightarrow \sum b_n \text{ diverge}
$$

> [!analogia] O irmão mais velho
>
> O irmão mais velho gasta mais que você **todos os dias**, e a mesada dele nunca acaba com o dinheiro da família. Então a sua também não acaba. Por outro lado, se você, que gasta menos, já levou a família à falência, ele com certeza também levou. As outras duas combinações não dizem **nada**.

```figura
titulo: Preso embaixo de quem converge
plano: 0 11 -0.12 1.15
altura: 240
marcas: 2 0.5
passo: 1/n² converge. As barras cabem em um total finito.
retangulos lilas: 1/piso(x)^2 1 10 9 0
passo: 1/(n² + n) é menor em cada barra. Só pode convergir também.
retangulos lilas: 1/piso(x)^2 1 10 9 0
retangulos verde: 1/(piso(x)^2+piso(x)) 1 10 9 0
```

## Comparação direta

**$\sum \frac{1}{n^2 + 3n + 1}$.**

```conta
Prender embaixo de uma conhecida
n^2 + 3n + 1 > n^2 | para $n \ge 1$, só somamos coisas positivas
\frac{1}{n^2 + 3n + 1} < \frac{1}{n^2} | denominador maior, fração menor
\sum \frac{1}{n^2} \text{ converge } (p = 2) | a maior é conhecida
\sum \frac{1}{n^2 + 3n + 1} \text{ converge} | a menor está presa embaixo dela
```

Por que isso prova? Como os termos são positivos, as somas parciais **só sobem**. E nunca passam da soma da maior, que é um teto. Quem só sobe e tem teto [converge](/conceitos/limite-de-uma-sequencia).

Com números, os três primeiros termos: $\frac{1}{5}$, $\frac{1}{11}$, $\frac{1}{19}$ somam $0,344$. Os da maior, $1 + \frac{1}{4} + \frac{1}{9} = 1,361$.

> [!nao] Comparar para o lado errado
>
> “É **maior** que uma convergente” e “é **menor** que uma divergente” não concluem nada. Todo mundo é maior que alguma coisa que converge.

## Comparação no limite

$\frac{1}{n^2 - 5}$ é **maior** que $\frac{1}{n^2}$, por um triz. A comparação direta trava. Mas, lá longe, as duas são praticamente iguais. O que importa é a **razão**:

$$
\lim_{n \to \infty} \frac{a_n}{b_n} = L, \quad 0 < L < \infty \quad\Rightarrow\quad \text{mesmo destino}
$$

```conta
Por que o limite basta, com $L = 3$
\frac{a_n}{b_n} \to 3 \Rightarrow 2 < \frac{a_n}{b_n} < 4 | de um ponto em diante, a divisão fica perto de 3
2b_n < a_n < 4b_n | multiplique por $b_n$, que é positivo
\sum b_n \text{ converge} \Rightarrow \sum a_n \text{ converge} | está presa embaixo de $4\sum b_n$
\sum b_n \text{ diverge} \Rightarrow \sum a_n \text{ diverge} | é empurrada por $2\sum b_n$
```

**$\sum \frac{3n + 2}{n^3 - 4}$, a partir de $n = 2$.**

```conta
Achar o parceiro e dividir
\frac{3n + 2}{n^3 - 4} \sim \frac{3n}{n^3} = \frac{3}{n^2} | fique com o mais forte de cima e o de baixo: compare com $b_n = \frac{1}{n^2}$
\frac{3n + 2}{n^3 - 4} \div \frac{1}{n^2} = \frac{3n^3 + 2n^2}{n^3 - 4} | dividir por $\frac{1}{n^2}$ é multiplicar por $n^2$
= \frac{3 + \frac{2}{n}}{1 - \frac{4}{n^3}} | divida tudo por $n^3$
\to \frac{3 + 0}{1 - 0} = 3 | positivo e finito: mesmo destino
\sum \frac{1}{n^2} \text{ converge} \Rightarrow \text{esta também} | $p = 2$
```

| $L$ | Conclusão |
| --- | --- |
| positivo e finito | mesmo destino |
| $0$ | se $\sum b_n$ converge, $\sum a_n$ converge |
| $\infty$ | se $\sum b_n$ diverge, $\sum a_n$ diverge |

> [!sim] A receita para achar com quem comparar
>
> Apague tudo menos o termo **mais forte** de cima e o mais forte de baixo. O que sobra é o $b_n$.

| Série | Compare com |
| --- | --- |
| $\frac{n + 1}{n^3 + 2}$ | $\frac{1}{n^2}$ |
| $\frac{\sqrt{n}}{n + 5}$ | $\frac{1}{\sqrt{n}}$ |
| $\frac{1}{2^n + n}$ | $\frac{1}{2^n}$ |
| $\frac{5^n}{3^n + 4^n}$ | $\left(\frac{5}{4}\right)^n$ |

```conta
As quatro linhas, conferidas
\frac{n + 1}{n^3 + 2} \cdot n^2 = \frac{n^3 + n^2}{n^3 + 2} \to 1 | mesmo destino de $\frac{1}{n^2}$: **converge**
\frac{\sqrt{n}}{n + 5} \cdot \sqrt{n} = \frac{n}{n + 5} \to 1 | mesmo destino de $\frac{1}{\sqrt{n}}$: **diverge**
\frac{1}{2^n + n} < \frac{1}{2^n} | comparação direta com geométrica de razão $\frac{1}{2}$: **converge**
\frac{5^n}{3^n + 4^n} \div \left(\frac{5}{4}\right)^n = \frac{4^n}{3^n + 4^n} | multiplique por $\frac{4^n}{5^n}$: o $5^n$ cancela
= \frac{1}{\left(\frac{3}{4}\right)^n + 1} \to 1 | divida por $4^n$: mesmo destino da geométrica de razão $\frac{5}{4}$, **diverge**
```

## Truques úteis

- $\lvert \operatorname{sen} n \rvert \le 1$: então $\frac{\operatorname{sen}^2 n}{n^2} \le \frac{1}{n^2}$.
- $\ln n < n^p$ para qualquer $p > 0$, lá longe. Então $\frac{\ln n}{n^2} < \frac{n^{0,5}}{n^2} = \frac{1}{n^{1,5}}$: converge.
- $n! \ge 2^{n-1}$: então $\frac{1}{n!} \le \frac{1}{2^{n-1}}$, e $\sum \frac{1}{n!}$ converge.

```conta
O último truque, com números
4! = 4 \cdot 3 \cdot 2 \cdot 1 \ge 2 \cdot 2 \cdot 2 \cdot 1 = 2^3 | troque cada fator, menos o 1, por 2: só diminui
\frac{1}{4!} = \frac{1}{24} \le \frac{1}{8} = \frac{1}{2^3} | inverta: a desigualdade vira
\sum_{n=1}^{\infty} \frac{1}{2^{n-1}} = \frac{1}{1 - \frac{1}{2}} = 2 | geométrica que começa em 1
\sum_{n=1}^{\infty} \frac{1}{n!} \le 2 | presa embaixo; o valor é $e - 1 \approx 1,718$
```

> [!atencao] Só para positivos
>
> $-\frac{1}{n}$ é menor que $\frac{1}{n^2}$ em todos os termos, e $\sum -\frac{1}{n}$ diverge. Com sinais misturados, use o módulo e veja a [convergência absoluta](/conceitos/convergencia-absoluta).

## Indo mais fundo: a harmônica sem o 9

Tire da série harmônica todos os termos cujo número tem algum algarismo **9**: saem $\frac{1}{9}$, $\frac{1}{19}$, $\frac{1}{90}$, $\frac{1}{1987}$… A que sobra **converge**. Parece absurdo: tiramos tão pouco!

A prova é uma comparação. Entre os números de 1 algarismo, sobram 8, com termos de no máximo 1. Entre os de 2 algarismos, sobram $8 \cdot 9 = 72$, com termos de no máximo $\frac{1}{10}$. De 3, $8 \cdot 9^2$, de no máximo $\frac{1}{100}$:

$$
8 + 8 \cdot \frac{9}{10} + 8 \cdot \frac{81}{100} + \ldots = \frac{8}{1 - \frac{9}{10}} = 80
$$

Preso embaixo de uma geométrica que vale 80. É a **série de Kempner**, de 1914, e vale cerca de $22,9$. O “tão pouco” era engano: entre os números de 100 algarismos, só cerca de 3 em cada **cem mil** escapam de ter um 9. Quase todos os números grandes têm um 9 em algum lugar.

## Treine

**1.** $\sum \frac{1}{3^n + 7}$

> [!resposta] Ver a resposta
>
> $3^n + 7 > 3^n$, então $\frac{1}{3^n + 7} < \frac{1}{3^n}$.
>
> $\sum \left(\frac{1}{3}\right)^n$ é geométrica, com $r = \frac{1}{3} < 1$: converge. A menor também **converge**.

**2.** $\sum \frac{n^2}{n^3 + 1}$

> [!resposta] Ver a resposta
>
> Os mais fortes: $\frac{n^2}{n^3} = \frac{1}{n}$. Divida por ela:
>
> $$
> \frac{n^2}{n^3 + 1} \cdot n = \frac{n^3}{n^3 + 1} \to 1
> $$
>
> Positivo e finito: mesmo destino da harmônica. **Diverge.**

**3.** $\sum \operatorname{sen}\frac{1}{n}$

> [!resposta] Ver a resposta
>
> Com $x = \frac{1}{n} \to 0$, use o limite fundamental $\frac{\operatorname{sen} x}{x} \to 1$:
>
> $$
> \frac{\operatorname{sen}\frac{1}{n}}{\frac{1}{n}} \to 1
> $$
>
> Mesmo destino de $\sum \frac{1}{n}$: **diverge**.
