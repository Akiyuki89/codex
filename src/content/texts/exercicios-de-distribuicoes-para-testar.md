> [!analogia] O detector de estranhos
>
> Na porta da festa, o segurança sabe como os convidados costumam ser. Chega alguém: é comum ou esquisito? Estas três distribuições são seguranças. Elas sabem como os números se comportam **quando não há nada de especial**. Se o seu resultado cai lá na ponta, elas levantam a sobrancelha.

## Um exercício feito do começo ao fim

Um teste que não está na lista: **em 100 lançamentos, uma moeda deu 60 caras e 40 coroas. Isso é estranho para uma moeda honesta?** Use a qui-quadrado, com limite 3,84 para 1 grau de liberdade.

```conta
Medir o tamanho do espanto
50 \text{ e } 50 | o que se espera de uma moeda honesta
60 - 50 = 10,\quad 40 - 50 = -10 | quanto cada contagem fugiu
\frac{10^2}{50} + \frac{(-10)^2}{50} | quadrado, para os sinais não se cancelarem; dividido pelo esperado, para dar a escala
\chi^2 = 2 + 2 = 4 | some os dois desvios
4 > 3,84 | passou do limite: só uns 4,6% das moedas honestas fazem isso
z = \frac{60 - 50}{5} = 2,\quad z^2 = 4 | prova real pela normal: a qui-quadrado de 1 grau é um $z$ ao quadrado
```

## Fácil

**1.** $Z_1, Z_2, Z_3$ são normais padrão independentes. Que distribuição tem $Z_1^2 + Z_2^2 + Z_3^2$?

> [!resposta] Ver a resolução
>
> É a definição: a soma dos quadrados de normais padrão independentes é uma qui-quadrado, e cada quadrado conta um grau.
>
> Três quadrados: **3** graus de liberdade.

**2.** Qual a média de uma qui-quadrado com 12 graus?

> [!resposta] Ver a resolução
>
> Cada $Z^2$ tem média 1, porque $E(Z^2)$ é a variância de $Z$. Doze parcelas de média 1:
>
> $$
> 12 \cdot 1 = 12
> $$
>
> A média é o próprio número de graus.

**3.** Uma amostra de 20 dados: quantos graus na t para a média?

> [!resposta] Ver a resolução
>
> O desvio $s$ é medido em volta de $\bar{x}$, que saiu dos mesmos dados. As distâncias até $\bar{x}$ somam zero: sabendo 19, a última está decidida.
>
> $$
> 20 - 1 = 19
> $$

**4.** Com muitos graus, a t fica parecida com que curva?

> [!resposta] Ver a resolução
>
> A t é mais larga porque o desvio foi estimado. Com muitos dados, $s$ fica quase igual a $\sigma$, e a folga some.
>
> Sobra a **normal** padrão. Nos números: o limite de 95% é 2,23 com 10 graus, 1,98 com 100 e 1,96 na normal.

**5.** Uma qui-quadrado pode dar negativa?

> [!resposta] Ver a resolução
>
> **Não.** Todo quadrado é zero ou positivo, e a soma deles também.
>
> O menor valor possível é 0, quando tudo saiu exatamente como o esperado.

## Médio

**6.** Para contar gols em um jogo, a média é 2,7. Que distribuição é um bom começo?

> [!resposta] Ver a resolução
>
> Gols são poucos, podem sair em qualquer minuto e não têm um máximo fixo. Só se conhece a média.
>
> Isso é a **Poisson**, com $\lambda = 2,7$. Um número para testar: $P(0) = e^{-2,7} \approx 6,7\%$ de jogos sem gol.

**7.** E para a altura média de 40 pessoas sorteadas?

> [!resposta] Ver a resolução
>
> É uma **média** de 40 números. Pelo teorema central do limite, ela é quase **normal**, mesmo que as alturas não fossem.
>
> Se você conhece o desvio da população, use a normal. Se estimou com a amostra, use a t, com $40 - 1 = 39$ graus.

**8.** $\bar{x} = 23$, $\mu_0 = 20$, $s = 5$, $n = 25$. Calcule $t$ e compare com o limite 2,06.

> [!resposta] Ver a resolução
>
> O $t$ mede a distância em erros padrão.
>
> **Erro padrão:** $\frac{s}{\sqrt{n}} = \frac{5}{\sqrt{25}} = 1$.
>
> $$
> t = \frac{23 - 20}{1} = 3
> $$
>
> Passa do limite 2,06. Se a média fosse mesmo 20, só 5% das amostras iriam além de 2,06 para algum lado: é **estranho** para quem supõe 20.

**9.** Uma variância amostral de 25, com 15 dados, vem de uma população de variância 16? Calcule $\frac{(n - 1)s^2}{\sigma^2}$ e compare com a média da qui-quadrado.

> [!resposta] Ver a resolução
>
> São $15 - 1 = 14$ graus.
>
> $$
> \frac{14 \cdot 25}{16} = \frac{350}{16} \approx 21,9
> $$
>
> **O que se espera:** média 14 e variância $2 \cdot 14 = 28$, com desvio $\sqrt{28} \approx 5,3$.
>
> **A distância:** $\frac{21,9 - 14}{5,3} \approx 1,5$ desvio acima. Possível, nada gritante.

