> [!analogia] Os dois dançarinos
>
> Olhe só um dançarino e você sabe os passos dele. Olhe só o outro, idem. Mas a **dança** está nos dois juntos: um avança quando o outro recua? A distribuição conjunta é o vídeo do casal. As marginais são os vídeos separados, e deles não dá para recuperar a dança.

## Um exercício feito do começo ao fim

Um caso que não está na lista: **a tabela conjunta é $P(0, 0) = 0,1$, $\ P(0, 2) = 0,3$, $\ P(1, 0) = 0,4$ e $P(1, 2) = 0,2$. Ache a covariância entre $X$ e $Y$.**

```conta
Das casas da tabela até a covariância
P(X = 1) = 0,4 + 0,2 = 0,6 | some a linha de $X = 1$; então $E(X) = 0,6$
P(Y = 2) = 0,3 + 0,2 = 0,5 | some a coluna de $Y = 2$
E(Y) = 2 \cdot 0,5 = 1 | valor vezes chance; o zero não soma nada
E(XY) = 1 \cdot 2 \cdot 0,2 = 0,4 | nas outras três casas algum dos dois é zero
\text{Cov} = 0,4 - 0,6 \cdot 1 = -0,2 | média do produto menos produto das médias
E(Y \mid X = 1) = \tfrac{2 \cdot 0,2}{0,6} \approx 0,67 | prova real: com $X = 1$, $Y$ cai de 1 para 0,67, e o sinal é mesmo negativo
```

## Fácil

**1.** Em uma tabela conjunta, $P(X = 1, Y = 0) = 0,2$ e $P(X = 1, Y = 1) = 0,3$ (só esses com $X = 1$). Quanto é $P(X = 1)$?

> [!resposta] Ver a resolução
>
> $X = 1$ acontece de dois jeitos, conforme o valor de $Y$. Eles não se misturam: some a linha.
>
> $$
> P(X = 1) = 0,2 + 0,3 = 0,5
> $$
>
> É a marginal: ela esquece o $Y$.

**2.** $X$ e $Y$ são independentes, com $P(X = 1) = 0,5$ e $P(Y = 1) = 0,6$. Quanto é $P(X = 1, Y = 1)$?

> [!resposta] Ver a resolução
>
> Com independência, a chance conjunta é o produto das separadas:
>
> $$
> 0,5 \cdot 0,6 = 0,3
> $$
>
> Sem independência, esses dois números não bastariam para saber.

**3.** $E(X) = 2$ e $E(Y) = 5$. Quanto é $E(X + Y)$? Precisa de independência?

> [!resposta] Ver a resolução
>
> A média da soma é a soma das médias:
>
> $$
> E(X + Y) = 2 + 5 = 7
> $$
>
> **Não precisa** de independência. Com $X$ e $Y$ grudadas ou soltas, a conta é a mesma. Quem precisa disso é a variância.

**4.** Quando $X$ sobe, $Y$ costuma descer. Qual o sinal da covariância?

> [!resposta] Ver a resolução
>
> A covariância é a média de $(X - \mu_X)(Y - \mu_Y)$.
>
> Quando $X$ está acima da média, $Y$ costuma estar abaixo: positivo vezes negativo dá negativo. No caso contrário, também.
>
> O sinal é **negativo**.

**5.** Quanto é $\text{Cov}(X, X)$?

> [!resposta] Ver a resolução
>
> Ponha $Y = X$ na definição:
>
> $$
> E[(X - \mu)(X - \mu)] = E[(X - \mu)^2] = \text{Var}(X)
> $$
>
> A covariância de uma variável com ela mesma é a própria **variância**.

## Médio

**6.** $P(0, 0) = 0,4$, $P(0, 1) = 0,1$, $P(1, 0) = 0,2$, $P(1, 1) = 0,3$. Ache a covariância.

> [!resposta] Ver a resolução
>
> **$E(X)$:** some a linha $X = 1$: $0,2 + 0,3 = 0,5$. **$E(Y)$:** some a coluna $Y = 1$: $0,1 + 0,3 = 0,4$.
>
> **$E(XY)$:** o produto só não é zero em $(1, 1)$: $1 \cdot 1 \cdot 0,3 = 0,3$.
>
> $$
> \text{Cov} = 0,3 - 0,5 \cdot 0,4 = 0,1
> $$
>
> Positiva: andam juntas.

