> [!analogia] A caixa de réguas
>
> Uma régua para cada coisa. Espera do ônibus que passa ao acaso: **exponencial**. Espera por três ônibus: **gama**. Uma porcentagem desconhecida: **beta**. O desgaste de uma peça: **Weibull**. A fortuna das pessoas: **Pareto**. Não existe a melhor distribuição; existe a que imita a sua história.

## Um exercício feito do começo ao fim

Uma pergunta que não está na lista: **a bateria de um relógio dura, em média, 5 anos, com duração exponencial. Qual a chance de ela acabar entre o 3º e o 6º ano?**

```conta
Duas caudas e uma subtração
\lambda = \frac{1}{5} = 0,2 | a taxa é o inverso da média: 0,2 falha por ano
P(X > t) = e^{-0,2t} | a cauda da exponencial: ainda funcionar depois de $t$ anos
P(X > 3) = e^{-0,6} \approx 0,549 | 55% passam do 3º ano
P(X > 6) = e^{-1,2} \approx 0,301 | 30% passam do 6º
0,549 - 0,301 = 0,248 | quem passou do 3º e **não** passou do 6º: cerca de **25%**
```

## Fácil

**1.** $X$ é uniforme entre 0 e 20. Quanto é $P(X < 5)$?

> [!resposta] Ver a resolução
>
> Na uniforme, todo pedaço de mesmo tamanho tem a mesma chance. Então compare comprimentos: 5 de 20.
>
> $$
> \frac{5 - 0}{20 - 0} = \frac{1}{4}
> $$

**2.** Qual a média de uma uniforme entre 10 e 30?

> [!resposta] Ver a resolução
>
> A densidade é plana, e o ponto de equilíbrio fica no meio:
>
> $$
> \frac{10 + 30}{2} = 20
> $$

**3.** Uma exponencial tem taxa $\lambda = 0,25$. Qual a média?

> [!resposta] Ver a resolução
>
> A taxa diz quantos eventos cabem em uma unidade de tempo. A média é o tempo por evento, o inverso:
>
> $$
> \frac{1}{\lambda} = \frac{1}{0,25} = 4
> $$

**4.** Uma lâmpada exponencial já durou mil horas. Ela está “mais velha” para o modelo?

> [!resposta] Ver a resolução
>
> **Não.** Na exponencial, $P(X > s + t \mid X > s) = \frac{e^{-\lambda(s + t)}}{e^{-\lambda s}} = e^{-\lambda t}$. O $s$ sumiu.
>
> O que falta tem a mesma distribuição do começo. Serve para acidentes ao acaso; para desgaste, o modelo é outro.

**5.** Qual a média da Beta(2, 6)?

> [!resposta] Ver a resolução
>
> A média da Beta($a$, $b$) é $\frac{a}{a + b}$:
>
> $$
> \frac{2}{2 + 6} = \frac{1}{4}
> $$
>
> Pense em 2 acertos e 6 erros: a proporção de acertos é 1 em 4.

## Médio

**6.** O ônibus demora em média 10 minutos (exponencial). Chance de esperar mais de 20?

> [!resposta] Ver a resolução
>
> Média 10 dá taxa $\lambda = \frac{1}{10}$. A chance de passar de $t$ é $e^{-\lambda t}$:
>
> $$
> P(X > 20) = e^{-20/10} = e^{-2} \approx 13,5\%
> $$

**7.** Já se passaram 15 minutos. Chance de esperar **mais** 20?

> [!resposta] Ver a resolução
>
> A exponencial não tem memória: os 15 minutos já gastos não aproximam o ônibus.
>
> $$
> \frac{P(X > 35)}{P(X > 15)} = \frac{e^{-3,5}}{e^{-1,5}} = e^{-2}
> $$
>
> Os mesmos $13,5\%$ de quem acabou de chegar.

**8.** Ache a mediana dessa espera.

> [!resposta] Ver a resolução
>
> A mediana é o tempo $m$ que metade das esperas ultrapassa:
>
> $$
> e^{-m/10} = \frac{1}{2}
> $$
>
> Aplique $\ln$: $-\frac{m}{10} = -\ln 2$. Logo $m = 10\ln 2 \approx 6,9$ minutos.
>
> É menor que a média, 10: poucas esperas enormes puxam a média para cima.

**9.** Um caixa atende, em média, uma pessoa a cada 3 minutos (exponencial). Há 4 na sua frente (a primeira começando agora). Média e desvio da sua espera?

> [!resposta] Ver a resolução
>
> Sua espera é a soma de 4 atendimentos exponenciais: é a gama com $k = 4$.
>
> **Média:** $4 \cdot 3 = 12$ minutos.
>
> **Variância:** na exponencial, o desvio é igual à média, 3, e a variância é 9. As quatro somam: $4 \cdot 9 = 36$.
>
> **Desvio:** $\sqrt{36} = 6$ minutos. Não é $4 \cdot 3$: atendimentos rápidos e lentos se compensam.

**10.** O preço de uma ação é log-normal: $\ln X$ tem média $\ln 50$ e desvio 0,2. Entre que valores ela fica 95% das vezes?