**10.** Se $T$ tem distribuição t com 10 graus, que distribuição tem $T^2$?

> [!resposta] Ver a resolução
>
> $T$ é uma normal sobre a raiz de uma qui-quadrado dividida pelos graus: $T = \frac{Z}{\sqrt{Q/10}}$.
>
> Eleve ao quadrado:
>
> $$
> T^2 = \frac{Z^2/1}{Q/10}
> $$
>
> Em cima, uma qui-quadrado de 1 grau. Embaixo, uma de 10. É a definição da **F com 1 e 10 graus**.
>
> Confira nos limites: $2,228^2 \approx 4,96$, que é o limite de 5% da F(1, 10).

## Difícil

**11.** Mostre que $E(Z^2) = 1$ e $\text{Var}(Z^2) = 2$, sabendo que $E(Z^4) = 3$.

> [!resposta] Ver a resolução
>
> **A média.** $\text{Var}(Z) = E(Z^2) - E(Z)^2$. Como $\text{Var}(Z) = 1$ e $E(Z) = 0$, sobra $E(Z^2) = 1$.
>
> **A variância.** Use a mesma conta com $Z^2$ no lugar de $Z$. O quadrado de $Z^2$ é $Z^4$:
>
> $$
> \text{Var}(Z^2) = E(Z^4) - E(Z^2)^2 = 3 - 1 = 2
> $$
>
> **Com $k$ parcelas independentes**, médias e variâncias somam: média $k$ e variância $2k$.

**12.** Ache $P(Z_1^2 + Z_2^2 > 6)$.

> [!resposta] Ver a resolução
>
> Troque para polares: $Z_1^2 + Z_2^2$ é o quadrado da distância ao centro. A densidade no plano é $\frac{1}{2\pi}e^{-r^2/2}$.
>
> Ter $r^2 > 6$ é ter $r > \sqrt{6}$:
>
> $$
> \int_{\sqrt{6}}^{\infty} re^{-r^2/2}\,dr = e^{-6/2} = e^{-3} \approx 5\%
> $$
>
> Com 2 graus, a qui-quadrado é uma exponencial de média 2.
>
> Por isso o limite famoso de 2 graus é 5,99: $2\ln 20 \approx 5,99$ deixa 5% exatos.

**13.** Os erros de um dardo, para o lado e para cima, são normais padrão independentes (em cm). Que raio contém metade dos dardos?

> [!resposta] Ver a resolução
>
> O quadrado da distância é uma qui-quadrado de 2 graus: $P(R > r) = e^{-r^2/2}$.
>
> Metade dentro é metade fora:
>
> $$
> e^{-r^2/2} = \frac{1}{2}
> $$
>
> Aplique $\ln$: $\frac{r^2}{2} = \ln 2$. Logo $r = \sqrt{2\ln 2} \approx 1,18$ cm.
>
> Confira: $e^{-1,18^2/2} = e^{-0,696} \approx 0,5$.

**14.** Na distribuição t com 1 grau (a de Cauchy), a densidade é $\dfrac{1}{\pi(1 + x^2)}$. Ache $P(|T| > 10)$ e compare com a normal.

> [!resposta] Ver a resolução
>
> A primitiva de $\frac{1}{1 + x^2}$ é $\arctan x$. A chance de ficar entre $-10$ e $10$:
>
> $$
> \frac{1}{\pi}\big[\arctan x\big]_{-10}^{10} = \frac{2}{\pi}\arctan 10 \approx 0,937
> $$
>
> Fora: $1 - 0,937 \approx 6,3\%$.
>
> **Na normal**, passar de 10 tem chance perto de $10^{-23}$.
>
> A t de 1 grau vem de só 2 dados: com tão pouco, $s$ pode sair quase zero por sorte, e o $t$ explode. Resultados absurdos são comuns.

**15.** Diga a distribuição: (a) tentativas até achar a chave certa, **devolvendo** a errada ao molho; (b) quantas chaves certas em 3 tiradas juntas; (c) fração de peças boas, que você não conhece.

> [!resposta] Ver a resolução
>
> Faça três perguntas: o que se conta, quando se para, e se há devolução.
>
> **(a)** Conta tentativas até o primeiro acerto. Devolvendo, a chance não muda: **geométrica**.
>
> **(b)** Número fixo de retiradas, sem devolver: **hipergeométrica**.
>
> **(c)** Não é contagem: é uma proporção desconhecida, entre 0 e 1: **Beta**.

## Muito difícil

**16.** Mostre que a Cauchy não tem média.

> [!resposta] Ver a resolução
>
> A média seria $\int x f(x)\,dx$. Olhe só o lado direito, até $b$. A derivada de $1 + x^2$ é $2x$, e por isso a primitiva é um $\ln$:
>
> $$
> \int_0^{b} \frac{x}{\pi(1 + x^2)}\,dx = \frac{\ln(1 + b^2)}{2\pi}
> $$
>
> Com $b \to \infty$, isso cresce sem fim. Devagar: em $b = 1000$ ainda é $2,2$. Mas não para.
>
> O lado esquerdo dá o mesmo com sinal trocado: $-\infty$.
>
> “Infinito menos infinito” não tem valor: conforme o jeito de cortar as pontas, dá qualquer número. **Não há média.**
>
> E a média de mil dados dela é tão louca quanto **um** só. A lei dos grandes números exige que a média exista.