**7.** Nessa tabela, ache $P(Y = 1 \mid X = 1)$ e $P(Y = 1 \mid X = 0)$. São independentes?

> [!resposta] Ver a resolução
>
> Condicionar é ficar com uma linha e dividir pelo total dela.
>
> $$
> P(Y = 1 \mid X = 1) = \frac{0,3}{0,5} = 0,6
> $$
>
> $$
> P(Y = 1 \mid X = 0) = \frac{0,1}{0,5} = 0,2
> $$
>
> Se fossem independentes, os dois números seriam iguais. Saber $X$ muda $Y$: **não** são.

**8.** $\text{Var}(X) = 9$, $\text{Var}(Y) = 4$, $\text{Cov}(X, Y) = -3$. Ache $\text{Var}(X + Y)$ e $\text{Var}(X - Y)$.

> [!resposta] Ver a resolução
>
> O quadrado da soma tem o termo cruzado: $\text{Var}(X + Y) = \text{Var}(X) + \text{Var}(Y) + 2\,\text{Cov}$.
>
> $$
> 9 + 4 + 2 \cdot (-3) = 7
> $$
>
> Na diferença, o sinal do termo cruzado troca: $9 + 4 - 2 \cdot (-3) = 19$.
>
> Com covariância negativa, um compensa o outro na soma, e ela balança menos.

**9.** $X$ é uniforme em $[0, 1]$. Qual a distribuição de $Y = 3X - 1$?

> [!resposta] Ver a resolução
>
> Veja para onde vão as pontas: $X = 0$ dá $Y = -1$; $X = 1$ dá $Y = 3 - 1 = 2$.
>
> Uma reta estica tudo por igual e não amontoa nada: $Y$ é **uniforme em $[-1, 2]$**.
>
> A largura triplicou, e a altura da densidade caiu para $\frac{1}{3}$: a área continua 1.

**10.** Um cliente é comum (80%, gasta 50 em média) ou assinante (20%, gasta 120). Qual o gasto médio?

> [!resposta] Ver a resolução
>
> Ache a média de cada grupo e pese pelo tamanho do grupo:
>
> $$
> 0,8 \cdot 50 + 0,2 \cdot 120 = 40 + 24 = 64
> $$
>
> Confira com 10 clientes: $8 \cdot 50 + 2 \cdot 120 = 640$, e $\frac{640}{10} = 64$.

## Difícil

**11.** $X$ vale $-1$, $0$ ou $1$, com a mesma chance, e $Y = X^2$. Ache a covariância. São independentes?

> [!resposta] Ver a resolução
>
> **Covariância.** $E(X) = \frac{-1 + 0 + 1}{3} = 0$. E $XY = X \cdot X^2 = X^3$, que vale $-1$, $0$ e $1$: média 0.
>
> $$
> \text{Cov} = 0 - 0 \cdot E(Y) = 0
> $$
>
> **Independência.** Sem saber nada, $P(Y = 1) = \frac{2}{3}$. Sabendo que $X = 0$, a chance de $Y = 1$ é zero. Mudou: **não** são independentes.
>
> $Y$ é totalmente decidido por $X$, e a covariância não viu: ela só enxerga reta, e isto é uma parábola.

**12.** $f(x, y) = x + y$ no quadrado $[0, 1]^2$. Ache a marginal de $X$ e $E(X)$.

> [!resposta] Ver a resolução
>
> **Marginal.** Para esquecer $y$, some por todos os $y$, com $x$ parado:
>
> $$
> f_X(x) = \int_0^1 (x + y)\,dy = x + \frac{1}{2}
> $$
>
> A integral de $x$ em $y$ é $x \cdot 1$, e a de $y$ é $\frac{1}{2}$.
>
> **Média.** Multiplique por $x$ e integre:
>
> $$
> \int_0^1 \left(x^2 + \frac{x}{2}\right)dx = \frac{1}{3} + \frac{1}{4} = \frac{7}{12}
> $$
>
> Confira que a marginal tem área 1: $\frac{1}{2} + \frac{1}{2} = 1$.

**13.** $X$ e $Y$ são uniformes em $[0, 1]$, independentes. Ache a densidade de $S = X + Y$.

