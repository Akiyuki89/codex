> [!analogia] O retrato falado
>
> Um polinômio de Taylor é um retrato falado da função. Com a altura e a inclinação, você tem um rabisco. Com a curvatura, já lembra a pessoa. A cada derivada a mais, fica mais parecido, principalmente **perto do ponto** em que o desenhista estava.

```figura
titulo: O retrato melhora a cada termo
plano: -4.2 4.2 -2.4 2.4
altura: 240
controle: g 1 9 3 2
leitura: grau {g}
curva neutro: sen(x)
curva verde: soma((-1)^k*x^(2*k+1)/gama(2*k+2),0,(g-1)/2)
```

## Aquecimento

**1.** Escreva os quatro primeiros termos de $e^x$ como série.

> [!resposta] Ver a resolução
>
> $1 + x + \frac{x^2}{2} + \frac{x^3}{6} + \cdots$

**2.** Escreva $\dfrac{1}{1 - 3x}$ como série. Onde vale?

> [!resposta] Ver a resolução
>
> Troque $x$ por $3x$ na geométrica: $1 + 3x + 9x^2 + 27x^3 + \cdots$
>
> Vale se $\lvert 3x \rvert < 1$, ou $\lvert x \rvert < \frac{1}{3}$.

**3.** $f(0) = 2$, $f'(0) = 5$ e $f''(0) = -4$. Escreva o polinômio de Taylor de grau 2.

> [!resposta] Ver a resolução
>
> $2 + 5x + \frac{-4}{2}x^2 = 2 + 5x - 2x^2$

**4.** Qual é o raio de convergência de $\displaystyle\sum \frac{x^n}{7^n}$?

> [!resposta] Ver a resolução
>
> Geométrica de razão $\frac{x}{7}$. Converge se $\lvert x \rvert < 7$: raio **7**.

**5.** Estime $\operatorname{sen}(0,1)$ com dois termos.

> [!resposta] Ver a resolução
>
> $x - \frac{x^3}{6} = 0,1 - 0,000167 = 0,099833$
>
> Igual ao valor real nas 6 casas.

## Para firmar

**6.** Escreva $e^{-x^2}$ como série, com quatro termos.

> [!resposta] Ver a resolução
>
> Troque $x$ por $-x^2$ na série de $e^x$.
>
> $1 - x^2 + \frac{x^4}{2} - \frac{x^6}{6} + \cdots$

**7.** Ache o raio de convergência de $\displaystyle\sum \frac{x^n}{n!}$.

> [!resposta] Ver a resolução
>
> Razão: $\frac{\lvert x \rvert}{n + 1} \to 0$, para qualquer $x$.
>
> Converge **sempre**: raio infinito.

**8.** Ache Taylor de grau 2 de $\sqrt{x}$ em torno de 4.

> [!resposta] Ver a resolução
>
> $f = 2$, $f' = \frac{1}{2\sqrt{4}} = \frac{1}{4}$, $f'' = -\frac{1}{4 \cdot 8} = -\frac{1}{32}$.
>
> $$
> 2 + \frac{x - 4}{4} - \frac{(x - 4)^2}{64}
> $$

**9.** $\displaystyle\lim_{x \to 0} \frac{e^x - 1 - x}{x^2}$, com série.

> [!resposta] Ver a resolução
>
> $e^x - 1 - x = \frac{x^2}{2} + \frac{x^3}{6} + \cdots$
>
> Dividindo por $x^2$: $\frac{1}{2} + \frac{x}{6} + \cdots \to \frac{1}{2}$

**10.** Derive a série de $\dfrac{1}{1 - x}$ para achar a de $\dfrac{1}{(1 - x)^2}$.

> [!resposta] Ver a resolução
>
> Termo a termo: $1 + 2x + 3x^2 + 4x^3 + \cdots$
>
> Confira em $x = 0,5$: $\frac{1}{0,25} = 4$, e a soma vai mesmo para 4.

## Desafio

**11.** Ache o intervalo de convergência de $\displaystyle\sum_{n=1}^{\infty} \frac{(x - 3)^n}{n\,2^n}$.

> [!resposta] Ver a resolução
>
> Razão: $\frac{\lvert x - 3 \rvert}{2} < 1$, então $1 < x < 5$.
>
> Em $x = 5$: $\sum \frac{1}{n}$, diverge. Em $x = 1$: $\sum \frac{(-1)^n}{n}$, converge.
>
> Intervalo: $[1, 5[$.

**12.** Calcule $\displaystyle\int_0^1 e^{-x^2}\, dx$ com 4 termos da série.

> [!resposta] Ver a resolução
>
> Integre $1 - x^2 + \frac{x^4}{2} - \frac{x^6}{6}$:
>
> $1 - \frac{1}{3} + \frac{1}{10} - \frac{1}{42} \approx 0,743$
>
> O valor real é $0,747$. Essa integral não tem antiderivada simples: a série resolve.

**13.** Quanto vale $1 - \dfrac{1}{3} + \dfrac{1}{5} - \dfrac{1}{7} + \cdots$?

> [!resposta] Ver a resolução
>
> $\arctg x = x - \frac{x^3}{3} + \frac{x^5}{5} - \cdots$. Em $x = 1$: $\arctg 1 = \frac{\pi}{4}$.

**14.** Qual é a 6ª derivada de $f(x) = \cos(x^2)$ em zero? E a 4ª?

> [!resposta] Ver a resolução
>
> $\cos(x^2) = 1 - \frac{x^4}{2} + \frac{x^8}{24} - \cdots$
>
> O coeficiente de $x^n$ é $\frac{f^{(n)}(0)}{n!}$.
>
> Não há $x^6$: a 6ª é **0**. De $x^4$: $4! \cdot \left(-\frac{1}{2}\right) = -12$.

**15.** Com quantos termos de $e = 1 + 1 + \frac{1}{2!} + \cdots$ o erro fica abaixo de $0,0001$?

> [!resposta] Ver a resolução
>
> O que sobra depois de $\frac{1}{n!}$ é menor que $\frac{3}{(n + 1)!}$.
>
> $\frac{3}{8!} = \frac{3}{40320} \approx 0,00007$. Basta ir até $\frac{1}{7!}$: **8 termos**.

## Errou algum? Volte aqui

- **4, 7 e 11:** [Séries de potências e raio de convergência](/conceitos/series-de-potencias)
- **2 e 10:** [Derivar e integrar séries](/conceitos/derivar-e-integrar-series)
- **3 e 8:** [Polinômio de Taylor](/conceitos/polinomio-de-taylor)
- **1, 6 e 14:** [Séries de Taylor e Maclaurin](/conceitos/series-de-taylor-e-maclaurin)
- **5 e 15:** [Erro da aproximação de Taylor](/conceitos/erro-da-aproximacao-de-taylor)
- **9, 12 e 13:** [Para que servem as séries](/conceitos/usos-das-series)
