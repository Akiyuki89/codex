> [!analogia] A gangorra
>
> Ponha cada resultado na sua casa da régua, com um peso igual à chance dele. O ponto em que a gangorra fica parada é o **valor esperado**. Pesos perto do apoio: pouca variância, gangorra calma. Pesos nas pontas: muita variância, qualquer empurrão a faz balançar forte.

## Fácil

**1.** $X$ vale 0 ou 10, meio a meio. Qual é $E(X)$?

> [!resposta] Ver a resolução
>
> $\frac{0 + 10}{2} = 5$. Ela nunca vale 5: é a média de muitas vezes.

**2.** Um dado comum: qual o valor esperado?

> [!resposta] Ver a resolução
>
> $\frac{1 + 2 + 3 + 4 + 5 + 6}{6} = 3,5$

**3.** $E(X) = 7$. Quanto é $E(X + 3)$? E $E(2X)$?

> [!resposta] Ver a resolução
>
> **10** e **14**.

**4.** $\text{Var}(X) = 4$. Quanto é $\text{Var}(X + 100)$?

> [!resposta] Ver a resolução
>
> **4**: empurrar tudo não espalha nada.

**5.** $\text{Var}(X) = 4$. Quanto é $\text{Var}(3X)$?

> [!resposta] Ver a resolução
>
> $3^2 \cdot 4 = 36$

## Médio

**6.** $X$ vale 1, 2 ou 5, com chances 0,5, 0,3 e 0,2. Ache a média e a variância.

> [!resposta] Ver a resolução
>
> $E(X) = 0,5 + 0,6 + 1 = 2,1$.
>
> $E(X^2) = 0,5 + 1,2 + 5 = 6,7$.
>
> $6,7 - 4,41 = 2,29$

**7.** Uma rifa de R\$ 5 tem 1.000 números e um prêmio de R\$ 3.000. Qual o ganho esperado?

> [!resposta] Ver a resolução
>
> $\frac{3000}{1000} - 5 = -2$. Perde-se, em média, R\$ 2 por número.

**8.** Calcule a variância de um dado comum.

> [!resposta] Ver a resolução
>
> $E(X^2) = \frac{1 + 4 + 9 + 16 + 25 + 36}{6} = \frac{91}{6}$.
>
> $\frac{91}{6} - 3,5^2 = \frac{35}{12} \approx 2,92$

**9.** $X$ e $Y$ são independentes, com variâncias 9 e 16. Ache o desvio de $X + Y$ e o de $X - Y$.

> [!resposta] Ver a resolução
>
> As variâncias **somam** nos dois casos: 25.
>
> Desvio **5** em ambos.

**10.** $f(x) = 2x$ em $[0, 1]$. Ache a média e a variância.

> [!resposta] Ver a resolução
>
> $E(X) = \int_0^1 2x^2\,dx = \frac{2}{3}$. $E(X^2) = \int_0^1 2x^3\,dx = \frac{1}{2}$.
>
> $\frac{1}{2} - \frac{4}{9} = \frac{1}{18}$

## Difícil

**11.** Um seguro de celular custa R\$ 200. A chance de quebra é 5%, com conserto de R\$ 1.500. Compare com o gasto esperado sem seguro. Então ninguém deveria fazer seguro?

> [!resposta] Ver a resolução
>
> Sem seguro: $0,05 \cdot 1500 = 75$. A empresa ganha 125 em média.
>
> Mas o seguro também tira a **variância**. Se 1.500 de uma vez derrubam você, pode valer. Média não é tudo.

**12.** Dez pessoas jogam os chapéus para o alto e cada uma pega um ao acaso. Quantas, em média, pegam o próprio?

> [!resposta] Ver a resolução
>
> Cada pessoa tem chance $\frac{1}{10}$. Some as dez: $10 \cdot \frac{1}{10} = 1$.
>
> Elas não são independentes, e não importa: a esperança soma **sempre**.

**13.** Que número $c$ faz $E[(X - c)^2]$ ser o menor?

> [!resposta] Ver a resolução
>
> $E[(X - c)^2] = \text{Var}(X) + (E(X) - c)^2$.
>
> O mínimo é em $c = E(X)$, e vale a variância. A média é o melhor palpite, se o erro custa ao quadrado.

**14.** Um álbum tem 6 figurinhas, igualmente comuns. Quantas comprar, em média, para completar?

> [!resposta] Ver a resolução
>
> Com $k$ já coladas, a chance de vir uma nova é $\frac{6 - k}{6}$, e a espera média, $\frac{6}{6 - k}$.
>
> $\frac{6}{6} + \frac{6}{5} + \frac{6}{4} + \frac{6}{3} + \frac{6}{2} + \frac{6}{1} = 14,7$

