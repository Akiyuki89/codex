> [!analogia] O atirador e o alvo
>
> Quatro atiradores. Um acerta em volta do centro, bem juntinho: ótimo. Outro em volta do centro, mas espalhado: **variância**. O terceiro, juntinho, só que no canto: **viés**. O quarto, espalhado e no canto: coitado. Um estimador é um atirador, e o centro do alvo é a verdade.

## Um exercício feito do começo ao fim

Um caso que não está na lista: **uma escola tem 700 alunos de manhã e 300 à noite. Uma amostra estratificada ouviu 70 da manhã, com média de 2 horas de estudo, e 30 da noite, com média de 1. Estime a média da escola e o erro padrão.** O desvio é 1 hora em cada turno.

```conta
Juntar os turnos com o peso certo
\frac{700}{1000} = 0,7 \qquad \frac{300}{1000} = 0,3 | o peso de cada turno vem da **população**
0,7 \cdot 2 + 0,3 \cdot 1 = 1,7 | a média da escola: cada turno entra com o seu peso
\frac{1^2}{70} \qquad \frac{1^2}{30} | a variância da média de cada turno: desvio ao quadrado sobre $n$
0,7^2 \cdot \frac{1}{70} + 0,3^2 \cdot \frac{1}{30} | na variância, os pesos entram ao quadrado
= 0,007 + 0,003 = 0,01 | some: os turnos foram sorteados sem um influenciar o outro
\sqrt{0,01} = 0,1 | o erro padrão: $1,7$ hora, com erro típico de $0,1$
```

## Fácil

**1.** $s = 20$ e $n = 100$. Qual o erro padrão da média?

> [!resposta] Ver a resolução
>
> O erro padrão é o quanto a média balança de uma amostra para outra:
>
> $$
> \frac{s}{\sqrt{n}} = \frac{20}{\sqrt{100}} = \frac{20}{10} = 2
> $$
>
> Os dados variam 20; a média deles, só 2.

**2.** Sortear 3 salas de uma escola e ouvir todos os alunos delas. Que tipo de amostragem é?

> [!resposta] Ver a resolução
>
> O que se sorteia são grupos prontos, e dentro deles ouve-se todo mundo: **conglomerados**.
>
> Na estratificada seria o contrário: todas as salas participam, e sorteiam-se alguns em cada uma.

**3.** Escolher um a cada 10 nomes da lista, começando ao acaso?

> [!resposta] Ver a resolução
>
> Há um passo fixo, de 10 em 10, e só o começo é sorteado: **sistemática**.
>
> Cuidado se a lista tem um desenho que se repete de 10 em 10.

**4.** Um estimador acerta em média, sem puxar para nenhum lado. Como se chama isso?

> [!resposta] Ver a resolução
>
> A média do estimador, em muitas amostras, é o valor verdadeiro: **não viesado**.
>
> Não quer dizer que acerta sempre. Ele erra para os dois lados por igual.

**5.** Em 80 peças, 4 com defeito. Estime a taxa.

> [!resposta] Ver a resolução
>
> A taxa da amostra é a estimativa natural da taxa de todas:
>
> $$
> \frac{4}{80} = \frac{1}{20} = 5\%
> $$

## Médio

**6.** Com $n = 64$, o erro padrão é 3. Que $n$ dá erro 1?

> [!resposta] Ver a resolução
>
> O erro é $\frac{s}{\sqrt{n}}$. De 3 para 1, ficou 3 vezes menor. Então $\sqrt{n}$ tem de ficar 3 vezes maior, e $n$, $3^2 = 9$ vezes:
>
> $$
> 9 \cdot 64 = 576
> $$
>
> Confira: $s = 3 \cdot 8 = 24$, e $\frac{24}{\sqrt{576}} = \frac{24}{24} = 1$.

**7.** Uma cidade tem 60% da população na zona A e 40% na B. Em uma amostra estratificada de 500, quantos de cada?

> [!resposta] Ver a resolução
>
> Cada zona entra com a mesma proporção que tem na cidade:
>
> Zona A: $0,6 \cdot 500 = 300$. Zona B: $0,4 \cdot 500 = 200$.
>
> Dentro de cada zona, sorteie.

