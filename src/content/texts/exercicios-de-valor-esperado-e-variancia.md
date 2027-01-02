> [!analogia] A gangorra
>
> Ponha cada resultado na sua casa da régua, com um peso igual à chance dele. O ponto em que a gangorra fica parada é o **valor esperado**. Pesos perto do apoio: pouca variância, gangorra calma. Pesos nas pontas: muita variância, qualquer empurrão a faz balançar forte.

## Um exercício feito do começo ao fim

Um jogo que não está na lista: **você lança um dado e ganha R\$ 9 se sair 6, R\$ 3 se sair 5, e perde R\$ 2 nos outros casos. Qual a média e qual o desvio?**

```conta
Média e espalhamento do ganho X
\tfrac{1}{6},\ \tfrac{1}{6},\ \tfrac{4}{6} | as chances de ganhar 9, ganhar 3 e perder 2
E(X) = \tfrac{9 + 3 - 8}{6} | valor vezes chance, somados; $4 \cdot (-2) = -8$
E(X) = \tfrac{4}{6} = \tfrac{2}{3} | você ganha, em média, 67 centavos por rodada
E(X^2) = \tfrac{81 + 9 + 4 \cdot 4}{6} = \tfrac{106}{6} | agora os **quadrados** vezes as chances
\text{Var}(X) = \tfrac{53}{3} - \tfrac{4}{9} = \tfrac{155}{9} | média dos quadrados menos o quadrado da média
\sigma = \sqrt{17,2} \approx 4,15 | a raiz volta para reais: o balanço é bem maior que a média
```

## Fácil

**1.** $X$ vale 0 ou 10, meio a meio. Qual é $E(X)$?

> [!resposta] Ver a resolução
>
> Cada valor entra com o peso da sua chance:
>
> $$
> E(X) = 0 \cdot \frac{1}{2} + 10 \cdot \frac{1}{2} = 5
> $$
>
> Ela nunca vale 5. Esse é o valor médio de muitas repetições.

**2.** Um dado comum: qual o valor esperado?

> [!resposta] Ver a resolução
>
> As seis faces têm peso $\frac{1}{6}$. Some tudo e divida:
>
> $$
> \frac{1 + 2 + 3 + 4 + 5 + 6}{6} = \frac{21}{6} = 3,5
> $$
>
> Confira pela simetria: o ponto do meio entre 1 e 6 é 3,5.

**3.** $E(X) = 7$. Quanto é $E(X + 3)$? E $E(2X)$?

> [!resposta] Ver a resolução
>
> Somar 3 a todos os resultados empurra a média junto: $7 + 3 = 10$.
>
> Dobrar todos os resultados dobra a média: $2 \cdot 7 = 14$.
>
> Teste com $X$ valendo 6 ou 8: $X + 3$ é 9 ou 11, média 10. $2X$ é 12 ou 16, média 14.

**4.** $\text{Var}(X) = 4$. Quanto é $\text{Var}(X + 100)$?

> [!resposta] Ver a resolução
>
> Variância mede a distância até a média. Some 100 a tudo: os valores andam 100, a média anda 100, e as distâncias ficam iguais.
>
> $$
> \text{Var}(X + 100) = \text{Var}(X) = 4
> $$

**5.** $\text{Var}(X) = 4$. Quanto é $\text{Var}(3X)$?

> [!resposta] Ver a resolução
>
> Triplicar os valores triplica as distâncias até a média. A variância usa a distância ao **quadrado**, e por isso cresce $3^2 = 9$ vezes:
>
> $$
> \text{Var}(3X) = 9 \cdot 4 = 36
> $$
>
> O desvio foi de 2 para 6: triplicou, como esperado.

## Médio

**6.** $X$ vale 1, 2 ou 5, com chances 0,5, 0,3 e 0,2. Ache a média e a variância.

> [!resposta] Ver a resolução
>
> **Média:** valor vezes chance. $1 \cdot 0,5 + 2 \cdot 0,3 + 5 \cdot 0,2 = 0,5 + 0,6 + 1 = 2,1$.
>
> **Média dos quadrados:** $1 \cdot 0,5 + 4 \cdot 0,3 + 25 \cdot 0,2 = 0,5 + 1,2 + 5 = 6,7$.
>
> $$
> \text{Var}(X) = 6,7 - 2,1^2 = 6,7 - 4,41 = 2,29
> $$

