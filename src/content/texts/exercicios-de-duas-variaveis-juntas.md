> [!analogia] Os dois dançarinos
>
> Olhe só um dançarino e você sabe os passos dele. Olhe só o outro, idem. Mas a **dança** está nos dois juntos: um avança quando o outro recua? A distribuição conjunta é o vídeo do casal. As marginais são os vídeos separados, e deles não dá para recuperar a dança.

## Fácil

**1.** Em uma tabela conjunta, $P(X = 1, Y = 0) = 0,2$ e $P(X = 1, Y = 1) = 0,3$ (só esses com $X = 1$). Quanto é $P(X = 1)$?

> [!resposta] Ver a resolução
>
> Some a linha: $0,5$.

**2.** $X$ e $Y$ são independentes, com $P(X = 1) = 0,5$ e $P(Y = 1) = 0,6$. Quanto é $P(X = 1, Y = 1)$?

> [!resposta] Ver a resolução
>
> $0,5 \cdot 0,6 = 0,3$

**3.** $E(X) = 2$ e $E(Y) = 5$. Quanto é $E(X + Y)$? Precisa de independência?

> [!resposta] Ver a resolução
>
> **7**, e não precisa.

**4.** Quando $X$ sobe, $Y$ costuma descer. Qual o sinal da covariância?

> [!resposta] Ver a resolução
>
> **Negativo**.

**5.** Quanto é $\text{Cov}(X, X)$?

> [!resposta] Ver a resolução
>
> A própria variância de $X$.

## Médio

**6.** $P(0, 0) = 0,4$, $P(0, 1) = 0,1$, $P(1, 0) = 0,2$, $P(1, 1) = 0,3$. Ache a covariância.

> [!resposta] Ver a resolução
>
> $E(X) = 0,5$, $E(Y) = 0,4$, $E(XY) = 0,3$.
>
> $0,3 - 0,2 = 0,1$: andam juntas.

**7.** Nessa tabela, ache $P(Y = 1 \mid X = 1)$ e $P(Y = 1 \mid X = 0)$. São independentes?

> [!resposta] Ver a resolução
>
> $\frac{0,3}{0,5} = 0,6$ e $\frac{0,1}{0,5} = 0,2$.
>
> Saber $X$ muda $Y$: **não**.

**8.** $\text{Var}(X) = 9$, $\text{Var}(Y) = 4$, $\text{Cov}(X, Y) = -3$. Ache $\text{Var}(X + Y)$ e $\text{Var}(X - Y)$.

> [!resposta] Ver a resolução
>
> $9 + 4 - 6 = 7$ e $9 + 4 + 6 = 19$

**9.** $X$ é uniforme em $[0, 1]$. Qual a distribuição de $Y = 3X - 1$?

> [!resposta] Ver a resolução
>
> Estica e empurra: uniforme em $[-1, 2]$.

**10.** Um cliente é comum (80%, gasta 50 em média) ou assinante (20%, gasta 120). Qual o gasto médio?

> [!resposta] Ver a resolução
>
> $0,8 \cdot 50 + 0,2 \cdot 120 = 64$

## Difícil

**11.** $X$ vale $-1$, $0$ ou $1$, com a mesma chance, e $Y = X^2$. Ache a covariância. São independentes?

> [!resposta] Ver a resolução
>
> $E(XY) = E(X^3) = 0$ e $E(X) = 0$: covariância **zero**.
>
> Mas $Y$ é decidido por $X$: **não** são independentes. A covariância só enxerga reta.

**12.** $f(x, y) = x + y$ no quadrado $[0, 1]^2$. Ache a marginal de $X$ e $E(X)$.

> [!resposta] Ver a resolução
>
> $f_X(x) = \int_0^1 (x + y)\,dy = x + \frac{1}{2}$.
>
> $E(X) = \int_0^1 \left(x^2 + \frac{x}{2}\right)dx = \frac{1}{3} + \frac{1}{4} = \frac{7}{12}$

**13.** $X$ e $Y$ são uniformes em $[0, 1]$, independentes. Ache a densidade de $S = X + Y$.

> [!resposta] Ver a resolução
>
> $P(S \le s)$ é a área abaixo da reta $x + y = s$.
>
> Até 1: $\frac{s^2}{2}$, densidade $s$. De 1 a 2: $1 - \frac{(2 - s)^2}{2}$, densidade $2 - s$.
>
> Um triângulo: somar puxa para o meio.

**14.** $X$ é uniforme em $[0, 1]$. Ache a densidade de $Y = X^2$.

