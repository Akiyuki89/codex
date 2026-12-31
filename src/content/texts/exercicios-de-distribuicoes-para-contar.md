> [!analogia] A barraca de argolas
>
> Na festa junina, dá para fazer três perguntas. “Em 10 argolas, quantas acerto?”: **binomial**. “Quantas jogo até acertar a primeira?”: **geométrica**. “Quantas pessoas chegam à barraca em uma hora?”: **Poisson**. A barraca é a mesma. Quem manda na fórmula é a pergunta.

## Fácil

**1.** Um pênalti tem 80% de chance de gol. $X = 1$ se for gol. Média e variância?

> [!resposta] Ver a resolução
>
> Bernoulli: média $0,8$ e variância $0,8 \cdot 0,2 = 0,16$.

**2.** Em 3 moedas, qual a chance de exatamente 2 caras?

> [!resposta] Ver a resolução
>
> $\binom{3}{2}\frac{1}{8} = \frac{3}{8}$

**3.** Em 50 tentativas com $p = 0,2$, quantos acertos em média?

> [!resposta] Ver a resolução
>
> $np = 10$

**4.** Com $p = \frac{1}{4}$, quantas tentativas em média até o primeiro acerto?

> [!resposta] Ver a resolução
>
> $\frac{1}{p} = 4$

**5.** Chegam 3 clientes por minuto, em média (Poisson). Qual a variância?

> [!resposta] Ver a resolução
>
> Na Poisson, a variância é igual à média: **3**.

## Médio

**6.** Uma prova tem 5 questões de 4 alternativas. No chute, qual a chance de acertar exatamente 2?

> [!resposta] Ver a resolução
>
> $\binom{5}{2}\left(\frac{1}{4}\right)^2\left(\frac{3}{4}\right)^3 = 10 \cdot \frac{27}{1024} \approx 26,4\%$

**7.** Um botão funciona com chance 0,7 em cada aperto. Chance de só funcionar no terceiro?

> [!resposta] Ver a resolução
>
> $0,3^2 \cdot 0,7 = 0,063$

**8.** Uma central recebe 4 ligações por hora, em média. Chance de receber exatamente 2 em uma hora?

> [!resposta] Ver a resolução
>
> $e^{-4} \cdot \frac{4^2}{2!} = 8e^{-4} \approx 14,7\%$

**9.** Uma caixa tem 10 ovos, 3 deles quebrados. Pegando 2, chance de os dois estarem bons?

> [!resposta] Ver a resolução
>
> Sem devolver: $\frac{\binom{7}{2}}{\binom{10}{2}} = \frac{21}{45} = \frac{7}{15}$

**10.** Uma vendedora fecha 1 em cada 5 visitas. Quantas visitas, em média, para fechar 3 vendas?

> [!resposta] Ver a resolução
>
> Binomial negativa: $\frac{r}{p} = \frac{3}{0,2} = 15$

## Difícil

**11.** Ainda na central com 4 por hora: chance de passar **meia hora** sem ligação? E de ter pelo menos 2 em uma hora?

> [!resposta] Ver a resolução
>
> Meia hora: $\lambda = 2$, $e^{-2} \approx 13,5\%$.
>
> Pelo menos 2: $1 - e^{-4}(1 + 4) \approx 90,8\%$.

**12.** Um avião tem 100 lugares, e vende 102 passagens. Cada um falta com chance 5%. Chance de sobrar gente sem lugar?

> [!resposta] Ver a resolução
>
> Faltas: binomial com $n = 102$ e $p = 0,05$. Problema se faltarem 0 ou 1.
>
> $0,95^{102} + 102 \cdot 0,05 \cdot 0,95^{101} \approx 0,0053 + 0,0287$
>
> Cerca de **3,4%**.

**13.** Uma binomial tem média 12 e variância 3. Ache $n$ e $p$.

> [!resposta] Ver a resolução
>
> $np = 12$ e $np(1 - p) = 3$: $1 - p = \frac{1}{4}$, $p = \frac{3}{4}$.
>
> $n = 16$

**14.** Um dado é lançado 5 vezes. Chance de sair dois 1, dois 2 e outra coisa?