**8.** Um estimador tem viés 2 e variância 5; outro, viés 0 e variância 10. Qual tem o menor erro quadrático médio?

> [!resposta] Ver a resolução
>
> Erro quadrático médio = viés ao quadrado + variância.
>
> Primeiro: $2^2 + 5 = 9$. Segundo: $0^2 + 10 = 10$.
>
> O **primeiro** erra menos em média, mesmo viesado. Um pouco de viés pode valer a pena, se corta bastante o espalhamento.

**9.** Os dados 3, 7, 8 vêm de uma Poisson. Estime $\lambda$.

> [!resposta] Ver a resolução
>
> Na Poisson, $\lambda$ é a própria média. Estime pela média da amostra:
>
> $$
> \frac{3 + 7 + 8}{3} = 6
> $$
>
> A máxima verossimilhança dá o mesmo.

**10.** Em 400 pessoas, 100 disseram sim. Erro padrão da proporção?

> [!resposta] Ver a resolução
>
> A proporção é $\hat{p} = \frac{100}{400} = 0,25$. Cada resposta é 0 ou 1, com variância $\hat{p}(1 - \hat{p})$:
>
> $$
> \sqrt{\frac{0,25 \cdot 0,75}{400}} = \sqrt{0,00047} \approx 0,022
> $$
>
> Cerca de 2,2 pontos.

## Difícil

**11.** Os dados 2, 4, 9 vêm de uma uniforme de 0 a $b$. Ache a estimativa pelos momentos e a de máxima verossimilhança. Qual é estranha?

> [!resposta] Ver a resolução
>
> **Momentos.** A média de uma uniforme de 0 a $b$ é $\frac{b}{2}$. A da amostra é $\frac{2 + 4 + 9}{3} = 5$. Iguale: $b = 10$.
>
> **Máxima verossimilhança.** Cada dado tem densidade $\frac{1}{b}$; os três juntos, $\frac{1}{b^3}$. Quanto menor o $b$, maior isso fica. Mas $b$ não pode ser menor que 9, que apareceu. Então $b = 9$.
>
> **Qual é estranha?** Teste com 1, 2 e 12. Os momentos dão média 5 e $b = 10$, **menor** que o 12, que existe. Os momentos podem dar um absurdo.
>
> A outra nunca dá, mas fica sempre um pouco baixa: o maior dado quase nunca chega até $b$.

**12.** Ache a máxima verossimilhança de $p$ para 7 caras em 10, derivando.

> [!resposta] Ver a resolução
>
> A chance de ver 7 caras e 3 coroas é proporcional a $p^7(1 - p)^3$. Tome o logaritmo, para derivar somas:
>
> $$
> \ln L = 7\ln p + 3\ln(1 - p) + c
> $$
>
> Derive e iguale a zero. A derivada de $\ln(1 - p)$ é $-\frac{1}{1 - p}$:
>
> $$
> \frac{7}{p} - \frac{3}{1 - p} = 0
> $$
>
> Multiplique por $p(1 - p)$: $7(1 - p) = 3p$. Então $7 = 10p$, e $p = 0,7$.
>
> É a proporção observada: o palpite natural é o que torna os dados mais prováveis.

**13.** $f(x) = \theta x^{\theta - 1}$ em $[0, 1]$. Ache a máxima verossimilhança de $\theta$.

> [!resposta] Ver a resolução
>
> Multiplique as densidades dos $n$ dados e tome o logaritmo:
>
> $$
> \ln L = n\ln\theta + (\theta - 1)\sum \ln x_i
> $$
>
> Derive em $\theta$ e iguale a zero:
>
> $$
> \frac{n}{\theta} + \sum \ln x_i = 0
> $$
>
> Isole: $\hat{\theta} = -\frac{n}{\sum \ln x_i}$.
>
> Os $x_i$ são menores que 1, e os logaritmos são negativos. Com o sinal de menos, $\hat{\theta}$ sai positivo.
>
> Teste com $x = 0,5$ e $0,8$: a soma é $\ln 0,4 \approx -0,916$, e $\hat{\theta} = \frac{2}{0,916} \approx 2,18$.