> [!resposta] Ver a resolução
>
> $P(Y \le y) = P(X \le \sqrt{y}) = \sqrt{y}$.
>
> Derive: $\frac{1}{2\sqrt{y}}$. Elevar ao quadrado amontoa perto do zero.

**15.** Você lança um dado e depois tantas moedas quanto saiu. Quantas caras, em média? E a variância?

> [!resposta] Ver a resolução
>
> $E(C \mid D) = \frac{D}{2}$: média $\frac{3,5}{2} = 1,75$.
>
> $\text{Var}(C) = E\left(\frac{D}{4}\right) + \text{Var}\left(\frac{D}{2}\right) = \frac{3,5}{4} + \frac{35}{48} = \frac{77}{48} \approx 1,6$: a dúvida das moedas mais a dúvida do dado.

## Muito difícil

**16.** Você está em uma mina com três túneis. O 1 leva à saída em 2 horas; o 2 volta à sala em 3 horas; o 3 volta em 5. No escuro, escolhe sempre ao acaso. Quanto demora, em média, a sair?

> [!resposta] Ver a resolução
>
> Seja $m$ a média. $m = \frac{1}{3} \cdot 2 + \frac{1}{3}(3 + m) + \frac{1}{3}(5 + m)$.
>
> $3m = 10 + 2m$: $m = \mathbf{10}$ horas.
>
> Condicionar na **primeira escolha** transforma uma história sem fim em uma equação.

**17.** Dois investimentos têm desvios 10% e 20%, com correlação zero. Que mistura tem o **menor** risco? Compare com o mais seguro sozinho.

> [!resposta] Ver a resolução
>
> $V(w) = 100w^2 + 400(1 - w)^2$. Derivada zero: $200w = 800(1 - w)$, $w = 0,8$.
>
> $V = 64 + 16 = 80$: desvio $\approx 8,9\%$.
>
> **Menos** que os 10% do mais seguro! Pôr um pouco do arriscado diminuiu o risco. É a ideia da diversificação.

**18.** $X$ e $Y$ são exponenciais independentes, com taxas 1 e 2. Ache $P(X < Y)$ e a distribuição do menor.

> [!resposta] Ver a resolução
>
> $P(X < Y) = \int_0^{\infty} e^{-x} \cdot e^{-2x}\,dx = \frac{1}{3}$: a taxa dela sobre a soma.
>
> $P(\min > t) = e^{-t} \cdot e^{-2t} = e^{-3t}$: exponencial de taxa **3**.
>
> Dois ônibus de linhas que servem: as taxas se somam.

**19.** Mostre que a correlação entre $X$ e $Y$ está sempre entre $-1$ e $1$.

> [!resposta] Ver a resolução
>
> Com $X$ e $Y$ padronizadas (média 0, variância 1): $\text{Var}(X + Y) = 2 + 2\rho \ge 0$, então $\rho \ge -1$.
>
> $\text{Var}(X - Y) = 2 - 2\rho \ge 0$, então $\rho \le 1$.
>
> Uma variância nunca é negativa: foi só isso. E $\rho = 1$ só se $X - Y$ não varia: uma reta perfeita.

**20.** $X$ e $Y$ são normais padrão independentes. Mostre que $R^2 = X^2 + Y^2$ dividido por 2 é exponencial, e use para **fabricar** normais a partir de sorteios uniformes.

> [!resposta] Ver a resolução
>
> $P\left(\frac{R^2}{2} > t\right) = \iint_{r^2 > 2t} \frac{1}{2\pi}e^{-r^2/2}\,dA$. Em polares: $\int_{\sqrt{2t}}^{\infty} re^{-r^2/2}\,dr = e^{-t}$.
>
> E o ângulo é uniforme, porque a figura é redonda.
>
> Sorteie $U, V$ uniformes: $R = \sqrt{-2\ln U}$, $\theta = 2\pi V$, e $X = R\cos\theta$, $Y = R\operatorname{sen}\theta$. É o método de Box e Muller.

## Errou algum? Volte aqui

- **1, 6 e 12:** [Distribuição conjunta e marginal](/conceitos/distribuicao-conjunta)
- **2, 7 e 11:** [Variáveis independentes](/conceitos/variaveis-independentes)
- **4, 5, 8 e 19:** [Covariância](/conceitos/covariancia)
- **3, 13, 17 e 18:** [Soma de variáveis aleatórias](/conceitos/soma-de-variaveis-aleatorias)
- **9, 14 e 20:** [Transformar uma variável aleatória](/conceitos/transformar-uma-variavel-aleatoria)
- **10, 15 e 16:** [Esperança condicional](/conceitos/esperanca-condicional)
