> [!analogia] O atirador e o alvo
>
> Quatro atiradores. Um acerta em volta do centro, bem juntinho: ótimo. Outro em volta do centro, mas espalhado: **variância**. O terceiro, juntinho, só que no canto: **viés**. O quarto, espalhado e no canto: coitado. Um estimador é um atirador, e o centro do alvo é a verdade.

## Fácil

**1.** $s = 20$ e $n = 100$. Qual o erro padrão da média?

> [!resposta] Ver a resolução
>
> $\frac{20}{10} = 2$

**2.** Sortear 3 salas de uma escola e ouvir todos os alunos delas. Que tipo de amostragem é?

> [!resposta] Ver a resolução
>
> Por **conglomerados**.

**3.** Escolher um a cada 10 nomes da lista, começando ao acaso?

> [!resposta] Ver a resolução
>
> **Sistemática**.

**4.** Um estimador acerta em média, sem puxar para nenhum lado. Como se chama isso?

> [!resposta] Ver a resolução
>
> **Não viesado**.

**5.** Em 80 peças, 4 com defeito. Estime a taxa.

> [!resposta] Ver a resolução
>
> $\frac{4}{80} = 5\%$

## Médio

**6.** Com $n = 64$, o erro padrão é 3. Que $n$ dá erro 1?

> [!resposta] Ver a resolução
>
> Três vezes menor pede **nove** vezes mais: $576$.

**7.** Uma cidade tem 60% da população na zona A e 40% na B. Em uma amostra estratificada de 500, quantos de cada?

> [!resposta] Ver a resolução
>
> **300** e **200**.

**8.** Um estimador tem viés 2 e variância 5; outro, viés 0 e variância 10. Qual tem o menor erro quadrático médio?

> [!resposta] Ver a resolução
>
> $4 + 5 = 9$ contra $10$: o **primeiro**, mesmo viesado.

**9.** Os dados 3, 7, 8 vêm de uma Poisson. Estime $\lambda$.

> [!resposta] Ver a resolução
>
> A média: **6**.

**10.** Em 400 pessoas, 100 disseram sim. Erro padrão da proporção?

> [!resposta] Ver a resolução
>
> $\sqrt{\frac{0,25 \cdot 0,75}{400}} \approx 0,022$

## Difícil

**11.** Os dados 2, 4, 9 vêm de uma uniforme de 0 a $b$. Ache a estimativa pelos momentos e a de máxima verossimilhança. Qual é estranha?

> [!resposta] Ver a resolução
>
> Momentos: média 5, $b = 10$.
>
> Verossimilhança $\frac{1}{b^3}$, para $b \ge 9$: quanto menor, melhor: $b = 9$.
>
> Com 1, 2, 12, os momentos dariam $b = 10$, **menor** que um dado que existe!

**12.** Ache a máxima verossimilhança de $p$ para 7 caras em 10, derivando.

> [!resposta] Ver a resolução
>
> $\ln L = 7\ln p + 3\ln(1 - p) + c$.
>
> $\frac{7}{p} - \frac{3}{1 - p} = 0$: $7 - 7p = 3p$, $p = 0,7$.

**13.** $f(x) = \theta x^{\theta - 1}$ em $[0, 1]$. Ache a máxima verossimilhança de $\theta$.

> [!resposta] Ver a resolução
>
> $\ln L = n\ln\theta + (\theta - 1)\sum \ln x_i$.
>
> $\frac{n}{\theta} + \sum \ln x_i = 0$: $\hat{\theta} = -\frac{n}{\sum \ln x_i}$

**14.** Na mesma densidade, ache o estimador pelos momentos.

> [!resposta] Ver a resolução
>
> $E(X) = \int_0^1 \theta x^{\theta}\,dx = \frac{\theta}{\theta + 1}$.
>
> $\bar{x}(\theta + 1) = \theta$: $\hat{\theta} = \frac{\bar{x}}{1 - \bar{x}}$

