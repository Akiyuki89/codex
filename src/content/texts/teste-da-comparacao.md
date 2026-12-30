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

### 1. Quem manda?

$n^2$

### 2. Compare

$\frac{1}{n^2 + 3n + 1} < \frac{1}{n^2}$

### 3. A maior converge?

$p = 2$: sim

### 4. Conclua

A menor converge

> [!nao] Comparar para o lado errado
>
> “É **maior** que uma convergente” e “é **menor** que uma divergente” não concluem nada. Todo mundo é maior que alguma coisa que converge.

## Comparação no limite

$\frac{1}{n^2 - 5}$ é **maior** que $\frac{1}{n^2}$, por um triz. A comparação direta trava. Mas, lá longe, as duas são praticamente iguais. O que importa é a **razão**:

$$
\lim_{n \to \infty} \frac{a_n}{b_n} = L, \quad 0 < L < \infty \quad\Rightarrow\quad \text{mesmo destino}
$$

**$\sum \frac{3n + 2}{n^3 - 4}$, a partir de $n = 2$.** Os mais fortes: $\frac{3n}{n^3} = \frac{3}{n^2}$. Compare com $b_n = \frac{1}{n^2}$:

$$
\frac{3n + 2}{n^3 - 4} \cdot n^2 = \frac{3n^3 + 2n^2}{n^3 - 4} \to 3
$$

3 é positivo e finito. $\sum \frac{1}{n^2}$ converge: esta também.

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

## Truques úteis

- $\lvert \operatorname{sen} n \rvert \le 1$: então $\frac{\operatorname{sen}^2 n}{n^2} \le \frac{1}{n^2}$.
- $\ln n < n^p$ para qualquer $p > 0$, lá longe. Então $\frac{\ln n}{n^2} < \frac{n^{0,5}}{n^2} = \frac{1}{n^{1,5}}$: converge.
- $n! \ge 2^{n-1}$: então $\frac{1}{n!} \le \frac{1}{2^{n-1}}$, e $\sum \frac{1}{n!}$ converge.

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
> Menor que $\frac{1}{3^n}$: converge.

**2.** $\sum \frac{n^2}{n^3 + 1}$

> [!resposta] Ver a resposta
>
> Comporta-se como $\frac{1}{n}$, com limite 1: diverge.

**3.** $\sum \operatorname{sen}\frac{1}{n}$

> [!resposta] Ver a resposta
>
> $\frac{\operatorname{sen}(1/n)}{1/n} \to 1$: mesmo destino da harmônica, diverge.
