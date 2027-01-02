> [!analogia] A barraca de argolas
>
> Na festa junina, dá para fazer três perguntas. “Em 10 argolas, quantas acerto?”: **binomial**. “Quantas jogo até acertar a primeira?”: **geométrica**. “Quantas pessoas chegam à barraca em uma hora?”: **Poisson**. A barraca é a mesma. Quem manda na fórmula é a pergunta.

## Um exercício feito do começo ao fim

Uma pergunta que não está na lista: **uma jogadora acerta 90% dos lances livres. Em 4 lances, qual a chance de acertar pelo menos 3?** Os lances não influenciam uns aos outros.

```conta
Reconhecer a binomial e contar os jeitos
n = 4,\quad p = 0,9 | número fixo de tentativas, mesma chance, sem influência: binomial
P(4) = 0,9^4 = 0,6561 | os quatro certos: um jeito só
0,9^3 \cdot 0,1 = 0,0729 | três certos e um erro, em **uma** ordem fixa
\binom{4}{3} = 4 | o erro pode cair em qualquer dos 4 lances
P(3) = 4 \cdot 0,0729 = 0,2916 | some as 4 ordens, todas iguais
P(X \ge 3) = 0,6561 + 0,2916 = 0,9477 | “pelo menos 3” junta 3 e 4: cerca de **95%**
```

## Fácil

**1.** Um pênalti tem 80% de chance de gol. $X = 1$ se for gol. Média e variância?

> [!resposta] Ver a resolução
>
> Uma tentativa só, com 1 ou 0: é a Bernoulli.
>
> **Média:** $1 \cdot 0,8 + 0 \cdot 0,2 = 0,8$.
>
> **Variância:** $E(X^2)$ também é $0,8$, porque $1^2 = 1$ e $0^2 = 0$.
>
> $$
> 0,8 - 0,8^2 = 0,8(1 - 0,8) = 0,16
> $$

**2.** Em 3 moedas, qual a chance de exatamente 2 caras?

> [!resposta] Ver a resolução
>
> Uma ordem fixa, como CCK, tem chance $\left(\frac{1}{2}\right)^3 = \frac{1}{8}$. A coroa pode estar em 3 lugares: $\binom{3}{2} = 3$.
>
> $$
> 3 \cdot \frac{1}{8} = \frac{3}{8}
> $$
>
> Confira: CCK, CKC e KCC, em 8 resultados.

**3.** Em 50 tentativas com $p = 0,2$, quantos acertos em média?

> [!resposta] Ver a resolução
>
> Cada tentativa soma, em média, $0,2$ acerto. São 50:
>
> $$
> np = 50 \cdot 0,2 = 10
> $$

**4.** Com $p = \frac{1}{4}$, quantas tentativas em média até o primeiro acerto?

> [!resposta] Ver a resolução
>
> Espera até o primeiro acerto é a geométrica, com média $\frac{1}{p}$:
>
> $$
> \frac{1}{1/4} = 4
> $$
>
> De onde vem: em 4 tentativas cabe, em média, 1 acerto. Então se gastam 4 por acerto.

**5.** Chegam 3 clientes por minuto, em média (Poisson). Qual a variância?

> [!resposta] Ver a resolução
>
> Poisson é a contagem de muitas chances pequenas. Na binomial, a variância é $np(1 - p)$. Com $p$ quase zero, $1 - p$ é quase 1, e sobra $np$, que é a média.
>
> Variância **3**. O desvio é $\sqrt{3} \approx 1,7$ cliente.

## Médio

**6.** Uma prova tem 5 questões de 4 alternativas. No chute, qual a chance de acertar exatamente 2?

> [!resposta] Ver a resolução
>
> No chute, $p = \frac{1}{4}$. Uma ordem com 2 acertos e 3 erros:
>
> $$
> \left(\frac{1}{4}\right)^2\left(\frac{3}{4}\right)^3 = \frac{27}{1024}
> $$
>
> Quantas ordens: $\binom{5}{2} = 10$.
>
> Junte: $\frac{270}{1024} \approx 26,4\%$.

