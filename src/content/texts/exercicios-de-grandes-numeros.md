> [!analogia] O dono do cassino
>
> O jogador vive de emoção: ganhou, perdeu, quase. O dono do cassino dorme. Ele não sabe o resultado de nenhuma rodada, mas são um milhão por mês, e a **média** delas ele sabe quase de cor. O acaso manda em uma jogada. Em um milhão, quem manda é a conta.

## Um exercício feito do começo ao fim

Uma pergunta que não está na lista: **as ligações de uma central duram, em média, 5 minutos, com desvio 4. Em 64 ligações, qual a chance de a média passar de 6 minutos?** A duração de uma ligação não é normal.

```conta
O teorema central do limite em ação
\mu_{\bar{x}} = 5 | a média das médias é a mesma da população
\sigma_{\bar{x}} = \frac{4}{\sqrt{64}} = 0,5 | a média de 64 balança 8 vezes menos que uma ligação só
z = \frac{6 - 5}{0,5} = 2 | 6 minutos estão a 2 desvios **da média**, e não a um quarto de desvio
P(Z > 2) \approx 0,023 | com 64 parcelas, a média já é quase normal: use a tabela
64 \cdot 6 = 384 \text{ min} | a mesma pergunta em total: passar de 384, quando se esperam 320
\frac{384 - 320}{4 \cdot 8} = 2 | prova real: o total tem desvio $4\sqrt{64} = 32$, e dá o mesmo $z$
```

## Fácil

**1.** O desvio de uma medida é 10. Qual o desvio da média de 100 medidas?

> [!resposta] Ver a resolução
>
> As variâncias somam: o total de 100 medidas tem variância $100 \cdot 10^2$, e desvio $\sqrt{100} \cdot 10$. Para a média, divida por 100:
>
> $$
> \frac{10\sqrt{100}}{100} = \frac{10}{\sqrt{100}} = 1
> $$

**2.** Um dado é lançado um milhão de vezes. Perto de quanto fica a média?

> [!resposta] Ver a resolução
>
> A média de um lançamento é $\frac{1 + 2 + \cdots + 6}{6} = 3,5$. A lei dos grandes números diz que a média observada chega perto disso.
>
> Quão perto? O desvio do dado é $1,7$. O da média é $\frac{1,7}{\sqrt{1.000.000}} = 0,0017$. Perto de **3,5**, mesmo.

**3.** $X \ge 0$ tem média 20. No máximo que fração passa de 100?

> [!resposta] Ver a resolução
>
> É a desigualdade de Markov: para quem não é negativo, $P(X \ge a) \le \frac{E(X)}{a}$.
>
> $$
> \frac{20}{100} = 20\%
> $$
>
> A lógica: se mais de 20% passassem de 100, só eles já fariam a média passar de 20.

**4.** Pelo menos que fração fica a menos de 2 desvios da média, em **qualquer** distribuição?

> [!resposta] Ver a resolução
>
> É a desigualdade de Chebyshev: fora de $k$ desvios há no máximo $\frac{1}{k^2}$.
>
> Com $k = 2$: fora, no máximo $\frac{1}{4}$. Dentro, pelo menos:
>
> $$
> 1 - \frac{1}{4} = 75\%
> $$
>
> Na normal são 95%. Os 75% valem para **qualquer** forma.

**5.** Somar 50 variáveis independentes parecidas dá aproximadamente que curva?

> [!resposta] Ver a resolução
>
> A **normal**. É o teorema central do limite: somando muitas parcelas independentes, nenhuma mandando sozinha, os altos e baixos se compensam, e a forma de cada uma se apaga.
>
> Veja com dados: um dá plano, dois dão um triângulo, três já parecem um sino.

## Médio

**6.** Uma máquina faz peças de média 10 cm e desvio 0,3. Para uma amostra de 36, qual a chance de a média passar de 10,1?

> [!resposta] Ver a resolução
>
> **Desvio da média:** $\frac{0,3}{\sqrt{36}} = \frac{0,3}{6} = 0,05$.
>
> **Escore:**
>
> $$
> z = \frac{10,1 - 10}{0,05} = 2
> $$
>
> Acima de 2 desvios: metade dos 5% de fora, cerca de **2,3%**.
>
> Para uma peça só, $z = \frac{0,1}{0,3} \approx 0,33$, e a chance seria de uns 37%.

