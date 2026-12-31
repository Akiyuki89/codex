> [!analogia] O dono do cassino
>
> O jogador vive de emoção: ganhou, perdeu, quase. O dono do cassino dorme. Ele não sabe o resultado de nenhuma rodada, mas são um milhão por mês, e a **média** delas ele sabe quase de cor. O acaso manda em uma jogada. Em um milhão, quem manda é a conta.

## Fácil

**1.** O desvio de uma medida é 10. Qual o desvio da média de 100 medidas?

> [!resposta] Ver a resolução
>
> $\frac{10}{\sqrt{100}} = 1$

**2.** Um dado é lançado um milhão de vezes. Perto de quanto fica a média?

> [!resposta] Ver a resolução
>
> De **3,5**.

**3.** $X \ge 0$ tem média 20. No máximo que fração passa de 100?

> [!resposta] Ver a resolução
>
> Markov: $\frac{20}{100} = 20\%$.

**4.** Pelo menos que fração fica a menos de 2 desvios da média, em **qualquer** distribuição?

> [!resposta] Ver a resolução
>
> Chebyshev: $1 - \frac{1}{4} = 75\%$.

**5.** Somar 50 variáveis independentes parecidas dá aproximadamente que curva?

> [!resposta] Ver a resolução
>
> A **normal**.

## Médio

**6.** Uma máquina faz peças de média 10 cm e desvio 0,3. Para uma amostra de 36, qual a chance de a média passar de 10,1?

> [!resposta] Ver a resolução
>
> Desvio da média: $\frac{0,3}{6} = 0,05$.
>
> $z = 2$: cerca de **2,3%**.

**7.** Um restaurante recebe 100 clientes; cada um gasta em média 40, com desvio 20. Entre que valores fica o total, 95% das vezes?

> [!resposta] Ver a resolução
>
> Média 4000; desvio $20\sqrt{100} = 200$.
>
> De cerca de 3.600 a 4.400.

**8.** Uma lista tem média 50 e desvio 4. Pelo menos quantos por cento estão entre 38 e 62?

> [!resposta] Ver a resolução
>
> São 3 desvios: $1 - \frac{1}{9} \approx 89\%$.

**9.** Sorteie pontos no quadrado $[0, 1]^2$. De 5.000, 1.680 caíram abaixo de $y = x^2$. Que integral foi estimada? Compare.

> [!resposta] Ver a resolução
>
> $\int_0^1 x^2\,dx \approx \frac{1680}{5000} = 0,336$. A exata é $0,333\ldots$

**10.** Você quer estimar uma integral por sorteios com o erro 10 vezes menor. Quantos sorteios a mais?

> [!resposta] Ver a resolução
>
> **100 vezes** mais: o erro cai com a raiz.

## Difícil

**11.** Em 10.000 moedas, qual a diferença típica entre as caras e 5.000? E em proporção?

> [!resposta] Ver a resolução
>
> Desvio: $\sqrt{10000 \cdot \frac{1}{4}} = 50$ caras.
>
> Em proporção: $0,5\%$.
>
> A diferença em **número** cresce; em porcentagem, encolhe. A lei dos grandes números fala da segunda.

**12.** Chebyshev diz “no máximo 25%” fora de 2 desvios; a normal, 5%. Existe alguém que chegue aos 25%?

> [!resposta] Ver a resolução
>
> $X$ vale $-1$, $0$ ou $1$, com chances $\frac{1}{8}, \frac{3}{4}, \frac{1}{8}$. Média 0, variância $\frac{1}{4}$, desvio $\frac{1}{2}$.
>
> Fora ou na borda de 2 desvios: $\frac{1}{4}$. **Exato**. Não dá para melhorar a regra sem saber mais.

**13.** Uma seguradora tem 10.000 clientes; cada um dá prejuízo médio de 300, com desvio 2.000. Quanto cobrar de cada para a chance de faltar dinheiro ser 1%? ($z = 2,33$)

> [!resposta] Ver a resolução
>
> Desvio da média: $\frac{2000}{100} = 20$.
>
> $300 + 2,33 \cdot 20 \approx 347$.
>
> Com 100 clientes, seriam $300 + 466$. Ser grande é o negócio.

**14.** Prove Markov: se $X \ge 0$, então $P(X \ge a) \le \dfrac{E(X)}{a}$.