**7.** Um botão funciona com chance 0,7 em cada aperto. Chance de só funcionar no terceiro?

> [!resposta] Ver a resolução
>
> Para o terceiro aperto ser o primeiro que funciona, os dois primeiros têm de falhar. Falhar tem chance $1 - 0,7 = 0,3$.
>
> $$
> 0,3 \cdot 0,3 \cdot 0,7 = 0,063
> $$
>
> Aqui há uma ordem só, e por isso nenhum $\binom{n}{k}$ na frente.

**8.** Uma central recebe 4 ligações por hora, em média. Chance de receber exatamente 2 em uma hora?

> [!resposta] Ver a resolução
>
> Chegadas ao acaso, com média conhecida: Poisson com $\lambda = 4$.
>
> $$
> P(2) = e^{-4} \cdot \frac{4^2}{2!} = e^{-4} \cdot \frac{16}{2} = 8e^{-4}
> $$
>
> $e^{-4} \approx 0,0183$, e $8 \cdot 0,0183 \approx 14,7\%$.

**9.** Uma caixa tem 10 ovos, 3 deles quebrados. Pegando 2, chance de os dois estarem bons?

> [!resposta] Ver a resolução
>
> Tirar sem devolver é a hipergeométrica: conte grupos. Há 7 bons.
>
> Duplas boas: $\binom{7}{2} = 21$. Duplas ao todo: $\binom{10}{2} = 45$.
>
> $$
> \frac{21}{45} = \frac{7}{15} \approx 47\%
> $$
>
> Confira um por um: $\frac{7}{10} \cdot \frac{6}{9} = \frac{42}{90} = \frac{7}{15}$.

**10.** Uma vendedora fecha 1 em cada 5 visitas. Quantas visitas, em média, para fechar 3 vendas?

> [!resposta] Ver a resolução
>
> Cada venda é uma espera com $p = \frac{1}{5} = 0,2$: em média, $\frac{1}{0,2} = 5$ visitas.
>
> Três vendas são três esperas em fila, e as médias somam:
>
> $$
> \frac{3}{0,2} = 15
> $$
>
> É a binomial negativa.

## Difícil

**11.** Ainda na central com 4 por hora: chance de passar **meia hora** sem ligação? E de ter pelo menos 2 em uma hora?

> [!resposta] Ver a resolução
>
> **Meia hora.** A média acompanha o tempo: $4 \cdot \frac{1}{2} = 2$. Com $k = 0$:
>
> $$
> e^{-2} \cdot \frac{2^0}{0!} = e^{-2} \approx 13,5\%
> $$
>
> **Pelo menos 2 em uma hora.** Conte o contrário, 0 ou 1, com $\lambda = 4$:
>
> $P(0) = e^{-4}$ e $P(1) = 4e^{-4}$, juntos $5e^{-4} \approx 0,092$.
>
> $$
> 1 - 0,092 = 0,908
> $$

**12.** Um avião tem 100 lugares, e vende 102 passagens. Cada um falta com chance 5%. Chance de sobrar gente sem lugar?

> [!resposta] Ver a resolução
>
> Conte as **faltas**: são 102 pessoas, cada uma falta com chance $0,05$. Binomial com $n = 102$.
>
> Sobra gente se aparecerem 101 ou 102, isto é, se faltarem 1 ou 0.
>
> **Nenhuma falta:** $0,95^{102} \approx 0,0053$.
>
> **Uma falta**, que pode ser de qualquer um: $102 \cdot 0,05 \cdot 0,95^{101} \approx 0,0287$.
>
> $$
> 0,0053 + 0,0287 = 0,034
> $$
>
> Cerca de **3,4%** dos voos. Em média faltam 5 pessoas, e por isso a empresa arrisca.

**13.** Uma binomial tem média 12 e variância 3. Ache $n$ e $p$.

