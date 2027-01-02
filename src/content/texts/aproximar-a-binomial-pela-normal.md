> [!definicao]
>
> Se $X$ é [binomial](/conceitos/distribuicao-binomial) com $np \ge 10$ e $n(1-p) \ge 10$, então $X$ é quase normal com

$$
\mu = np \qquad \sigma = \sqrt{np(1-p)}
$$

> [!analogia] A escada e a rampa
>
> De perto, uma escada tem degraus. De muito longe, parece uma rampa lisa. A binomial é a escada: valores inteiros, um degrau para cada. Com 100 degraus, ninguém percebe a diferença, e andar na rampa é bem mais fácil do que contar degrau por degrau.

```figura
titulo: As barras vestem a curva
plano: -0.9 30.9 -0.02 0.36
altura: 270
eixos: x
marcas: 5 0
controle: n 5 30 20 1
controle: p 0.1 0.9 0.5 0.1
leitura: np = {n*p} e n(1 − p) = {n*(1-p)}
retangulos verde: fat(n)/(fat(x)*fat(n-x))*p^x*(1-p)^(n-x) -0.5 n+0.5 n+1 0.5
curva lilas: 0.3989/raiz(n*p*(1-p))*exp(-(x-n*p)^2/(2*n*p*(1-p)))
```

## Passo a passo

**Cem lançamentos de moeda. Chance de 60 caras ou mais?**

### 1. Confira a condição

$np = 50$ e $n(1-p) = 50$ ✓

### 2. Média e desvio

$50$ e $\sqrt{25} = 5$

### 3. Meio ponto

“60 ou mais” começa em $59{,}5$

### 4. Escore z

$\frac{59{,}5 - 50}{5} = 1{,}9$

### 5. Tabela

$1 - \Phi(1{,}9) \approx 2{,}87\%$

O valor exato, somando 41 barras, é **2,84%**.

```conta
De onde vem cada número
\mu = np = 100 \cdot 0,5 = 50 | a média da binomial
\sigma = \sqrt{np(1-p)} = \sqrt{100 \cdot 0,5 \cdot 0,5} = 5 | o desvio dela
z = \frac{59,5 - 50}{5} = \frac{9,5}{5} = 1,9 | tire a média e divida pelo desvio
\Phi(1,9) \approx 0,9713 | a área à esquerda
1 - 0,9713 = 0,0287 | a área à direita: 2,87%
```

## Por que o meio ponto

A barra do 60 é um retângulo de largura 1, de $59{,}5$ a $60{,}5$. Se a curva começar em 60, perde **meia barra**. Sem o ajuste, $z = 2$ e a chance sai 2,28%: erro bem maior. É a **correção de continuidade**.

| Pedido | Use na normal |
| --- | --- |
| $X \ge 60$ | a partir de 59,5 |
| $X > 60$ | a partir de 60,5 |
| $X \le 60$ | até 60,5 |
| $X = 60$ | de 59,5 a 60,5 |

```conta
Exatamente 50 caras em 100
z_1 = \frac{49,5 - 50}{5} = -0,1 \qquad z_2 = \frac{50,5 - 50}{5} = 0,1 | a barra do 50 vai de 49,5 a 50,5
\Phi(0,1) - \Phi(-0,1) = 0,5398 - 0,4602 | área do maior menos área do menor
= 0,0796 | quase 8%
\frac{\binom{100}{50}}{2^{100}} \approx 0,0796 | o valor exato
```

> [!atencao] Quando não usar
>
> $n = 200$ e $p = 0{,}01$: $np = 2$. A binomial fica espremida no zero, torta, e a normal daria chance até para números negativos. Para $p$ pequeno, a [Poisson](/conceitos/distribuicao-de-poisson) é a aproximação certa.

> [!sim] Por que dá certo
>
> A binomial é a **soma** de $n$ zeros e uns. Soma de muitas parcelas independentes vira normal, pelo [teorema central do limite](/conceitos/teorema-central-do-limite). Este caso foi descoberto antes do geral, por De Moivre, em 1733.

## Treine

**1.** 400 lançamentos: média e desvio das caras?

> [!resposta] Ver a resposta
>
> Média: $400 \cdot 0{,}5 = 200$.
>
> $$
> \sigma = \sqrt{400 \cdot 0{,}5 \cdot 0{,}5} = \sqrt{100} = 10
> $$

**2.** Uma prova de 100 questões de 5 alternativas, no chute. Chance de 28 acertos ou mais?

> [!resposta] Ver a resposta
>
> $p = \frac{1}{5} = 0{,}2$. Média: $100 \cdot 0{,}2 = 20$. Desvio: $\sqrt{100 \cdot 0{,}2 \cdot 0{,}8} = 4$.
>
> “28 ou mais” começa em $27{,}5$:
>
> $$
> z = \frac{27{,}5 - 20}{4} \approx 1{,}88
> $$
>
> $1 - \Phi(1{,}88) \approx 1 - 0{,}970$ = **cerca de 3%**.

**3.** Com $n = 50$ e $p = 0{,}1$, pode usar a normal?

> [!resposta] Ver a resposta
>
> Confira a condição: $np = 50 \cdot 0{,}1 = 5$, menor que 10.
>
> **Melhor não**: a binomial ainda está torta, encostada no zero.