**15.** $M(t) = \dfrac{1}{1 - 2t}$ é uma função geradora de momentos. Ache a média e a variância.

> [!resposta] Ver a resolução
>
> $M'(t) = \frac{2}{(1 - 2t)^2}$: $M'(0) = 2$.
>
> $M''(t) = \frac{8}{(1 - 2t)^3}$: $M''(0) = 8$.
>
> Variância: $8 - 4 = 4$. (É a exponencial de média 2.)

## Muito difícil

**16.** Uma moeda é jogada até dar cara. Se a cara vem no lançamento $k$, você ganha $2^k$ reais. Quanto vale entrar no jogo?

> [!resposta] Ver a resolução
>
> $E = \frac{1}{2} \cdot 2 + \frac{1}{4} \cdot 4 + \frac{1}{8} \cdot 8 + \cdots = 1 + 1 + 1 + \cdots$: **infinito**.
>
> E ninguém pagaria R\$ 50 para jogar.
>
> Se a banca só tem R\$ 1 milhão, os prêmios param perto de $2^{20}$, e o jogo vale uns **R\$ 21**. É o paradoxo de São Petersburgo.

**17.** Você lança um dado e pode ficar com o valor em reais ou lançar de novo, uma vez, e aí é obrigado a aceitar. Qual a melhor regra e quanto vale o jogo? E com **três** lançamentos?

> [!resposta] Ver a resolução
>
> O segundo vale 3,5. Fique com 4, 5 ou 6.
>
> $\frac{1}{2} \cdot 5 + \frac{1}{2} \cdot 3,5 = 4,25$
>
> Com três: fique no primeiro só com 5 ou 6: $\frac{1}{3} \cdot 5,5 + \frac{2}{3} \cdot 4,25 \approx 4,67$. Resolve-se de trás para a frente.

**18.** Mostre que, se $X$ só vale $0, 1, 2, \dots$, então $E(X) = P(X \ge 1) + P(X \ge 2) + P(X \ge 3) + \cdots$. Use para a média do **menor** de dois dados.

> [!resposta] Ver a resolução
>
> O valor $k$ aparece nas $k$ primeiras parcelas: conta $k$ vezes a chance dele.
>
> $P(\text{menor} \ge k) = \left(\frac{7 - k}{6}\right)^2$.
>
> $\frac{36 + 25 + 16 + 9 + 4 + 1}{36} = \frac{91}{36} \approx 2,53$

**19.** Você tem uma moeda que dá cara em 60% das vezes e paga o dobro do que apostar. Que fração $f$ do dinheiro apostar a cada rodada, para crescer mais no **longo prazo**?

> [!resposta] Ver a resolução
>
> Depois de muitas rodadas, importa a média do logaritmo: $0,6\ln(1 + f) + 0,4\ln(1 - f)$.
>
> Derivada zero: $\frac{0,6}{1 + f} = \frac{0,4}{1 - f}$, $f = 0,2$.
>
> **20%**. Apostar tudo maximiza a média de uma rodada, e quebra você com certeza. É o critério de Kelly.

**20.** Com $X$ de média $\mu$ e desvio $\sigma$ pequeno, mostre que $E[g(X)] \approx g(\mu) + \frac{1}{2}g''(\mu)\sigma^2$. Um quadrado tem lado medido com média 10 e desvio 1. Qual a área média?

> [!resposta] Ver a resolução
>
> Taylor: $g(X) \approx g(\mu) + g'(\mu)(X - \mu) + \frac{1}{2}g''(\mu)(X - \mu)^2$.
>
> Tire a média: o termo do meio some, e o último vira $\frac{1}{2}g''\sigma^2$.
>
> $g = x^2$: $100 + 1 = 101$. A área da média não é a média da área.

## Errou algum? Volte aqui

- **1, 2, 7, 11, 14, 16 e 17:** [Valor esperado](/conceitos/valor-esperado)
- **3, 12 e 18:** [Propriedades do valor esperado](/conceitos/propriedades-do-valor-esperado)
- **13, 19 e 20:** [Esperança de uma função](/conceitos/esperanca-de-uma-funcao)
- **6, 8 e 10:** [Variância de uma variável aleatória](/conceitos/variancia-de-uma-variavel-aleatoria)
- **4, 5 e 9:** [Propriedades da variância](/conceitos/propriedades-da-variancia)
- **15:** [Função geradora de momentos](/conceitos/funcao-geradora-de-momentos)