**7.** Um restaurante recebe 100 clientes; cada um gasta em média 40, com desvio 20. Entre que valores fica o total, 95% das vezes?

> [!resposta] Ver a resolução
>
> **Média do total:** $100 \cdot 40 = 4000$.
>
> **Desvio do total:** as variâncias somam, $100 \cdot 20^2 = 40000$, e a raiz é 200.
>
> Em 95% das vezes, a até 2 desvios:
>
> $$
> 4000 \pm 2 \cdot 200
> $$
>
> De cerca de **3.600 a 4.400**. Cada cliente é imprevisível, e o caixa do dia, quase não.

**8.** Uma lista tem média 50 e desvio 4. Pelo menos quantos por cento estão entre 38 e 62?

> [!resposta] Ver a resolução
>
> Meça em desvios: $\frac{62 - 50}{4} = 3$ e $\frac{38 - 50}{4} = -3$. Nada se sabe da forma, então use Chebyshev, com $k = 3$:
>
> $$
> 1 - \frac{1}{3^2} = 1 - \frac{1}{9} = \frac{8}{9} \approx 89\%
> $$

**9.** Sorteie pontos no quadrado $[0, 1]^2$. De 5.000, 1.680 caíram abaixo de $y = x^2$. Que integral foi estimada? Compare.

> [!resposta] Ver a resolução
>
> Um ponto ao acaso no quadrado de área 1 cai embaixo da curva com chance igual à **área** embaixo dela. Foi estimada $\int_0^1 x^2\,dx$:
>
> $$
> \frac{1680}{5000} = 0,336
> $$
>
> **A exata:** $\left[\frac{x^3}{3}\right]_0^1 = \frac{1}{3} = 0,333\ldots$
>
> O erro típico aqui é $\sqrt{\frac{1/3 \cdot 2/3}{5000}} \approx 0,007$. A diferença, $0,003$, está dentro dele.

**10.** Você quer estimar uma integral por sorteios com o erro 10 vezes menor. Quantos sorteios a mais?

> [!resposta] Ver a resolução
>
> O erro é proporcional a $\frac{1}{\sqrt{n}}$. Para ele ser 10 vezes menor, $\sqrt{n}$ tem de ser 10 vezes maior:
>
> $$
> 10^2 = 100
> $$
>
> **100 vezes** mais sorteios. Cada casa decimal a mais custa 100 vezes o trabalho.

## Difícil

**11.** Em 10.000 moedas, qual a diferença típica entre as caras e 5.000? E em proporção?

> [!resposta] Ver a resolução
>
> O número de caras é binomial, com variância $n \cdot \frac{1}{2} \cdot \frac{1}{2}$:
>
> $$
> \sqrt{10000 \cdot \frac{1}{4}} = \sqrt{2500} = 50
> $$
>
> Típico: uns **50** a mais ou a menos que 5.000.
>
> Em proporção: $\frac{50}{10000} = 0,5\%$.
>
> Com um milhão de moedas: 500 caras de diferença, mas $0,05\%$. A diferença em **número** cresce; em porcentagem, encolhe. A lei dos grandes números fala da segunda.

**12.** Chebyshev diz “no máximo 25%” fora de 2 desvios; a normal, 5%. Existe alguém que chegue aos 25%?

> [!resposta] Ver a resolução
>
> Ponha um pouco de peso bem na borda, e o resto parado no meio.
>
> $X$ vale $-1$, $0$ ou $1$, com chances $\frac{1}{8}, \frac{3}{4}, \frac{1}{8}$.
>
> **Média:** 0, por simetria. **Variância:** $\frac{1}{8} \cdot 1 + \frac{1}{8} \cdot 1 = \frac{1}{4}$. **Desvio:** $\frac{1}{2}$.
>
> Dois desvios são 1. A chance de estar a 1 ou mais da média:
>
> $$
> \frac{1}{8} + \frac{1}{8} = \frac{1}{4}
> $$
>
> **Exato**, os 25% do limite. Então Chebyshev não pode ser melhorado sem saber mais sobre a forma.

**13.** Uma seguradora tem 10.000 clientes; cada um dá prejuízo médio de 300, com desvio 2.000. Quanto cobrar de cada para a chance de faltar dinheiro ser 1%? ($z = 2,33$)