**7.** Uma rifa de R\$ 5 tem 1.000 números e um prêmio de R\$ 3.000. Qual o ganho esperado?

> [!resposta] Ver a resolução
>
> Seu número ganha com chance $\frac{1}{1000}$. O prêmio médio é $3000 \cdot \frac{1}{1000} = 3$ reais.
>
> Você pagou 5, sempre:
>
> $$
> 3 - 5 = -2
> $$
>
> Perde-se, em média, R\$ 2 por número. Confira pelo lado de quem vende: entram $5000$, saem $3000$, sobram $2000$ em 1.000 números.

**8.** Calcule a variância de um dado comum.

> [!resposta] Ver a resolução
>
> A média é $3,5$. Falta a média dos quadrados:
>
> $$
> \frac{1 + 4 + 9 + 16 + 25 + 36}{6} = \frac{91}{6}
> $$
>
> Tire o quadrado da média, $3,5^2 = \frac{49}{4}$. Com denominador 12: $\frac{182}{12} - \frac{147}{12} = \frac{35}{12} \approx 2,92$.
>
> O desvio é $\sqrt{2,92} \approx 1,7$.

**9.** $X$ e $Y$ são independentes, com variâncias 9 e 16. Ache o desvio de $X + Y$ e o de $X - Y$.

> [!resposta] Ver a resolução
>
> Com independência, as variâncias **somam**: $9 + 16 = 25$.
>
> Na diferença também. $-Y$ tem variância $(-1)^2 \cdot 16 = 16$: trocar o sinal não diminui o espalhamento.
>
> Desvio $\sqrt{25} = 5$ nos dois casos. Os desvios, 3 e 4, não somam 7.

**10.** $f(x) = 2x$ em $[0, 1]$. Ache a média e a variância.

> [!resposta] Ver a resolução
>
> **Média:** valor vezes densidade, somado pela integral.
>
> $$
> E(X) = \int_0^1 x \cdot 2x\,dx = \left[\frac{2x^3}{3}\right]_0^1 = \frac{2}{3}
> $$
>
> **Média dos quadrados:**
>
> $$
> E(X^2) = \int_0^1 x^2 \cdot 2x\,dx = \left[\frac{x^4}{2}\right]_0^1 = \frac{1}{2}
> $$
>
> **Variância:** $\frac{1}{2} - \left(\frac{2}{3}\right)^2 = \frac{9}{18} - \frac{8}{18} = \frac{1}{18}$.

## Difícil

**11.** Um seguro de celular custa R\$ 200. A chance de quebra é 5%, com conserto de R\$ 1.500. Compare com o gasto esperado sem seguro. Então ninguém deveria fazer seguro?

> [!resposta] Ver a resolução
>
> **Sem seguro**, o gasto é 1.500 com chance 5% e zero no resto: $0,05 \cdot 1500 = 75$ reais em média.
>
> **Com seguro**, são 200, sempre. A diferença, $200 - 75 = 125$, é o que a empresa ganha em média.
>
> Só pela média, não vale. Mas o seguro também zera a **variância**: troca um susto de 1.500 por uma conta fixa.
>
> Se 1.500 de uma vez derrubam você, pode valer. Se não, guarde o dinheiro. Média não é tudo.

**12.** Dez pessoas jogam os chapéus para o alto e cada uma pega um ao acaso. Quantas, em média, pegam o próprio?

> [!resposta] Ver a resolução
>
> Conte com marcadores. $I_1$ vale 1 se a pessoa 1 pegou o próprio chapéu, e 0 se não. O total é $I_1 + I_2 + \cdots + I_{10}$.
>
> A média de cada marcador é a chance de ele valer 1: $\frac{1}{10}$.
>
> $$
> 10 \cdot \frac{1}{10} = 1
> $$
>
> Os marcadores não são independentes, e não importa: a esperança soma **sempre**.
>
> Confira com 2 pessoas: ou as duas acertam, ou nenhuma. Média $\frac{2 + 0}{2} = 1$.

**13.** Que número $c$ faz $E[(X - c)^2]$ ser o menor?

