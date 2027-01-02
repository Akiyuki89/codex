> [!definicao]
>
> A **função de distribuição acumulada** é a chance de $X$ ser **no máximo** $x$:

$$
F(x) = P(X \le x)
$$

> [!analogia] O cofrinho com marcador
>
> A cada valor que você passa, a chance dele cai no cofrinho. $F(x)$ é **quanto já tem** no cofre quando você chega em $x$. No começo está vazio, 0. Nunca se tira dinheiro, então nunca diminui. No fim, tem 1 inteiro.

```figura
titulo: A área que se junta vira altura
plano: -3.4 3.4 -0.12 1.1
altura: 270
marcas: 1 0.5
controle: x0 -3 3 0.5 0.25
leitura: até {x0}, já se juntou {100*normal(x0)}%
area verde: 0.3989*exp(-x^2/2) -3.4 x0
curva neutro: 0.3989*exp(-x^2/2)
curva lilas: normal(x) -3.4 3.4
ponto ambar: x0 normal(x0)
```

## Na discreta: uma escada

**Dado comum.**

| $x$ | 1 | 2 | 3 | 4 | 5 | 6 |
| --- | --- | --- | --- | --- | --- | --- |
| $F(x)$ | $\frac{1}{6}$ | $\frac{2}{6}$ | $\frac{3}{6}$ | $\frac{4}{6}$ | $\frac{5}{6}$ | $1$ |

Entre 3 e 4 nada acontece: $F(3{,}7) = \frac{3}{6}$. O gráfico anda reto e **pula** em cada valor. A altura do pulo é $p(x)$.

## Na contínua: uma rampa

$$
F(x) = \int_{-\infty}^{x} f(t)\,dt \qquad F'(x) = f(x)
$$

A densidade é a [derivada](/conceitos/o-que-e-a-derivada) da acumulada: onde $F$ sobe depressa, há muita chance junta.

**Com $f(x) = \frac{x}{2}$ de 0 a 2:**

```conta
Da densidade à acumulada, e de volta
F(x) = \int_0^x \frac{t}{2}\,dt | junte a área desde o começo, em 0, até $x$
= \left[\frac{t^2}{4}\right]_0^x = \frac{x^2}{4} - 0 | a integral de $\frac{t}{2}$ é $\frac{t^2}{4}$
F(0) = 0 \qquad F(2) = \frac{4}{4} = 1 | começa vazia e termina cheia
F'(x) = \frac{2x}{4} = \frac{x}{2} | derive: volta a densidade
```

## Para que serve

### 1. Chance entre dois valores

$P(a < X \le b) = F(b) - F(a)$

### 2. Chance de passar

$P(X > a) = 1 - F(a)$

### 3. Ao contrário: que valor deixa 90% abaixo?

resolva $F(x) = 0{,}9$

Por que a primeira conta é uma subtração: a acumulada até $b$ contém a acumulada até $a$.

```conta
Chance entre dois valores
P(X \le b) = P(X \le a) + P(a < X \le b) | até $b$: o pedaço até $a$, mais o pedaço do meio
F(b) = F(a) + P(a < X \le b) | escreva com a acumulada
P(a < X \le b) = F(b) - F(a) | passe $F(a)$ para o outro lado
F(1,5) - F(1) = \frac{2,25}{4} - \frac{1}{4} = 0,3125 | no exemplo, entre 1 h e 1,5 h: 31,25%
```

```conta
O percentil 90 do exemplo
\frac{x^2}{4} = 0,9 | que $x$ deixa 90% abaixo?
x^2 = 3,6 | multiplique por 4
x = \sqrt{3,6} \approx 1,90 | tire a raiz; o valor negativo não está entre 0 e 2
```

Noventa por cento das tarefas terminam em até 1,90 hora: é o **percentil 90**.

A **mediana** é onde $F(x) = 0{,}5$: $\frac{x^2}{4} = 0{,}5$, então $x^2 = 2$ e $x = \sqrt{2} \approx 1{,}41$.

## Propriedades

- $F(-\infty) = 0$ e $F(+\infty) = 1$.
- Se $a < b$, então $F(a) \le F(b)$.
- Vale para discretas e contínuas: é a linguagem comum das duas.

> [!atencao] O sinal de igual na discreta
>
> $P(2 \le X \le 5)$ no dado é $F(5) - F(\mathbf{1})$, e não $F(5) - F(2)$. Quem tira $F(2)$ joga fora o próprio 2.

```conta
De 2 a 5 no dado, com o 2 dentro
F(5) - F(1) = \frac{5}{6} - \frac{1}{6} = \frac{4}{6} | tire tudo o que fica **abaixo** de 2
\{2, 3, 4, 5\} | a lista confirma: 4 lados
F(5) - F(2) = \frac{5}{6} - \frac{2}{6} = \erro{\frac{3}{6}} | esta conta perdeu o 2
```

> [!sim] Onde você já viu
>
> “90% dos pedidos respondem em até 300 ms” é uma frase sobre $F$: $F(300) = 0{,}9$. Toda [tabela da normal](/conceitos/tabela-da-normal) também é uma lista de valores de $F$.

## Treine

**1.** $F(3) = 0{,}4$ e $F(8) = 0{,}75$. Quanto é $P(3 < X \le 8)$?

> [!resposta] Ver a resposta
>
> Acumulada de cima menos a de baixo:
>
> $$
> F(8) - F(3) = 0{,}75 - 0{,}4 = 0{,}35
> $$

**2.** $F(x) = x^2$ entre 0 e 1. Qual é a mediana?

> [!resposta] Ver a resposta
>
> A mediana deixa metade abaixo: $F(x) = 0{,}5$.
>
> $$
> x^2 = 0{,}5 \quad\Rightarrow\quad x = \sqrt{0{,}5} \approx 0{,}707
> $$

**3.** Pode existir $F(2) = 0{,}6$ e $F(5) = 0{,}5$?

> [!resposta] Ver a resposta
>
> Não: a acumulada nunca desce.