> [!resposta] Ver a resolução
>
> $\ln X$ é normal. Nela, 95% ficam a até $1,96$ desvio:
>
> $$
> \ln 50 \pm 1,96 \cdot 0,2 = \ln 50 \pm 0,392
> $$
>
> Volte com a exponencial. Somar no logaritmo é **multiplicar** fora dele: $50 \cdot e^{\pm 0,392}$.
>
> $e^{0,392} \approx 1,48$. Então vai de $\frac{50}{1,48} \approx 33,8$ a $50 \cdot 1,48 \approx 74,0$.
>
> Em reais é assimétrico: desce 16 e sobe 24. Em **vezes**, é igual para cada lado.

## Difícil

**11.** Três peças exponenciais, com médias 100, 200 e 200 horas, ligadas em série. Média até a **primeira** falhar?

> [!resposta] Ver a resolução
>
> Em série, a primeira que falhar para tudo. As três “concorrem”, e as taxas somam:
>
> $$
> \frac{1}{100} + \frac{1}{200} + \frac{1}{200} = \frac{2 + 1 + 1}{200} = \frac{1}{50}
> $$
>
> A média é o inverso da taxa: **50** horas. Menos que a pior das peças sozinha.

**12.** Em uma Pareto com $\alpha = 1,5$ e mínimo 1, que fração passa de 100? Quanto daria uma exponencial de mesma média?

> [!resposta] Ver a resolução
>
> Na Pareto com mínimo 1, $P(X > x) = \frac{1}{x^{\alpha}}$.
>
> $$
> \frac{1}{100^{1,5}} = \frac{1}{100 \cdot 10} = \frac{1}{1000}
> $$
>
> **A exponencial de mesma média.** A média da Pareto é $\frac{\alpha}{\alpha - 1} = \frac{1,5}{0,5} = 3$. Então $P(X > 100) = e^{-100/3} \approx 3 \cdot 10^{-15}$.
>
> Um em mil contra quase nunca, com a mesma média. A cauda pesada torna o gigante um evento **comum**.

**13.** A taxa de falha de uma Weibull é proporcional a $t^{k - 1}$. O que significam $k < 1$, $k = 1$ e $k > 1$? Dê um exemplo de cada.

> [!resposta] Ver a resolução
>
> Olhe só o expoente $k - 1$ em $t^{k - 1}$.
>
> **$k < 1$:** expoente negativo, a taxa **cai** com o tempo. Defeitos de fábrica aparecem cedo; quem passou dos primeiros dias dura.
>
> **$k = 1$:** $t^0 = 1$, taxa constante. É a exponencial: acidentes ao acaso, sem idade.
>
> **$k > 1$:** expoente positivo, a taxa **sobe**. É desgaste, como em um pneu ou em um rolamento.

**14.** Uma peça é Weibull com $k = 2$ e $\lambda = 10$ anos. Já durou 10 anos. Chance de durar mais 5? Compare com a chance de uma nova passar de 5.

> [!resposta] Ver a resolução
>
> A cauda da Weibull é $P(X > t) = e^{-(t/\lambda)^k}$. Aqui, $e^{-(t/10)^2}$.
>
> **Passar de 15**, sabendo que passou de 10. Divida as caudas:
>
> $$
> \frac{P(X > 15)}{P(X > 10)} = \frac{e^{-2,25}}{e^{-1}} = e^{-1,25} \approx 29\%
> $$
>
> **Uma nova passar de 5:** $e^{-(0,5)^2} = e^{-0,25} \approx 78\%$.
>
> Os mesmos 5 anos a mais, e chances muito diferentes. Aqui a idade **pesa**, porque $k > 1$.

**15.** Calcule $\Gamma\left(\frac{3}{2}\right)$, sabendo que $\Gamma\left(\frac{1}{2}\right) = \sqrt{\pi}$.

> [!resposta] Ver a resolução
>
> A gama é um fatorial esticado: $\Gamma(x + 1) = x\,\Gamma(x)$. Escreva $\frac{3}{2} = \frac{1}{2} + 1$:
>
> $$
> \Gamma\left(\frac{3}{2}\right) = \frac{1}{2}\,\Gamma\left(\frac{1}{2}\right) = \frac{\sqrt{\pi}}{2} \approx 0,886
> $$
>
> Como $\Gamma(n + 1) = n!$, isso é o “fatorial de meio”. Fica perto de $0! = 1! = 1$, como se espera.

## Muito difícil

**16.** Você chega ao ponto em um instante ao acaso. Os ônibus passam com intervalos de 5 ou 15 minutos, metade de cada. Qual a espera média?

> [!resposta] Ver a resolução
>
> Os intervalos são metade de 5 e metade de 15, mas você chega em um **instante** ao acaso, e os longos ocupam mais tempo.
>
> Em cada 20 minutos, 15 são de intervalo longo: a chance de cair em um é $\frac{15}{20} = \frac{3}{4}$.
>
> Dentro do intervalo, você espera metade dele em média: $7,5$ no longo e $2,5$ no curto.
>
> $$
> \frac{3}{4} \cdot 7,5 + \frac{1}{4} \cdot 2,5 = 5,625 + 0,625 = 6,25
> $$
>
> $6,25$ minutos, e não 5, que é a metade do intervalo médio. Você sempre parece dar azar, e é verdade: é o paradoxo da inspeção.