> [!resposta] Ver a resolução
>
> O ponto $(x, y)$ cai por igual no quadrado de lado 1. Então $P(S \le s)$ é a **área** abaixo da reta $x + y = s$.
>
> **De 0 a 1:** um triângulo de catetos $s$ e $s$, área $\frac{s^2}{2}$. Derive: densidade $s$.
>
> **De 1 a 2:** o quadrado menos o triângulo que sobra no canto de cima, de catetos $2 - s$: $1 - \frac{(2 - s)^2}{2}$. Derive: densidade $2 - s$.
>
> Sobe de 0 a 1 e desce até 2: um triângulo de base 2 e altura 1, com área 1.
>
> Somar puxa para o meio: há muitos jeitos de dar 1, e poucos de dar quase 0 ou quase 2.

**14.** $X$ é uniforme em $[0, 1]$. Ache a densidade de $Y = X^2$.

> [!resposta] Ver a resolução
>
> Comece pela acumulada. Como $X$ não é negativa, $X^2 \le y$ quer dizer $X \le \sqrt{y}$:
>
> $$
> P(Y \le y) = P(X \le \sqrt{y}) = \sqrt{y}
> $$
>
> Derive para achar a densidade: $f(y) = \frac{1}{2\sqrt{y}}$, para $0 < y \le 1$.
>
> Ela é enorme perto do zero. Faz sentido: todo $X$ até $0,5$ vira um $Y$ até $0,25$. Metade da chance se amontoa no primeiro quarto.

**15.** Você lança um dado e depois tantas moedas quanto saiu. Quantas caras, em média? E a variância?

> [!resposta] Ver a resolução
>
> **Média.** Se o dado deu $D$, são $D$ moedas, com $\frac{D}{2}$ caras em média. Agora tire a média no dado:
>
> $$
> E(C) = \frac{E(D)}{2} = \frac{3,5}{2} = 1,75
> $$
>
> **Variância.** São duas fontes de dúvida, e elas somam.
>
> As moedas, com o dado fixo: cada uma tem variância $\frac{1}{4}$, total $\frac{D}{4}$. Média: $\frac{3,5}{4} = \frac{7}{8}$.
>
> O dado: $\text{Var}\left(\frac{D}{2}\right) = \frac{1}{4} \cdot \frac{35}{12} = \frac{35}{48}$.
>
> $$
> \frac{42}{48} + \frac{35}{48} = \frac{77}{48} \approx 1,6
> $$

## Muito difícil

**16.** Você está em uma mina com três túneis. O 1 leva à saída em 2 horas; o 2 volta à sala em 3 horas; o 3 volta em 5. No escuro, escolhe sempre ao acaso. Quanto demora, em média, a sair?

> [!resposta] Ver a resolução
>
> Seja $m$ a média a partir da sala. Separe pela primeira escolha, cada uma com $\frac{1}{3}$:
>
> Túnel 1: saiu, 2 horas. Túnel 2: gastou 3 e está de novo na sala, $3 + m$. Túnel 3: $5 + m$.
>
> $$
> m = \frac{2 + (3 + m) + (5 + m)}{3}
> $$
>
> Multiplique por 3: $3m = 10 + 2m$. Então $m = 10$ **horas**.
>
> Confira: em média são 3 tentativas, e cada uma gasta $\frac{2 + 3 + 5}{3} = \frac{10}{3}$ horas. $3 \cdot \frac{10}{3} = 10$.
>
> Condicionar na **primeira escolha** transforma uma história sem fim em uma equação.

**17.** Dois investimentos têm desvios 10% e 20%, com correlação zero. Que mistura tem o **menor** risco? Compare com o mais seguro sozinho.

> [!resposta] Ver a resolução
>
> Ponha a fração $w$ no de desvio 10 e $1 - w$ no de desvio 20. Com correlação zero, as variâncias somam, e cada fração entra ao quadrado:
>
> $$
> V(w) = 100w^2 + 400(1 - w)^2
> $$
>
> Derive e iguale a zero: $200w - 800(1 - w) = 0$, ou $1000w = 800$. Logo $w = 0,8$.
>
> **O risco:** $100 \cdot 0,64 + 400 \cdot 0,04 = 64 + 16 = 80$. Desvio $\sqrt{80} \approx 8,9\%$.
>
> **Menos** que os 10% do mais seguro sozinho! Pôr um pouco do arriscado diminuiu o risco, porque os dois balançam em horas diferentes. É a ideia da diversificação.