**14.** Na mesma densidade, ache o estimador pelos momentos.

> [!resposta] Ver a resolução
>
> **A média em função de $\theta$.** Multiplique $x$ pela densidade; $x \cdot x^{\theta - 1} = x^{\theta}$:
>
> $$
> E(X) = \int_0^1 \theta x^{\theta}\,dx = \frac{\theta}{\theta + 1}
> $$
>
> **Iguale à da amostra:** $\bar{x} = \frac{\theta}{\theta + 1}$.
>
> **Isole $\theta$:** $\bar{x}\theta + \bar{x} = \theta$, então $\bar{x} = \theta(1 - \bar{x})$:
>
> $$
> \hat{\theta} = \frac{\bar{x}}{1 - \bar{x}}
> $$
>
> Com $0,5$ e $0,8$: $\bar{x} = 0,65$ e $\hat{\theta} \approx 1,86$. Não é igual ao $2,18$ do exercício anterior: são dois métodos, e os dois valem.

**15.** Dois termômetros medem a mesma coisa, com variâncias 1 e 4. Qual a melhor mistura $w T_1 + (1 - w)T_2$?

> [!resposta] Ver a resolução
>
> Ponha $w$ no primeiro e $1 - w$ no segundo. Na variância, os pesos vão ao quadrado:
>
> $$
> V(w) = w^2 \cdot 1 + (1 - w)^2 \cdot 4
> $$
>
> Derive e iguale a zero: $2w - 8(1 - w) = 0$. Então $10w = 8$ e $w = 0,8$.
>
> **A variância:** $0,64 + 0,04 \cdot 4 = 0,64 + 0,16 = 0,8$.
>
> É menor que 1: a mistura é melhor que o melhor dos dois, sozinho. Até o termômetro ruim ajuda.
>
> Os pesos, 0,8 e 0,2, estão na razão de 4 para 1: o **inverso** das variâncias.

## Muito difícil

**16.** Mostre que $E(s^2) = \sigma^2$ quando se divide por $n - 1$.

> [!resposta] Ver a resolução
>
> Comece pela distância até $\mu$, o centro verdadeiro, passando por $\bar{X}$:
>
> $$
> X_i - \mu = (X_i - \bar{X}) + (\bar{X} - \mu)
> $$
>
> Eleve ao quadrado e some. O termo do meio some, porque $\sum (X_i - \bar{X}) = 0$:
>
> $$
> \sum (X_i - \bar{X})^2 = \sum (X_i - \mu)^2 - n(\bar{X} - \mu)^2
> $$
>
> **Tire a média.** A primeira soma dá $n\sigma^2$. Na segunda, $(\bar{X} - \mu)^2$ tem média $\frac{\sigma^2}{n}$, e vezes $n$ dá $\sigma^2$.
>
> $$
> n\sigma^2 - \sigma^2 = (n - 1)\sigma^2
> $$
>
> Divida por $n - 1$: a média é $\sigma^2$.
>
> Os dados ficam sempre mais perto do próprio centro, $\bar{X}$, que de $\mu$. O 1 perdido é o preço de ter estimado o centro.

**17.** E o desvio $s$? Ele também acerta em média?

> [!resposta] Ver a resolução
>
> **Não.** Veja o que a raiz faz: dois valores possíveis para $s^2$, 0 e 16, meio a meio. A média deles é 8. A média das raízes é $\frac{0 + 4}{2} = 2$, e $\sqrt{8} \approx 2,8$.
>
> A raiz é uma curva que vai se deitando: perde mais embaixo do que ganha em cima.
>
> $$
> E(\sqrt{s^2}) < \sqrt{E(s^2)} = \sigma
> $$
>
> Então $s$ fica um pouco **baixo**. Com dados normais: $0,80\sigma$ para $n = 2$ e $0,99\sigma$ para $n = 30$.
>
> Na prática, com uns 10 dados ou mais, ninguém corrige. A lição: não ter viés não sobrevive a uma função curva.

**18.** Para estimar a média de uma normal, use a média ou a mediana da amostra? E se 5% dos dados forem erros grosseiros?