**17.** Sorteie 5 números uniformes em $[0, 1]$. Qual a densidade do **maior**? E a média?

> [!resposta] Ver a resolução
>
> **Acumulada.** O maior é no máximo $x$ quando os 5 são, e cada um é com chance $x$:
>
> $$
> P(M \le x) = x^5
> $$
>
> **Densidade:** derive: $5x^4$. É a Beta(5, 1).
>
> **Média:** multiplique por $x$ e integre:
>
> $$
> \int_0^1 x \cdot 5x^4\,dx = \left[\frac{5x^6}{6}\right]_0^1 = \frac{5}{6}
> $$
>
> Uma figura: os 5 pontos cortam a régua em 6 pedaços, iguais em média. O maior fica depois do quinto.

**18.** Com base nisso, um taxista de uma cidade em que os táxis são numerados de 1 a $N$ viu 5 táxis, e o maior número foi 240. Estime $N$.

> [!resposta] Ver a resolução
>
> Trate os 5 táxis como 5 pontos ao acaso de 1 a $N$. Pelo exercício anterior, o maior fica, em média, em $\frac{5}{6}$ do caminho:
>
> $$
> \frac{5}{6}N \approx 240
> $$
>
> $N \approx 240 \cdot \frac{6}{5} = 288$ táxis.
>
> Dizer 240 seria pouco: só acerta se você, por sorte, viu o último. Com poucos pontos, empurre o maior um tanto para cima.
>
> Na Segunda Guerra, os aliados estimaram assim a produção de tanques, pelos números de série, e acertaram muito mais que os espiões.

**19.** Na Pareto com mínimo 1, mostre que os 20% mais ricos têm a fração $0,2^{1 - 1/\alpha}$ do total. Que $\alpha$ dá a regra 80-20?

> [!resposta] Ver a resolução
>
> **Gente.** Acima de $x$ está a fração $p = x^{-\alpha}$ das pessoas.
>
> **Riqueza acima de $x$.** A densidade é $\alpha t^{-\alpha - 1}$. Some $t$ vezes ela:
>
> $$
> \int_x^{\infty} \alpha t^{-\alpha}\,dt = \frac{\alpha}{\alpha - 1}x^{1 - \alpha}
> $$
>
> Com $x = 1$ é o total, $\frac{\alpha}{\alpha - 1}$. Divida: a fração da riqueza é $x^{1 - \alpha}$.
>
> **Junte as duas.** De $p = x^{-\alpha}$ sai $x = p^{-1/\alpha}$. Ponha na fração: $p^{-(1 - \alpha)/\alpha} = p^{1 - 1/\alpha}$.
>
> **A regra 80-20:** com $p = 0,2$, queremos $0,2^{1 - 1/\alpha} = 0,8$. Aplique $\ln$:
>
> $$
> 1 - \frac{1}{\alpha} = \frac{\ln 0,8}{\ln 0,2} \approx 0,139
> $$
>
> $\frac{1}{\alpha} \approx 0,861$, e $\alpha \approx 1,16$.

**20.** Dez lâmpadas exponenciais de média 1 ano são acesas juntas. Quando, em média, queima a **última**?

> [!resposta] Ver a resolução
>
> Divida em etapas. Com $k$ lâmpadas acesas, cada uma tem taxa 1, e as taxas somam $k$. A próxima queima, em média, depois de $\frac{1}{k}$ de ano.
>
> Sem memória, as que sobraram recomeçam do zero a cada etapa. Então as médias somam, de 10 acesas até 1:
>
> $$
> \frac{1}{10} + \frac{1}{9} + \cdots + \frac{1}{2} + 1 \approx 2,93
> $$
>
> Cerca de $2,93$ **anos**. A última dura quase o triplo da média.
>
> Confira com duas: $\frac{1}{2} + 1 = 1,5$ ano.
>
> A soma cresce como $\ln n$, bem devagar: com 100 lâmpadas, a última queima em uns $5,2$ anos.

## Errou algum? Volte aqui

- **1, 2 e 16:** [Distribuição uniforme contínua](/conceitos/distribuicao-uniforme-continua)
- **3, 4, 6, 7, 8, 11 e 20:** [Distribuição exponencial](/conceitos/distribuicao-exponencial)
- **5, 17 e 18:** [Distribuição beta](/conceitos/distribuicao-beta)
- **9 e 15:** [Distribuição gama](/conceitos/distribuicao-gama)
- **10:** [Distribuição log-normal](/conceitos/distribuicao-log-normal)
- **12 e 19:** [Distribuição de Pareto](/conceitos/distribuicao-de-pareto)
- **13 e 14:** [Distribuição de Weibull](/conceitos/distribuicao-de-weibull)