**18.** $X$ e $Y$ são exponenciais independentes, com taxas 1 e 2. Ache $P(X < Y)$ e a distribuição do menor.

> [!resposta] Ver a resolução
>
> **Quem chega antes.** $X$ chega em torno de $x$ com densidade $e^{-x}$. Para $Y$ chegar depois, a chance é $e^{-2x}$. Some em todos os $x$:
>
> $$
> \int_0^{\infty} e^{-x} \cdot e^{-2x}\,dx = \int_0^{\infty} e^{-3x}\,dx = \frac{1}{3}
> $$
>
> É a taxa de $X$ sobre a soma das taxas, $\frac{1}{1 + 2}$.
>
> **O menor.** O menor passa de $t$ quando os **dois** passam:
>
> $$
> P(\min > t) = e^{-t} \cdot e^{-2t} = e^{-3t}
> $$
>
> É uma exponencial de taxa **3**. Dois ônibus de linhas que servem: as taxas se somam, e a espera média cai para $\frac{1}{3}$.

**19.** Mostre que a correlação entre $X$ e $Y$ está sempre entre $-1$ e $1$.

> [!resposta] Ver a resolução
>
> Padronize as duas: tire a média e divida pelo desvio. Ficam com média 0 e variância 1, e a covariância vira a correlação $\rho$.
>
> **Some.** $\text{Var}(X + Y) = 1 + 1 + 2\rho = 2 + 2\rho$. Variância nunca é negativa: $2 + 2\rho \ge 0$, e então $\rho \ge -1$.
>
> **Subtraia.** $\text{Var}(X - Y) = 2 - 2\rho \ge 0$, e então $\rho \le 1$.
>
> Juntando:
>
> $$
> -1 \le \rho \le 1
> $$
>
> E quando $\rho = 1$? Aí $\text{Var}(X - Y) = 0$: $X - Y$ não varia, e os pontos ficam em uma reta perfeita.

**20.** $X$ e $Y$ são normais padrão independentes. Mostre que $R^2 = X^2 + Y^2$ dividido por 2 é exponencial, e use para **fabricar** normais a partir de sorteios uniformes.

> [!resposta] Ver a resolução
>
> **A distância.** A densidade conjunta é o produto das duas, $\frac{1}{2\pi}e^{-r^2/2}$: só depende da distância $r$. Ter $\frac{R^2}{2} > t$ é ter $r > \sqrt{2t}$.
>
> Em polares, $dA = r\,dr\,d\theta$. O ângulo dá a volta toda, e o $2\pi$ cancela:
>
> $$
> \int_{\sqrt{2t}}^{\infty} re^{-r^2/2}\,dr = \left[-e^{-r^2/2}\right]_{\sqrt{2t}}^{\infty} = e^{-t}
> $$
>
> Essa é a cauda da exponencial de taxa 1.
>
> **O ângulo** é uniforme de 0 a $2\pi$, porque a figura é redonda, e não depende da distância.
>
> **A receita.** Sorteie $U$ e $V$ uniformes. De $U$ saia com uma exponencial: $\frac{R^2}{2} = -\ln U$, ou $R = \sqrt{-2\ln U}$. De $V$, o ângulo: $\theta = 2\pi V$.
>
> Volte para os eixos: $X = R\cos\theta$ e $Y = R\operatorname{sen}\theta$. São duas normais independentes. É o método de Box e Muller.

## Errou algum? Volte aqui

- **1, 6 e 12:** [Distribuição conjunta e marginal](/conceitos/distribuicao-conjunta)
- **2, 7 e 11:** [Variáveis independentes](/conceitos/variaveis-independentes)
- **4, 5, 8 e 19:** [Covariância](/conceitos/covariancia)
- **3, 13, 17 e 18:** [Soma de variáveis aleatórias](/conceitos/soma-de-variaveis-aleatorias)
- **9, 14 e 20:** [Transformar uma variável aleatória](/conceitos/transformar-uma-variavel-aleatoria)
- **10, 15 e 16:** [Esperança condicional](/conceitos/esperanca-condicional)