> [!resposta] Ver a resolução
>
> Chame $\mu = E(X)$ e escreva $X - c = (X - \mu) + (\mu - c)$. Abra o quadrado e tire a média:
>
> $$
> E[(X - \mu)^2] + 2(\mu - c)E(X - \mu) + (\mu - c)^2
> $$
>
> O primeiro é a variância. O do meio é zero, porque $E(X - \mu) = \mu - \mu = 0$. Sobra:
>
> $$
> \text{Var}(X) + (\mu - c)^2
> $$
>
> Um quadrado nunca é negativo. O menor valor vem com $c = \mu$: a **média**. O mínimo é a variância.
>
> A média é o melhor palpite, se o erro custa ao quadrado.

**14.** Um álbum tem 6 figurinhas, igualmente comuns. Quantas comprar, em média, para completar?

> [!resposta] Ver a resolução
>
> Divida em etapas. Com $k$ figuras já coladas, faltam $6 - k$, e a chance de a próxima ser nova é $\frac{6 - k}{6}$.
>
> Esperar algo de chance $p$ leva $\frac{1}{p}$ tentativas em média: aqui, $\frac{6}{6 - k}$.
>
> Some as etapas, de $k = 0$ a $5$:
>
> $$
> 1 + 1,2 + 1,5 + 2 + 3 + 6 = 14,7
> $$
>
> A última figurinha, sozinha, custa 6 compras.

**15.** $M(t) = \dfrac{1}{1 - 2t}$ é uma função geradora de momentos. Ache a média e a variância.

> [!resposta] Ver a resolução
>
> A derivada primeira, no zero, dá $E(X)$. A segunda dá $E(X^2)$. Escreva $M = (1 - 2t)^{-1}$.
>
> **Primeira:** $-1 \cdot (1 - 2t)^{-2} \cdot (-2) = \frac{2}{(1 - 2t)^2}$. Em $t = 0$: $E(X) = 2$.
>
> **Segunda:** $2 \cdot (-2)(1 - 2t)^{-3} \cdot (-2) = \frac{8}{(1 - 2t)^3}$. Em $t = 0$: $E(X^2) = 8$.
>
> $$
> \text{Var}(X) = 8 - 2^2 = 4
> $$
>
> É a exponencial de média 2, que tem mesmo desvio igual à média.

## Muito difícil

**16.** Uma moeda é jogada até dar cara. Se a cara vem no lançamento $k$, você ganha $2^k$ reais. Quanto vale entrar no jogo?

> [!resposta] Ver a resolução
>
> A cara vem no lançamento $k$ com chance $\frac{1}{2^k}$ e paga $2^k$. Cada parcela da média vale 1:
>
> $$
> E = \frac{2}{2} + \frac{4}{4} + \frac{8}{8} + \cdots = 1 + 1 + 1 + \cdots
> $$
>
> **Infinito.** E ninguém pagaria R\$ 50 para jogar: metade das vezes o prêmio é R\$ 2.
>
> **Com uma banca real**, de R\$ 1 milhão: os prêmios crescem até perto de $2^{20} \approx 1$ milhão e param. As 19 primeiras parcelas valem 1 cada. As outras, com prêmio travado em 1 milhão, somam $\frac{1.000.000}{2^{19}} \approx 1,9$.
>
> Total: uns **R\$ 21**. É o paradoxo de São Petersburgo: o infinito morava em prêmios que ninguém tem para pagar.

**17.** Você lança um dado e pode ficar com o valor em reais ou lançar de novo, uma vez, e aí é obrigado a aceitar. Qual a melhor regra e quanto vale o jogo? E com **três** lançamentos?

> [!resposta] Ver a resolução
>
> Resolva de trás para a frente.
>
> **O último lançamento** vale $3,5$ em média, e você é obrigado a aceitar.
>
> **Com dois:** fique se o primeiro passar de $3,5$, isto é, com 4, 5 ou 6. Metade das vezes você fica, com média 5. Na outra metade, lança e espera $3,5$:
>
> $$
> \frac{1}{2} \cdot 5 + \frac{1}{2} \cdot 3,5 = 4,25
> $$
>
> **Com três:** recusar o primeiro agora vale $4,25$. Fique só com 5 ou 6 ($\frac{1}{3}$, média $5,5$):
>
> $$
> \frac{1}{3} \cdot 5,5 + \frac{2}{3} \cdot 4,25 = \frac{14}{3} \approx 4,67
> $$
>
> Quanto mais chances restam, mais exigente você pode ser.