> [!resposta] Ver a resolução
>
> Escreva as duas fórmulas: $np = 12$ e $np(1 - p) = 3$.
>
> Ponha a primeira dentro da segunda: $12(1 - p) = 3$. Então $1 - p = \frac{3}{12} = \frac{1}{4}$ e $p = \frac{3}{4}$.
>
> Volte à média: $n \cdot \frac{3}{4} = 12$, e $n = 16$.
>
> Prova real: $16 \cdot \frac{3}{4} \cdot \frac{1}{4} = 3$.

**14.** Um dado é lançado 5 vezes. Chance de sair dois 1, dois 2 e outra coisa?

> [!resposta] Ver a resolução
>
> São três tipos: “1”, com $\frac{1}{6}$; “2”, com $\frac{1}{6}$; e “outra coisa”, com $\frac{4}{6}$. É a multinomial.
>
> **Uma ordem fixa:** $\frac{1}{6} \cdot \frac{1}{6} \cdot \frac{1}{6} \cdot \frac{1}{6} \cdot \frac{4}{6} = \frac{4}{7776}$.
>
> **Quantas ordens:** as de 5 lugares com dois pares repetidos, $\frac{5!}{2!\,2!\,1!} = \frac{120}{4} = 30$.
>
> $$
> 30 \cdot \frac{4}{7776} = \frac{120}{7776} = \frac{5}{324}
> $$
>
> Cerca de $1,5\%$.

**15.** Em uma lagoa, marcaram 50 peixes. Depois, em 40 pescados, 8 tinham marca. Estime o total. Que distribuição tem o número de marcados?

> [!resposta] Ver a resolução
>
> Dos $N$ peixes, 50 têm marca. Pescar 40 sem devolver e contar os marcados é a **hipergeométrica**.
>
> Na média, a amostra repete a proporção da lagoa: $40 \cdot \frac{50}{N}$.
>
> Iguale ao que se viu:
>
> $$
> \frac{2000}{N} = 8
> $$
>
> $N = \frac{2000}{8} = 250$ peixes, mais ou menos.
>
> Confira: $\frac{8}{40} = 20\%$ com marca na amostra, e $\frac{50}{250} = 20\%$ na lagoa.

## Muito difícil

**16.** Um erro raro acontece 1 vez em 10 mil páginas. Em 20 mil páginas, compare a chance de **nenhum** erro pela binomial e pela Poisson. Por que combinam?

> [!resposta] Ver a resolução
>
> **Binomial:** nenhuma das 20 mil páginas tem erro: $(1 - 0,0001)^{20000} \approx 0,1353$.
>
> **Poisson:** a média é $\lambda = 20000 \cdot 0,0001 = 2$, e $P(0) = e^{-2} \approx 0,1353$.
>
> **Por que combinam.** Escreva $p = \frac{\lambda}{n}$. A binomial dá $\left(1 - \frac{\lambda}{n}\right)^n$, e esse é o limite que define a exponencial:
>
> $$
> \left(1 - \frac{\lambda}{n}\right)^n \to e^{-\lambda}
> $$
>
> Com muitas tentativas e chance pequena, $n$ e $p$ separados deixam de importar: só conta o produto.

**17.** Qual o valor **mais provável** de uma binomial com $n = 20$ e $p = 0,3$? Ache pela razão entre vizinhos.

> [!resposta] Ver a resolução
>
> Compare cada valor com o anterior. Ao dividir, quase tudo cancela:
>
> $$
> \frac{P(k)}{P(k - 1)} = \frac{(n - k + 1)\,p}{k(1 - p)}
> $$
>
> Enquanto a razão passa de 1, as chances sobem. Resolva:
>
> $(n - k + 1)p > k - kp$. O $-kp$ corta dos dois lados, e sobra $(n + 1)p > k$.
>
> Aqui, $21 \cdot 0,3 = 6,3$. Sobe até $k = 6$ e desce a partir de $k = 7$.
>
> Mais provável: **6**, que é também a média, $20 \cdot 0,3$.