> [!resposta] Ver a resolução
>
> O que importa é o prejuízo **médio por cliente**.
>
> **Desvio da média:** $\frac{2000}{\sqrt{10000}} = \frac{2000}{100} = 20$.
>
> **Folga para 1%:** cubra até $z = 2,33$:
>
> $$
> 300 + 2,33 \cdot 20 = 300 + 46,6 \approx 347
> $$
>
> **Com 100 clientes:** desvio $\frac{2000}{10} = 200$, e a cobrança seria $300 + 466 = 766$.
>
> O risco de cada um é o mesmo. Ser grande é o negócio: a folga por cliente encolhe.

**14.** Prove Markov: se $X \ge 0$, então $P(X \ge a) \le \dfrac{E(X)}{a}$.

> [!resposta] Ver a resolução
>
> Invente uma variável mais baixa que $X$ e de média conhecida: $Y = a$ quando $X \ge a$, e $Y = 0$ nos outros casos.
>
> **$Y$ nunca passa de $X$.** Se $X \ge a$, $Y = a \le X$. Se não, $Y = 0 \le X$, porque $X$ não é negativa.
>
> **Então as médias obedecem:** $E(Y) \le E(X)$.
>
> **A média de $Y$** é valor vezes chance: $a \cdot P(X \ge a)$. Logo:
>
> $$
> a \cdot P(X \ge a) \le E(X)
> $$
>
> Divida por $a$, que é positivo: $P(X \ge a) \le \frac{E(X)}{a}$.

**15.** Ponha $(X - \mu)^2$ em Markov e obtenha Chebyshev.

> [!resposta] Ver a resolução
>
> Estar a $k\sigma$ ou mais da média é o mesmo que ter $(X - \mu)^2 \ge k^2\sigma^2$: os dois lados são positivos, e elevar ao quadrado mantém a ordem.
>
> $(X - \mu)^2$ não é negativa, e sua média é $\sigma^2$, a variância. Use Markov com $a = k^2\sigma^2$:
>
> $$
> P\left((X - \mu)^2 \ge k^2\sigma^2\right) \le \frac{\sigma^2}{k^2\sigma^2} = \frac{1}{k^2}
> $$
>
> O $\sigma^2$ cortou. Essa é Chebyshev: duas linhas a partir de Markov.

## Muito difícil

**16.** Uma ação sobe 50% ou cai 40%, meio a meio, todo ano. O ganho **médio** é positivo. O que acontece com quase todo mundo, em 100 anos?

> [!resposta] Ver a resolução
>
> **O ganho médio.** $0,5 \cdot 1,5 + 0,5 \cdot 0,6 = 1,05$: mais 5% por ano.
>
> **O caminho de uma pessoa** é uma multiplicação de fatores. Tome o logaritmo, que troca por soma. Por ano, em média:
>
> $$
> \frac{\ln 1,5 + \ln 0,6}{2} = \frac{\ln 0,9}{2} \approx -0,053
> $$
>
> É negativo! Veja em dois anos, com uma alta e uma queda: $1,5 \cdot 0,6 = 0,9$. Perdeu 10%.
>
> **Em 100 anos**, pela lei dos grandes números, a soma dos logaritmos fica perto de $100 \cdot (-0,053) = -5,3$. O dinheiro fica perto de $e^{-5,3} \approx 0,5\%$ do que era.
>
> A média de todos, $1,05^{100} \approx 131$ vezes, é puxada por uns poucos sortudos imensos. Quase todos **quebram**.

**17.** Mostre, com funções geradoras de momentos, por que a média padronizada de variáveis com média 0 e variância 1 tende à normal.

> [!resposta] Ver a resolução
>
> **A função de uma parcela.** $M(t) = 1 + E(X)t + \frac{E(X^2)}{2}t^2 + \cdots$. Com média 0 e variância 1:
>
> $$
> M(t) = 1 + \frac{t^2}{2} + \cdots
> $$
>
> **A soma padronizada** é $\frac{X_1 + \cdots + X_n}{\sqrt{n}}$. Dividir por $\sqrt{n}$ troca $t$ por $\frac{t}{\sqrt{n}}$. Somar independentes multiplica as funções: potência $n$.
>
> $$
> \left[M\left(\frac{t}{\sqrt{n}}\right)\right]^n = \left(1 + \frac{t^2}{2n} + \cdots\right)^n
> $$
>
> **O limite.** $\left(1 + \frac{a}{n}\right)^n \to e^a$, com $a = \frac{t^2}{2}$:
>
> $$
> e^{t^2/2}
> $$
>
> É a função da normal padrão. Os termos seguintes têm $n\sqrt{n}$ ou mais embaixo e somem, mesmo elevados a $n$.
>
> Só a média e a variância sobreviveram: o resto da forma se apagou.

