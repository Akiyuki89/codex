> [!analogia] O detector de estranhos
>
> Na porta da festa, o segurança sabe como os convidados costumam ser. Chega alguém: é comum ou esquisito? Estas três distribuições são seguranças. Elas sabem como os números se comportam **quando não há nada de especial**. Se o seu resultado cai lá na ponta, elas levantam a sobrancelha.

## Fácil

**1.** $Z_1, Z_2, Z_3$ são normais padrão independentes. Que distribuição tem $Z_1^2 + Z_2^2 + Z_3^2$?

> [!resposta] Ver a resolução
>
> Qui-quadrado com **3** graus.

**2.** Qual a média de uma qui-quadrado com 12 graus?

> [!resposta] Ver a resolução
>
> Os próprios graus: **12**.

**3.** Uma amostra de 20 dados: quantos graus na t para a média?

> [!resposta] Ver a resolução
>
> $20 - 1 = 19$

**4.** Com muitos graus, a t fica parecida com que curva?

> [!resposta] Ver a resolução
>
> Com a **normal** padrão.

**5.** Uma qui-quadrado pode dar negativa?

> [!resposta] Ver a resolução
>
> **Não**: é soma de quadrados.

## Médio

**6.** Para contar gols em um jogo, a média é 2,7. Que distribuição é um bom começo?

> [!resposta] Ver a resolução
>
> **Poisson**: eventos raros, em um intervalo, sem limite fixo.

**7.** E para a altura média de 40 pessoas sorteadas?

> [!resposta] Ver a resolução
>
> Normal ou t: é uma **média** de muitos dados.

**8.** $\bar{x} = 23$, $\mu_0 = 20$, $s = 5$, $n = 25$. Calcule $t$ e compare com o limite 2,06.

> [!resposta] Ver a resolução
>
> $\frac{3}{5/5} = 3$. Passa do limite: é estranho para quem supõe 20.

**9.** Uma variância amostral de 25, com 15 dados, vem de uma população de variância 16? Calcule $\frac{(n - 1)s^2}{\sigma^2}$ e compare com a média da qui-quadrado.

> [!resposta] Ver a resolução
>
> $\frac{14 \cdot 25}{16} \approx 21,9$. Média 14, desvio $\sqrt{28} \approx 5,3$.
>
> 1,5 desvio acima: possível, nada gritante.

**10.** Se $T$ tem distribuição t com 10 graus, que distribuição tem $T^2$?

> [!resposta] Ver a resolução
>
> F com 1 e 10 graus.

## Difícil

**11.** Mostre que $E(Z^2) = 1$ e $\text{Var}(Z^2) = 2$, sabendo que $E(Z^4) = 3$.

> [!resposta] Ver a resolução
>
> $E(Z^2) = \text{Var}(Z) + 0^2 = 1$.
>
> $\text{Var}(Z^2) = E(Z^4) - 1 = 2$.
>
> Somando $k$ delas: média $k$ e variância $2k$.

**12.** Ache $P(Z_1^2 + Z_2^2 > 6)$.

> [!resposta] Ver a resolução
>
> Com 2 graus, a qui-quadrado é uma exponencial de média 2.
>
> $e^{-3} \approx 5\%$. Por isso 5,99 é o limite famoso de 2 graus.

**13.** Os erros de um dardo, para o lado e para cima, são normais padrão independentes (em cm). Que raio contém metade dos dardos?

> [!resposta] Ver a resolução
>
> $1 - e^{-r^2/2} = \frac{1}{2}$: $r = \sqrt{2\ln 2} \approx 1,18$ cm.

**14.** Na distribuição t com 1 grau (a de Cauchy), a densidade é $\dfrac{1}{\pi(1 + x^2)}$. Ache $P(|T| > 10)$ e compare com a normal.

> [!resposta] Ver a resolução
>
> $1 - \frac{2}{\pi}\arctan 10 \approx 6,3\%$.
>
> Na normal, é cerca de $10^{-23}$. Com 2 dados só, resultados absurdos são comuns.

**15.** Diga a distribuição: (a) tentativas até achar a chave certa, **devolvendo** a errada ao molho; (b) quantas chaves certas em 3 tiradas juntas; (c) fração de peças boas, que você não conhece.

> [!resposta] Ver a resolução
>
> (a) **Geométrica**. (b) **Hipergeométrica**: sem devolver. (c) **Beta**: uma chance desconhecida, entre 0 e 1.

## Muito difícil

**16.** Mostre que a Cauchy não tem média.

> [!resposta] Ver a resolução
>
> $\int_0^{b} \frac{x}{\pi(1 + x^2)}\,dx = \frac{\ln(1 + b^2)}{2\pi} \to \infty$. O lado esquerdo dá $-\infty$.
>
> “Infinito menos infinito”: não há valor.
>
> A média de mil dados dela é tão louca quanto **um** só. A lei dos grandes números exige que a média exista.

**17.** Seja $X$ exponencial de média 1. Mostre que $2X$ é qui-quadrado com 2 graus. Que distribuição tem $2(X_1 + X_2 + \cdots + X_n)$?

> [!resposta] Ver a resolução
>
> $P(2X > t) = e^{-t/2}$, que é a cauda da qui-quadrado de 2 graus.
>
> Somando $n$ independentes: **$2n$** graus.
>
> Serve para fazer intervalos da vida média de lâmpadas.

**18.** Cinco lâmpadas (exponenciais) duraram 1, 3, 4, 7 e 10 anos. Ache um intervalo de 95% para a média $m$, com os limites 3,25 e 20,48 da qui-quadrado de 10 graus.

> [!resposta] Ver a resolução
>
> $\frac{2 \cdot 25}{m}$ fica entre 3,25 e 20,48 em 95% das vezes.
>
> $m$ entre $\frac{50}{20,48} \approx 2,4$ e $\frac{50}{3,25} \approx 15,4$.
>
> Média 5, e a incerteza é enorme e torta. Cinco dados dizem pouco.

**19.** Por que, em uma amostra normal, $\bar{x}$ e $s^2$ são **independentes**? Mostre com $n = 2$.

> [!resposta] Ver a resolução
>
> $\bar{x} = \frac{X_1 + X_2}{2}$ e $s^2 = \frac{(X_1 - X_2)^2}{2}$.
>
> $\text{Cov}(X_1 + X_2, X_1 - X_2) = \text{Var}(X_1) - \text{Var}(X_2) = 0$.
>
> Para normais conjuntas, covariância zero **é** independência. Sem isso, a t não teria a fórmula que tem.

**20.** Com $n$ pontos sorteados em volta da origem de um espaço de 100 dimensões (cada casa normal padrão), a que distância eles ficam? Existe alguém perto do centro?

> [!resposta] Ver a resolução
>
> A distância ao quadrado é qui-quadrado com 100 graus: média 100, desvio $\sqrt{200} \approx 14$.
>
> A distância fica perto de **10**, quase sempre entre 8,6 e 11,4.
>
> Ninguém no centro, onde a densidade é maior! Em muitas dimensões, quase todo o volume está na **casca**.

## Errou algum? Volte aqui

- **1, 2, 5, 9, 11, 12, 13, 17, 18 e 20:** [Distribuição qui-quadrado](/conceitos/distribuicao-qui-quadrado)
- **3, 4, 8, 14, 16 e 19:** [Distribuição t de Student](/conceitos/distribuicao-t-de-student)
- **10:** [Distribuição F](/conceitos/distribuicao-f)
- **6, 7 e 15:** [Qual distribuição usar](/conceitos/qual-distribuicao-usar)
