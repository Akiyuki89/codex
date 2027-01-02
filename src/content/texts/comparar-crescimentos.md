> [!definicao]
>
> Para comparar $f$ e $g$, olhe $L = \displaystyle\lim_{n \to \infty} \frac{f(n)}{g(n)}$. Se $L = 0$, $f$ cresce **menos**. Se $L$ é um número positivo, crescem **igual** ($\Theta$). Se $L = \infty$, $f$ cresce **mais**.

> [!analogia] Corrida de longuíssima distância
>
> Uma lebre sai disparada, uma tartaruga acelera devagarinho, mas **nunca para** de acelerar. Nos primeiros quilômetros, a lebre ri. A pergunta aqui não é quem está na frente hoje: é quem está na frente **de certa hora em diante, para sempre**.

```figura
titulo: A ordem de chegada
plano: 0 10 0 40
altura: 290
eixos: xy
curva neutro: ln(x)/ln(2) 1 10
curva verde: x 0 10
curva ambar: x^2 0 6.2
curva erro: 2^x 0 5.25
texto neutro: 8.6 6.6 | log n
texto verde: 8.6 12.4 | n
texto ambar: 7.2 35 | n²
texto erro: 4.1 35 | 2ⁿ
```

## A fila, do lento ao rápido

$$
1 \prec \log n \prec \sqrt{n} \prec n \prec n\log n \prec n^2 \prec n^3 \prec 2^n \prec 3^n \prec n! \prec n^n
$$

O sinal $\prec$ quer dizer “cresce menos que”.

| $n$ | $n \log_2 n$ | $n^2$ | $2^n$ |
| --- | --- | --- | --- |
| 10 | 33 | 100 | 1.024 |
| 20 | 86 | 400 | 1 milhão |
| 50 | 282 | 2.500 | $10^{15}$ |

## Três leis

1. **Qualquer** potência de $\log n$ perde de **qualquer** potência de $n$. Até $(\log n)^{100}$ perde de $n^{0{,}01}$.
2. **Qualquer** potência de $n$ perde de **qualquer** exponencial de base maior que 1. Até $n^{1000}$ perde de $1{,}01^n$.
3. Exponencial perde do fatorial.

Por que elas valem? Veja a razão encolher em um caso de cada.

```conta
Lei 1: $\log_2 n$ contra $\sqrt n$
n = 2^k | escolha $n$ potência de 2, para a conta sair limpa
\frac{\log_2 n}{\sqrt n} = \frac{k}{2^{k/2}} | o log de $2^k$ é $k$; a raiz divide o expoente por 2
k = 10: \; \frac{10}{32} \approx 0{,}31 | com $n = 1.024$
k = 20: \; \frac{20}{1.024} \approx 0{,}02 | com $n$ perto de 1 milhão
k = 40: \; \frac{40}{1.048.576} \approx 0{,}00004 | em cima só soma, embaixo **multiplica**
```

```conta
Lei 2: $n^2$ contra $2^n$
x_n = \frac{n^2}{2^n} | a razão entre os dois
\frac{x_{n+1}}{x_n} = \frac{(n+1)^2}{n^2} \cdot \frac12 | quanto ela muda quando $n$ anda 1
n = 10: \; \frac{121}{100} \cdot \frac12 = 0{,}605 | de 10 para 11, ela cai para 60%
\frac{(n+1)^2}{n^2} \to 1 | para $n$ grande, os quadrados vizinhos quase empatam
\frac{x_{n+1}}{x_n} \to \frac12 | cada passo corta **pela metade**: $x_n \to 0$
```