**18.** Mostre que, se $X$ só vale $0, 1, 2, \dots$, então $E(X) = P(X \ge 1) + P(X \ge 2) + P(X \ge 3) + \cdots$. Use para a média do **menor** de dois dados.

> [!resposta] Ver a resolução
>
> Escreva cada chance como linha, com $p_k = P(X = k)$:
>
> $P(X \ge 1) = p_1 + p_2 + p_3 + \cdots$
>
> $P(X \ge 2) = p_2 + p_3 + \cdots$
>
> $P(X \ge 3) = p_3 + \cdots$
>
> Some pelas colunas: $p_1$ aparece 1 vez, $p_2$ aparece 2, $p_3$ aparece 3. Dá $1p_1 + 2p_2 + 3p_3 + \cdots = E(X)$.
>
> **O menor de dois dados.** Ele é pelo menos $k$ se os dois são: cada um tem $7 - k$ valores bons, e a chance é $\left(\frac{7 - k}{6}\right)^2$.
>
> $$
> \frac{36 + 25 + 16 + 9 + 4 + 1}{36} = \frac{91}{36} \approx 2,53
> $$

**19.** Você tem uma moeda que dá cara em 60% das vezes e paga o dobro do que apostar. Que fração $f$ do dinheiro apostar a cada rodada, para crescer mais no **longo prazo**?

> [!resposta] Ver a resolução
>
> Ganhar multiplica seu dinheiro por $1 + f$; perder, por $1 - f$. Em muitas rodadas os fatores se **multiplicam**, e o logaritmo troca isso por soma. Maximize a média do logaritmo:
>
> $$
> g(f) = 0,6\ln(1 + f) + 0,4\ln(1 - f)
> $$
>
> Derive e iguale a zero. A derivada de $\ln(1 - f)$ é $-\frac{1}{1 - f}$:
>
> $$
> \frac{0,6}{1 + f} = \frac{0,4}{1 - f}
> $$
>
> Multiplique em cruz: $0,6 - 0,6f = 0,4 + 0,4f$. Então $0,2 = f$.
>
> **20%** do dinheiro por rodada. Cada rodada rende, no longo prazo, $e^{g(0,2)} \approx 1,02$: uns 2%.
>
> Apostar tudo maximiza a média de uma rodada, mas a primeira derrota zera você. É o critério de Kelly.

**20.** Com $X$ de média $\mu$ e desvio $\sigma$ pequeno, mostre que $E[g(X)] \approx g(\mu) + \frac{1}{2}g''(\mu)\sigma^2$. Um quadrado tem lado medido com média 10 e desvio 1. Qual a área média?

> [!resposta] Ver a resolução
>
> Perto de $\mu$, troque $g$ pela parábola de Taylor:
>
> $$
> g(\mu) + g'(\mu)(X - \mu) + \frac{1}{2}g''(\mu)(X - \mu)^2
> $$
>
> Tire a média de cada parte. A primeira é um número: fica. A segunda some, porque $E(X - \mu) = 0$. Na terceira, $E[(X - \mu)^2] = \sigma^2$:
>
> $$
> E[g(X)] \approx g(\mu) + \frac{1}{2}g''(\mu)\sigma^2
> $$
>
> **O quadrado.** $g(x) = x^2$, com $g'' = 2$. $\ 10^2 + \frac{1}{2} \cdot 2 \cdot 1 = 101$.
>
> Confira: $E(X^2) = \text{Var}(X) + E(X)^2 = 1 + 100$. Exato, porque $g$ já é uma parábola.
>
> A área da média (100) não é a média da área (101).

## Errou algum? Volte aqui

- **1, 2, 7, 11, 14, 16 e 17:** [Valor esperado](/conceitos/valor-esperado)
- **3, 12 e 18:** [Propriedades do valor esperado](/conceitos/propriedades-do-valor-esperado)
- **13, 19 e 20:** [Esperança de uma função](/conceitos/esperanca-de-uma-funcao)
- **6, 8 e 10:** [Variância de uma variável aleatória](/conceitos/variancia-de-uma-variavel-aleatoria)
- **4, 5 e 9:** [Propriedades da variância](/conceitos/propriedades-da-variancia)
- **15:** [Função geradora de momentos](/conceitos/funcao-geradora-de-momentos)