> [!resposta] Ver a resolução
>
> Troque $X$ por algo menor: $Y = a$ quando $X \ge a$, e $0$ nos outros casos. $Y \le X$.
>
> $E(Y) = a\,P(X \ge a) \le E(X)$. Divida por $a$.

**15.** Ponha $(X - \mu)^2$ em Markov e obtenha Chebyshev.

> [!resposta] Ver a resolução
>
> $P(|X - \mu| \ge k\sigma) = P\left((X - \mu)^2 \ge k^2\sigma^2\right) \le \frac{\sigma^2}{k^2\sigma^2} = \frac{1}{k^2}$

## Muito difícil

**16.** Uma ação sobe 50% ou cai 40%, meio a meio, todo ano. O ganho **médio** é positivo. O que acontece com quase todo mundo, em 100 anos?

> [!resposta] Ver a resolução
>
> Média: $0,5 \cdot 1,5 + 0,5 \cdot 0,6 = 1,05$ por ano.
>
> Mas o logaritmo cresce em média $\frac{\ln 1,5 + \ln 0,6}{2} = \frac{\ln 0,9}{2} \approx -0,053$.
>
> Pela lei dos grandes números, no log, quem fica acaba com cerca de $e^{-5,3} \approx 0,5\%$ do dinheiro.
>
> A média é puxada por uns poucos sortudos imensos. Quase todos **quebram**.

**17.** Mostre, com funções geradoras de momentos, por que a média padronizada de variáveis com média 0 e variância 1 tende à normal.

> [!resposta] Ver a resolução
>
> $M(t) = 1 + \frac{t^2}{2} + \cdots$ perto de 0.
>
> A soma dividida por $\sqrt{n}$ tem $\left[M\left(\frac{t}{\sqrt{n}}\right)\right]^n = \left(1 + \frac{t^2}{2n} + \cdots\right)^n \to e^{t^2/2}$.
>
> É a da normal padrão. Só a média e a variância sobreviveram: o resto da forma se apagou.

**18.** Estime $\displaystyle\int_0^1 x^2\,dx$ de dois jeitos com $n$ sorteios: (a) pontos no quadrado; (b) a média de $U^2$. Qual tem menos erro?

> [!resposta] Ver a resolução
>
> (a) É 0 ou 1 com $p = \frac{1}{3}$: variância $\frac{2}{9} \approx 0,222$.
>
> (b) $\text{Var}(U^2) = \frac{1}{5} - \frac{1}{9} = \frac{4}{45} \approx 0,089$.
>
> O (b): precisa de **2,5 vezes** menos sorteios para o mesmo erro. Jogar fora informação custa caro.

**19.** E a média de $\frac{U^2 + (1 - U)^2}{2}$, que usa cada sorteio duas vezes?

> [!resposta] Ver a resolução
>
> $\frac{U^2 + (1 - U)^2}{2} = U^2 - U + \frac{1}{2} = \left(U - \frac{1}{2}\right)^2 + \frac{1}{4}$.
>
> Variância: a de $\left(U - \frac{1}{2}\right)^2$, que é $\frac{1}{80} - \frac{1}{144} = \frac{1}{180}$.
>
> **16 vezes** menor que a do (b). Quando um lado erra para cima, o outro erra para baixo.

**20.** Uma moeda dá cara com chance 0,51. Quantos lançamentos são precisos para as caras serem maioria com 97,5% de certeza?

> [!resposta] Ver a resolução
>
> A fração de caras tem média 0,51 e desvio $\approx \frac{0,5}{\sqrt{n}}$.
>
> Precisa $\frac{0,01}{0,5/\sqrt{n}} \ge 1,96$: $\sqrt{n} \ge 98$.
>
> Cerca de **9.600**. Uma vantagem de 1% é invisível em 100 jogadas, e certa em 10 mil.

## Errou algum? Volte aqui

- **1, 2, 10, 11, 16 e 20:** [Lei dos grandes números](/conceitos/lei-dos-grandes-numeros)
- **3, 4, 8, 12, 14 e 15:** [Desigualdades de Markov e Chebyshev](/conceitos/desigualdades-de-markov-e-chebyshev)
- **5, 6, 7, 13 e 17:** [Teorema central do limite](/conceitos/teorema-central-do-limite)
- **9, 18 e 19:** [Simulação de Monte Carlo](/conceitos/simulacao-de-monte-carlo)