**18.** Estime $\displaystyle\int_0^1 x^2\,dx$ de dois jeitos com $n$ sorteios: (a) pontos no quadrado; (b) a média de $U^2$. Qual tem menos erro?

> [!resposta] Ver a resolução
>
> Compare a variância de **um** sorteio em cada jeito. Os dois têm média $\frac{1}{3}$.
>
> **(a)** O ponto cai embaixo (1) ou não (0), com $p = \frac{1}{3}$:
>
> $$
> p(1 - p) = \frac{1}{3} \cdot \frac{2}{3} = \frac{2}{9} \approx 0,222
> $$
>
> **(b)** $E(U^4) = \int_0^1 u^4\,du = \frac{1}{5}$, e $E(U^2)^2 = \frac{1}{9}$:
>
> $$
> \text{Var}(U^2) = \frac{1}{5} - \frac{1}{9} = \frac{4}{45} \approx 0,089
> $$
>
> **A razão:** $\frac{2}{9} : \frac{4}{45} = \frac{90}{36} = 2,5$.
>
> O (b) precisa de **2,5 vezes** menos sorteios para o mesmo erro. O (a) sorteia a altura só para responder sim ou não. Jogar fora informação custa caro.

**19.** E a média de $\frac{U^2 + (1 - U)^2}{2}$, que usa cada sorteio duas vezes?

> [!resposta] Ver a resolução
>
> **Abra a conta:** $\frac{U^2 + 1 - 2U + U^2}{2} = U^2 - U + \frac{1}{2}$. Complete o quadrado:
>
> $$
> \left(U - \frac{1}{2}\right)^2 + \frac{1}{4}
> $$
>
> **A variância.** Somar $\frac{1}{4}$ não muda nada. Chame $V = U - \frac{1}{2}$, uniforme de $-\frac{1}{2}$ a $\frac{1}{2}$:
>
> $E(V^2) = \frac{1}{12}$ e $E(V^4) = \frac{1}{80}$.
>
> $$
> \text{Var}(V^2) = \frac{1}{80} - \frac{1}{144} = \frac{9 - 5}{720} = \frac{1}{180}
> $$
>
> **Compare com (b):** $\frac{4}{45} : \frac{1}{180} = 16$. A variância é **16 vezes** menor, com um sorteio só.
>
> O motivo: $U$ e $1 - U$ são opostos. Quando um lado erra para cima, o outro erra para baixo.

**20.** Uma moeda dá cara com chance 0,51. Quantos lançamentos são precisos para as caras serem maioria com 97,5% de certeza?

> [!resposta] Ver a resolução
>
> A fração de caras em $n$ lançamentos tem média $0,51$ e desvio:
>
> $$
> \sqrt{\frac{0,51 \cdot 0,49}{n}} \approx \frac{0,5}{\sqrt{n}}
> $$
>
> **Ser maioria** é ficar acima de $0,50$, que está $0,01$ abaixo da média. Para 97,5% ficarem acima, $0,01$ tem de valer pelo menos 1,96 desvio:
>
> $$
> \frac{0,01}{0,5/\sqrt{n}} \ge 1,96
> $$
>
> O lado esquerdo é $0,02\sqrt{n}$. Então $\sqrt{n} \ge 98$, e $n \ge 9604$.
>
> Cerca de **9.600**. Com 100 lançamentos, $0,02 \cdot 10 = 0,2$ desvio: quase um cara ou coroa. Uma vantagem de 1% é invisível em 100 jogadas, e quase certa em 10 mil.

## Errou algum? Volte aqui

- **1, 2, 10, 11, 16 e 20:** [Lei dos grandes números](/conceitos/lei-dos-grandes-numeros)
- **3, 4, 8, 12, 14 e 15:** [Desigualdades de Markov e Chebyshev](/conceitos/desigualdades-de-markov-e-chebyshev)
- **5, 6, 7, 13 e 17:** [Teorema central do limite](/conceitos/teorema-central-do-limite)
- **9, 18 e 19:** [Simulação de Monte Carlo](/conceitos/simulacao-de-monte-carlo)