**18.** Para achar quem tem uma doença rara (1%), misturam o sangue de 10 pessoas e testam a mistura; se der positivo, testam as 10. Quantos testes por pessoa, em média?

> [!resposta] Ver a resolução
>
> Veja um grupo de 10.
>
> **A mistura dá limpa** se os 10 estão limpos: $0,99^{10} \approx 0,904$. Gasta 1 teste.
>
> **Dá positiva** no resto, $0,096$. Gasta $1 + 10$ testes.
>
> $$
> 1 + 10 \cdot 0,096 = 1,96
> $$
>
> São 1,96 testes para 10 pessoas: cerca de **0,2 por pessoa**, cinco vezes menos.
>
> Funciona porque a doença é rara. Se 30% tivessem, $0,7^{10} \approx 0,03$: quase toda mistura daria positiva, e o truque gastaria mais que testar um a um.

**19.** $X$ e $Y$ são Poisson independentes, de médias 2 e 3. Sabendo que $X + Y = 10$, qual a distribuição de $X$?

> [!resposta] Ver a resolução
>
> $X + Y$ também é Poisson, de média $2 + 3 = 5$. Quem quer $X = k$ com soma 10 quer $Y = 10 - k$.
>
> $$
> P(X = k \mid \text{soma } 10) = \frac{P(X = k)\,P(Y = 10 - k)}{P(X + Y = 10)}
> $$
>
> **As exponenciais:** $e^{-2} \cdot e^{-3} = e^{-5}$, que corta com a de baixo.
>
> **Os fatoriais:** sobra $\frac{10!}{k!\,(10 - k)!} = \binom{10}{k}$.
>
> **As potências:** sobra $\frac{2^k \cdot 3^{10 - k}}{5^{10}}$, e $5^{10} = 5^k \cdot 5^{10 - k}$. Distribua.
>
> $$
> \binom{10}{k}\left(\frac{2}{5}\right)^k\left(\frac{3}{5}\right)^{10 - k}
> $$
>
> **Binomial** com $n = 10$ e $p = \frac{2}{5}$. Sabendo que chegaram 10, cada um veio de $X$ com chance $\frac{2}{5}$, como em uma moeda torta.

**20.** Em uma Poisson de média $\lambda$, qual a chance de o resultado ser **par**?

> [!resposta] Ver a resolução
>
> Some as chances de 0, 2, 4, …, e ponha $e^{-\lambda}$ na frente:
>
> $$
> e^{-\lambda}\left(1 + \frac{\lambda^2}{2!} + \frac{\lambda^4}{4!} + \cdots\right)
> $$
>
> **Ache a soma dos pares.** Em $e^{\lambda}$ todos os termos são positivos. Em $e^{-\lambda}$ os ímpares trocam de sinal. Somando as duas séries, os ímpares somem e os pares dobram. Então os pares valem $\frac{e^{\lambda} + e^{-\lambda}}{2}$.
>
> **Multiplique por $e^{-\lambda}$:**
>
> $$
> \frac{1 + e^{-2\lambda}}{2}
> $$
>
> É sempre um pouco **mais** de metade. Com $\lambda = 0$ dá 1: o resultado é sempre 0, que é par. Com $\lambda$ grande, tende a $\frac{1}{2}$.

## Errou algum? Volte aqui

- **1:** [Distribuição de Bernoulli](/conceitos/distribuicao-de-bernoulli)
- **2, 3, 6, 12, 13, 17 e 18:** [Distribuição binomial](/conceitos/distribuicao-binomial)
- **4 e 7:** [Distribuição geométrica](/conceitos/distribuicao-geometrica)
- **5, 8, 11, 16, 19 e 20:** [Distribuição de Poisson](/conceitos/distribuicao-de-poisson)
- **9 e 15:** [Distribuição hipergeométrica](/conceitos/distribuicao-hipergeometrica)
- **10:** [Distribuição binomial negativa](/conceitos/distribuicao-binomial-negativa)
- **14:** [Distribuição multinomial](/conceitos/distribuicao-multinomial)