> [!resposta] Ver a resolução
>
> $\frac{5!}{2!\,2!\,1!} \cdot \left(\frac{1}{6}\right)^2\left(\frac{1}{6}\right)^2 \cdot \frac{4}{6} = 30 \cdot \frac{4}{7776} = \frac{5}{324} \approx 1,5\%$

**15.** Em uma lagoa, marcaram 50 peixes. Depois, em 40 pescados, 8 tinham marca. Estime o total. Que distribuição tem o número de marcados?

> [!resposta] Ver a resolução
>
> Hipergeométrica: média $40 \cdot \frac{50}{N}$.
>
> Iguale a 8: $N = \frac{2000}{8} = 250$.

## Muito difícil

**16.** Um erro raro acontece 1 vez em 10 mil páginas. Em 20 mil páginas, compare a chance de **nenhum** erro pela binomial e pela Poisson. Por que combinam?

> [!resposta] Ver a resolução
>
> Binomial: $(1 - 0,0001)^{20000} \approx 0,1353$. Poisson com $\lambda = 2$: $e^{-2} \approx 0,1353$.
>
> Porque $\left(1 - \frac{\lambda}{n}\right)^n \to e^{-\lambda}$. Muitas tentativas e chance pequena: só o produto importa.

**17.** Qual o valor **mais provável** de uma binomial com $n = 20$ e $p = 0,3$? Ache pela razão entre vizinhos.

> [!resposta] Ver a resolução
>
> $\frac{P(k)}{P(k - 1)} = \frac{(n - k + 1)p}{k(1 - p)}$. Cresce enquanto passa de 1: $k < (n + 1)p = 6,3$.
>
> $k = 6$.

**18.** Para achar quem tem uma doença rara (1%), misturam o sangue de 10 pessoas e testam a mistura; se der positivo, testam as 10. Quantos testes por pessoa, em média?

> [!resposta] Ver a resolução
>
> Mistura limpa: $0,99^{10} \approx 0,904$.
>
> Média por grupo: $1 + 10(1 - 0,904) \approx 1,96$. Por pessoa: cerca de **0,2**.
>
> Cinco vezes menos testes. Usaram essa ideia em guerras e em pandemias.

**19.** $X$ e $Y$ são Poisson independentes, de médias 2 e 3. Sabendo que $X + Y = 10$, qual a distribuição de $X$?

> [!resposta] Ver a resolução
>
> $\frac{e^{-2}\frac{2^k}{k!} \cdot e^{-3}\frac{3^{10 - k}}{(10 - k)!}}{e^{-5}\frac{5^{10}}{10!}} = \binom{10}{k}\left(\frac{2}{5}\right)^k\left(\frac{3}{5}\right)^{10 - k}$.
>
> **Binomial** com $n = 10$ e $p = \frac{2}{5}$: sabendo que chegaram 10, cada um veio de $X$ com chance $\frac{2}{5}$.

**20.** Em uma Poisson de média $\lambda$, qual a chance de o resultado ser **par**?

> [!resposta] Ver a resolução
>
> $e^{-\lambda}\left(1 + \frac{\lambda^2}{2!} + \frac{\lambda^4}{4!} + \cdots\right)$.
>
> A soma dos termos pares de $e^{\lambda}$ é $\frac{e^{\lambda} + e^{-\lambda}}{2}$.
>
> $\frac{1 + e^{-2\lambda}}{2}$: sempre um pouco **mais** de metade.

## Errou algum? Volte aqui

- **1:** [Distribuição de Bernoulli](/conceitos/distribuicao-de-bernoulli)
- **2, 3, 6, 12, 13, 17 e 18:** [Distribuição binomial](/conceitos/distribuicao-binomial)
- **4 e 7:** [Distribuição geométrica](/conceitos/distribuicao-geometrica)
- **5, 8, 11, 16, 19 e 20:** [Distribuição de Poisson](/conceitos/distribuicao-de-poisson)
- **9 e 15:** [Distribuição hipergeométrica](/conceitos/distribuicao-hipergeometrica)
- **10:** [Distribuição binomial negativa](/conceitos/distribuicao-binomial-negativa)
- **14:** [Distribuição multinomial](/conceitos/distribuicao-multinomial)
