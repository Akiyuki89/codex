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

## Fazer a conta

**$n \log n$ contra $n^{1{,}5}$.**

$$
\frac{n \log n}{n^{1{,}5}} = \frac{\log n}{\sqrt n} \to 0
$$

Pela lei 1, o primeiro cresce menos.

**$3^n$ contra $2^n$.** A razão é $1{,}5^n \to \infty$. Em exponenciais, a **base** importa muito.

**$\log_2 n$ contra $\log_{10} n$.** A razão é sempre $\log_2 10 \approx 3{,}32$. São da mesma ordem.

## Quando a conta trava

Tire o **logaritmo** dos dois. $n^{\log n}$ contra $2^n$: os logaritmos (base 2) são $(\log n)^2$ e $n$. O segundo ganha disparado, então $2^n$ ganha.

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
> $1{,}5^n$

**2.** Ponha em ordem: $n^2$, $n \log n$, $2^n$, $\sqrt n$.

> [!resposta] Ver a resposta
>
> $\sqrt n \prec n\log n \prec n^2 \prec 2^n$

**3.** $\log(n^3)$ e $\log n$ são da mesma ordem?

> [!resposta] Ver a resposta
>
> **Sim**: $\log(n^3) = 3\log n$.