> [!resposta] Ver a resolução
>
> **Dados limpos.** Na normal, a variância da mediana é $\frac{\pi}{2} \approx 1,57$ vez a da média. É como jogar fora $1 - \frac{1}{1,57} \approx 36\%$ dos dados. Use a média.
>
> **Dados sujos.** Suponha 95% com variância 1 e 5% com desvio 10, variância 100. A variância de um dado:
>
> $$
> 0,95 \cdot 1 + 0,05 \cdot 100 = 5,95
> $$
>
> A da média fica quase 6 vezes pior, por causa de 5% dos dados.
>
> A mediana só olha a ordem: um erro enorme conta como “um acima”. Ela quase não muda, e vai para perto de $1,7$.
>
> **Limpo: média. Sujo: mediana.** E olhe o desenho para saber em qual caso está.

**19.** Dada uma uniforme de 0 a $b$, compare $2\bar{x}$ e $\frac{n + 1}{n}M$, com $M$ o maior dado. Os dois não têm viés. Ache as variâncias.

> [!resposta] Ver a resolução
>
> **O da média.** Uma uniforme tem variância $\frac{b^2}{12}$. A da média é $\frac{b^2}{12n}$, e o 2 entra ao quadrado:
>
> $$
> \text{Var}(2\bar{x}) = 4 \cdot \frac{b^2}{12n} = \frac{b^2}{3n}
> $$
>
> **O do maior.** A densidade do maior é $\frac{nx^{n-1}}{b^n}$. Integre: $E(M) = \frac{n}{n + 1}b$ e $E(M^2) = \frac{n}{n + 2}b^2$.
>
> $\text{Var}(M) = \frac{n}{n + 2}b^2 - \frac{n^2}{(n + 1)^2}b^2 = \frac{nb^2}{(n + 1)^2(n + 2)}$.
>
> Multiplique por $\left(\frac{n + 1}{n}\right)^2$:
>
> $$
> \frac{b^2}{n(n + 2)}
> $$
>
> **Compare com $n = 10$:** $\frac{b^2}{30}$ contra $\frac{b^2}{120}$. O do maior é **4 vezes** melhor.
>
> Um cai com $n$ e o outro, com $n^2$. O fim da régua é contado pelo ponto que chega mais perto dele, e não pelo centro.

**20.** Você quer estimar $p^2$ (dois acertos seguidos) com $n$ tentativas e $X$ acertos. $\left(\frac{X}{n}\right)^2$ tem viés? Conserte.

> [!resposta] Ver a resolução
>
> **Há viés?** Da variância da binomial, $E(X^2) = \text{Var}(X) + E(X)^2 = np(1 - p) + n^2p^2$. Divida por $n^2$:
>
> $$
> E\left[\left(\frac{X}{n}\right)^2\right] = p^2 + \frac{p(1 - p)}{n}
> $$
>
> Sim: um pouco **alto**.
>
> **O conserto.** $p^2$ é a chance de **dois** acertos. Então conte pares de tentativas diferentes.
>
> Pares ordenados: $n(n - 1)$. Pares com dois acertos: $X(X - 1)$.
>
> $$
> \frac{X(X - 1)}{n(n - 1)}
> $$
>
> Cada par tem chance exata $p^2$, e a média deles também.
>
> Confira com $n = 2$: a fração vale 1 se $X = 2$, e 0 nos outros casos. A média é $P(X = 2) = p^2$.

## Errou algum? Volte aqui

- **1, 6 e 10:** [Erro padrão](/conceitos/erro-padrao)
- **2, 3 e 7:** [Tipos de amostragem](/conceitos/tipos-de-amostragem)
- **4, 8, 15, 17, 18, 19 e 20:** [Estimadores: viés e variância](/conceitos/estimadores)
- **5, 9, 12 e 13:** [Máxima verossimilhança em fórmulas](/conceitos/maxima-verossimilhanca-em-formulas)
- **11 e 14:** [Método dos momentos](/conceitos/metodo-dos-momentos)
- **16:** [Por que dividir por n − 1](/conceitos/por-que-dividir-por-n-menos-1)