**15.** Dois termômetros medem a mesma coisa, com variâncias 1 e 4. Qual a melhor mistura $w T_1 + (1 - w)T_2$?

> [!resposta] Ver a resolução
>
> $w^2 + 4(1 - w)^2$: derivada zero em $w = 0,8$.
>
> Variância $0,64 + 0,16 = 0,8$: melhor que o melhor dos dois. Pese cada um pelo **inverso** da variância.

## Muito difícil

**16.** Mostre que $E(s^2) = \sigma^2$ quando se divide por $n - 1$.

> [!resposta] Ver a resolução
>
> $\sum (X_i - \bar{X})^2 = \sum (X_i - \mu)^2 - n(\bar{X} - \mu)^2$.
>
> Média: $n\sigma^2 - n \cdot \frac{\sigma^2}{n} = (n - 1)\sigma^2$.
>
> Divida por $n - 1$. O 1 perdido foi gasto estimando $\mu$.

**17.** E o desvio $s$? Ele também acerta em média?

> [!resposta] Ver a resolução
>
> **Não**. A raiz é uma curva côncava: $E(\sqrt{s^2}) < \sqrt{E(s^2)} = \sigma$.
>
> $s$ fica um pouco baixo: com $n = 2$ e dados normais, só $0,80\sigma$; com $n = 30$, $0,99\sigma$.
>
> Não ter viés não sobrevive a uma função curva.

**18.** Para estimar a média de uma normal, use a média ou a mediana da amostra? E se 5% dos dados forem erros grosseiros?

> [!resposta] Ver a resolução
>
> Na normal, a mediana tem variância $\frac{\pi}{2} \approx 1,57$ vez maior: joga fora um terço da informação.
>
> Com 5% de dados com desvio 10 vezes maior, a variância da média sobe para $0,95 + 5 = 5,95$ vezes, e a da mediana quase não muda.
>
> Limpo: **média**. Sujo: **mediana**.

**19.** Dada uma uniforme de 0 a $b$, compare $2\bar{x}$ e $\frac{n + 1}{n}M$, com $M$ o maior dado. Os dois não têm viés. Ache as variâncias.

> [!resposta] Ver a resolução
>
> $\text{Var}(2\bar{x}) = 4 \cdot \frac{b^2}{12n} = \frac{b^2}{3n}$.
>
> $E(M^2) = \frac{n}{n + 2}b^2$, e $\text{Var}(M) = \frac{nb^2}{(n + 1)^2(n + 2)}$: a do outro é $\frac{b^2}{n(n + 2)}$.
>
> O do maior cai com $n^2$, não com $n$. Com 10 dados, já é **4 vezes** melhor.

**20.** Você quer estimar $p^2$ (dois acertos seguidos) com $n$ tentativas e $X$ acertos. $\left(\frac{X}{n}\right)^2$ tem viés? Conserte.

> [!resposta] Ver a resolução
>
> $E(X^2) = np(1 - p) + n^2p^2$, então $E\left[\left(\frac{X}{n}\right)^2\right] = p^2 + \frac{p(1 - p)}{n}$: um pouco **alto**.
>
> Conte pares: $\frac{X(X - 1)}{n(n - 1)}$.
>
> Dos pares ordenados de tentativas, quantos têm dois acertos: a média é exatamente $p^2$.

## Errou algum? Volte aqui

- **1, 6 e 10:** [Erro padrão](/conceitos/erro-padrao)
- **2, 3 e 7:** [Tipos de amostragem](/conceitos/tipos-de-amostragem)
- **4, 8, 15, 17, 18, 19 e 20:** [Estimadores: viés e variância](/conceitos/estimadores)
- **5, 9, 12 e 13:** [Máxima verossimilhança em fórmulas](/conceitos/maxima-verossimilhanca-em-formulas)
- **11 e 14:** [Método dos momentos](/conceitos/metodo-dos-momentos)
- **16:** [Por que dividir por n − 1](/conceitos/por-que-dividir-por-n-menos-1)