**17.** Seja $X$ exponencial de média 1. Mostre que $2X$ é qui-quadrado com 2 graus. Que distribuição tem $2(X_1 + X_2 + \cdots + X_n)$?

> [!resposta] Ver a resolução
>
> **Uma só.** Ache a cauda de $2X$: passar de $t$ é $X$ passar de $\frac{t}{2}$.
>
> $$
> P(2X > t) = P\left(X > \frac{t}{2}\right) = e^{-t/2}
> $$
>
> Essa é a cauda da qui-quadrado de 2 graus, vista no exercício 12.
>
> **A soma.** $2(X_1 + \cdots + X_n) = 2X_1 + \cdots + 2X_n$: são $n$ qui-quadrados de 2 graus, independentes. Os graus somam: **$2n$**.
>
> Serve para fazer intervalos da vida média de lâmpadas, como no próximo exercício.

**18.** Cinco lâmpadas (exponenciais) duraram 1, 3, 4, 7 e 10 anos. Ache um intervalo de 95% para a média $m$, com os limites 3,25 e 20,48 da qui-quadrado de 10 graus.

> [!resposta] Ver a resolução
>
> **A soma** das durações é $1 + 3 + 4 + 7 + 10 = 25$.
>
> **Mude a escala.** Duração dividida por $m$ é exponencial de média 1. Pelo exercício anterior, $\frac{2 \cdot 25}{m}$ é qui-quadrado de $2 \cdot 5 = 10$ graus.
>
> **Em 95% das vezes:**
>
> $$
> 3,25 \le \frac{50}{m} \le 20,48
> $$
>
> **Isole $m$.** Ao inverter, a ordem vira:
>
> $$
> \frac{50}{20,48} \le m \le \frac{50}{3,25}
> $$
>
> De $2,4$ a $15,4$ anos.
>
> A média da amostra é 5, e o intervalo é enorme e torto: vai muito mais para cima. Cinco dados dizem pouco.

**19.** Por que, em uma amostra normal, $\bar{x}$ e $s^2$ são **independentes**? Mostre com $n = 2$.

> [!resposta] Ver a resolução
>
> Com dois dados, $\bar{x} = \frac{X_1 + X_2}{2}$. A distância de cada um até a média é $\pm\frac{X_1 - X_2}{2}$, e então:
>
> $$
> s^2 = \frac{2}{2 - 1} \cdot \frac{(X_1 - X_2)^2}{4} = \frac{(X_1 - X_2)^2}{2}
> $$
>
> Ou seja: $\bar{x}$ só depende da **soma**, e $s^2$, só da **diferença**.
>
> **A covariância das duas.** Distribua; os termos cruzados se cancelam:
>
> $$
> \text{Cov}(X_1 + X_2,\, X_1 - X_2) = \sigma^2 - \sigma^2 = 0
> $$
>
> Para normais conjuntas, covariância zero **é** independência. Se a soma e a diferença são independentes, $\bar{x}$ e $s^2$ também são.
>
> Vale para qualquer $n$, com a mesma ideia. Sem isso, a t não teria a fórmula que tem. E só a normal faz isso.

**20.** Com $n$ pontos sorteados em volta da origem de um espaço de 100 dimensões (cada casa normal padrão), a que distância eles ficam? Existe alguém perto do centro?

> [!resposta] Ver a resolução
>
> A distância ao quadrado é a soma de 100 quadrados de normais padrão: qui-quadrado de 100 graus.
>
> **Média:** 100. **Desvio:** $\sqrt{2 \cdot 100} \approx 14$.
>
> **Volte à distância.** O quadrado fica, em 95% das vezes, entre $100 - 28 = 72$ e $100 + 28 = 128$, mais ou menos. Tire a raiz: entre $8,5$ e $11,3$. A conta exata dá de 8,6 a 11,4.
>
> Todos perto de **10**, e ninguém no centro. Mas a densidade é maior no centro!
>
> Explicação: chance é densidade vezes **volume**. Em 100 dimensões, o volume cresce como $r^{100}$, e perto do centro quase não há volume.
>
> $$
> \left(\frac{1}{2}\right)^{100} \approx 10^{-30}
> $$
>
> Essa é a parte de uma bola que fica na metade de dentro do raio. Quase tudo está na **casca**.

## Errou algum? Volte aqui

- **1, 2, 5, 9, 11, 12, 13, 17, 18 e 20:** [Distribuição qui-quadrado](/conceitos/distribuicao-qui-quadrado)
- **3, 4, 8, 14, 16 e 19:** [Distribuição t de Student](/conceitos/distribuicao-t-de-student)
- **10:** [Distribuição F](/conceitos/distribuicao-f)
- **6, 7 e 15:** [Qual distribuição usar](/conceitos/qual-distribuicao-usar)