```conta
Lei 3: $2^n$ contra $n!$
\frac{2^n}{n!} = \frac21 \cdot \frac22 \cdot \frac23 \cdot \frac24 \cdots \frac2n | um fator de cima para um de baixo
\frac21 \cdot \frac22 \cdot \frac23 = \frac43 | os três primeiros
\frac24, \frac25, \frac26, \dots \le \frac12 | do quarto em diante, todos cortam ao meio ou mais
\frac{2^n}{n!} \le \frac43 \cdot \left(\frac12\right)^{n-3} | são $n - 3$ desses
\frac{2^{10}}{10!} = \frac{1.024}{3.628.800} \approx 0{,}0003 | já em $n = 10$, quase nada
```

## Fazer a conta

**$n \log n$ contra $n^{1{,}5}$.**

```conta
Divida um pelo outro
n^{1{,}5} = n \cdot \sqrt n | $1{,}5 = 1 + 0{,}5$
\frac{n \log n}{n\sqrt n} = \frac{\log n}{\sqrt n} | corte o $n$
\frac{\log n}{\sqrt n} \to 0 | a lei 1
```

Pela lei 1, o primeiro cresce menos.

**$3^n$ contra $2^n$.** A razão é $\frac{3^n}{2^n} = \left(\frac32\right)^n = 1{,}5^n \to \infty$. Em $n = 20$ ela já vale $1{,}5^{20} \approx 3.325$. Em exponenciais, a **base** importa muito.

**$\log_2 n$ contra $\log_{10} n$.** A razão é sempre $\log_2 10 \approx 3{,}32$. São da mesma ordem.

## Quando a conta trava

Tire o **logaritmo** dos dois. $n^{\log n}$ contra $2^n$: os logaritmos (base 2) são $(\log n)^2$ e $n$. O segundo ganha disparado, então $2^n$ ganha.

```conta
A conta do logaritmo
\log_2\!\left(n^{\log_2 n}\right) = \log_2 n \cdot \log_2 n | o expoente desce multiplicando
\log_2\!\left(2^n\right) = n | o log desfaz a potência
n = 1.024: \quad 10 \cdot 10 = 100 | do primeiro
n = 1.024: \quad 1.024 | do segundo
2^{100} \; \text{ contra } \; 2^{1.024} | desfazendo o log: **$2^n$ ganha**
```

> [!atencao] Logaritmo muda a régua
>
> Se os logaritmos têm razão 2, as funções **não** são da mesma ordem: $n^2$ e $n$ têm $\log$ na razão 2. Use o log para achar quem ganha por muito, não para empates.

> [!sim] Empate esconde a constante
>
> $\Theta$ igual não quer dizer velocidade igual. $100n$ e $n$ empatam aqui, e na vida real um é cem vezes maior.

> [!nao] E o fatorial?
>
> $n!$ se parece com $\sqrt{2\pi n}\left(\frac{n}{e}\right)^n$, a fórmula de Stirling. Por isso $\log(n!)$ cresce como $n \log n$.

## Treine

**1.** Quem cresce mais: $n^{10}$ ou $1{,}5^n$?

> [!resposta] Ver a resposta
>
> Lei 2: potência perde de exponencial com base maior que 1.
>
> **$1{,}5^n$**, mesmo que demore: em $n = 100$ o primeiro ainda está na frente ($10^{20}$ contra $4 \times 10^{17}$), e em $n = 200$ já não está ($10^{23}$ contra $1{,}7 \times 10^{35}$).

**2.** Ponha em ordem: $n^2$, $n \log n$, $2^n$, $\sqrt n$.

> [!resposta] Ver a resposta
>
> $\sqrt n = n^{0{,}5}$ perde de $n$, que perde de $n \log n$.
>
> $\frac{n\log n}{n^2} = \frac{\log n}{n} \to 0$, e $n^2$ perde da exponencial.
>
> **$\sqrt n \prec n\log n \prec n^2 \prec 2^n$**

**3.** $\log(n^3)$ e $\log n$ são da mesma ordem?

> [!resposta] Ver a resposta
>
> O expoente desce: $\log(n^3) = 3\log n$.
>
> A razão é sempre 3, um número positivo: **sim**.
