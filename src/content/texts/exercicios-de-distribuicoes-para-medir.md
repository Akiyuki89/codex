> [!analogia] A caixa de réguas
>
> Uma régua para cada coisa. Espera do ônibus que passa ao acaso: **exponencial**. Espera por três ônibus: **gama**. Uma porcentagem desconhecida: **beta**. O desgaste de uma peça: **Weibull**. A fortuna das pessoas: **Pareto**. Não existe a melhor distribuição; existe a que imita a sua história.

## Fácil

**1.** $X$ é uniforme entre 0 e 20. Quanto é $P(X < 5)$?

> [!resposta] Ver a resolução
>
> $\frac{5}{20} = \frac{1}{4}$

**2.** Qual a média de uma uniforme entre 10 e 30?

> [!resposta] Ver a resolução
>
> O meio: **20**.

**3.** Uma exponencial tem taxa $\lambda = 0,25$. Qual a média?

> [!resposta] Ver a resolução
>
> $\frac{1}{0,25} = 4$

**4.** Uma lâmpada exponencial já durou mil horas. Ela está “mais velha” para o modelo?

> [!resposta] Ver a resolução
>
> **Não**: a exponencial não tem memória. O que falta tem a mesma distribuição do começo.

**5.** Qual a média da Beta(2, 6)?

> [!resposta] Ver a resolução
>
> $\frac{2}{2 + 6} = \frac{1}{4}$

## Médio

**6.** O ônibus demora em média 10 minutos (exponencial). Chance de esperar mais de 20?

> [!resposta] Ver a resolução
>
> $e^{-20/10} = e^{-2} \approx 13,5\%$

**7.** Já se passaram 15 minutos. Chance de esperar **mais** 20?

> [!resposta] Ver a resolução
>
> Os mesmos $e^{-2}$. O que passou não conta.

**8.** Ache a mediana dessa espera.

> [!resposta] Ver a resolução
>
> $e^{-m/10} = \frac{1}{2}$: $m = 10\ln 2 \approx 6,9$ minutos. Menor que a média, por causa da cauda.

**9.** Um caixa atende, em média, uma pessoa a cada 3 minutos (exponencial). Há 4 na sua frente (a primeira começando agora). Média e desvio da sua espera?

> [!resposta] Ver a resolução
>
> Gama com $k = 4$: média $4 \cdot 3 = 12$. Variância $4 \cdot 9 = 36$: desvio 6.

**10.** O preço de uma ação é log-normal: $\ln X$ tem média $\ln 50$ e desvio 0,2. Entre que valores ela fica 95% das vezes?

> [!resposta] Ver a resolução
>
> $50 \cdot e^{\pm 1,96 \cdot 0,2}$: de $\approx 33,8$ a $\approx 74,0$.
>
> Assimétrico: cai 16, sobe 24. Em **vezes**, é igual: $1,48$ para cada lado.

## Difícil

**11.** Três peças exponenciais, com médias 100, 200 e 200 horas, ligadas em série. Média até a **primeira** falhar?

> [!resposta] Ver a resolução
>
> As taxas se somam: $\frac{1}{100} + \frac{1}{200} + \frac{1}{200} = \frac{1}{50}$.
>
> **50** horas.

**12.** Em uma Pareto com $\alpha = 1,5$ e mínimo 1, que fração passa de 100? Quanto daria uma exponencial de mesma média?

> [!resposta] Ver a resolução
>
> $\frac{1}{100^{1,5}} = \frac{1}{1000}$.
>
> A média é $\frac{1,5}{0,5} = 3$: a exponencial daria $e^{-33} \approx 10^{-15}$.
>
> A cauda pesada torna o gigante um evento **normal**.

**13.** A taxa de falha de uma Weibull é proporcional a $t^{k - 1}$. O que significam $k < 1$, $k = 1$ e $k > 1$? Dê um exemplo de cada.

> [!resposta] Ver a resolução
>
> $k < 1$: a taxa **cai**; defeitos de fábrica aparecem cedo.
>
> $k = 1$: constante; é a exponencial, acidentes ao acaso.
>
> $k > 1$: **sobe**; desgaste, como em um pneu.

**14.** Uma peça é Weibull com $k = 2$ e $\lambda = 10$ anos. Já durou 10 anos. Chance de durar mais 5? Compare com a chance de uma nova passar de 5.

> [!resposta] Ver a resolução
>
> $P(X > t) = e^{-(t/10)^2}$.
>
> $\frac{e^{-2,25}}{e^{-1}} = e^{-1,25} \approx 29\%$. Nova: $e^{-0,25} \approx 78\%$.
>
> Aqui a idade **pesa**.

**15.** Calcule $\Gamma\left(\frac{3}{2}\right)$, sabendo que $\Gamma\left(\frac{1}{2}\right) = \sqrt{\pi}$.

> [!resposta] Ver a resolução
>
> $\Gamma(x + 1) = x\,\Gamma(x)$: $\frac{1}{2}\sqrt{\pi} \approx 0,886$. É o “fatorial de meio”.

## Muito difícil

**16.** Você chega ao ponto em um instante ao acaso. Os ônibus passam com intervalos de 5 ou 15 minutos, metade de cada. Qual a espera média?

> [!resposta] Ver a resolução
>
> O intervalo médio é 10, mas você cai mais nos **longos**: chance $\frac{15}{20}$ de cair em um de 15.
>
> $\frac{3}{4} \cdot 7,5 + \frac{1}{4} \cdot 2,5 = 6,25$ minutos, e não 5.
>
> Você sempre parece dar azar, e é verdade: é o paradoxo da inspeção.

**17.** Sorteie 5 números uniformes em $[0, 1]$. Qual a densidade do **maior**? E a média?

> [!resposta] Ver a resolução
>
> $P(M \le x) = x^5$: densidade $5x^4$. É a Beta(5, 1).
>
> Média: $\int_0^1 5x^5\,dx = \frac{5}{6}$.
>
> Os 5 pontos cortam a régua em 6 pedaços iguais, em média.

**18.** Com base nisso, um taxista de uma cidade em que os táxis são numerados de 1 a $N$ viu 5 táxis, e o maior número foi 240. Estime $N$.

> [!resposta] Ver a resolução
>
> Em média, o maior fica em $\frac{5}{6}$ do caminho.
>
> $N \approx 240 \cdot \frac{6}{5} = 288$.
>
> Na Segunda Guerra, os aliados estimaram assim a produção de tanques, pelos números de série, e acertaram muito mais que os espiões.

**19.** Na Pareto com mínimo 1, mostre que os 20% mais ricos têm a fração $0,2^{1 - 1/\alpha}$ do total. Que $\alpha$ dá a regra 80-20?

> [!resposta] Ver a resolução
>
> Acima de $x$ está a fração $p = x^{-\alpha}$ das pessoas, e a fração de riqueza $\frac{\int_x^{\infty} t \cdot \alpha t^{-\alpha - 1}\,dt}{\frac{\alpha}{\alpha - 1}} = x^{1 - \alpha}$.
>
> Troque $x = p^{-1/\alpha}$: $p^{1 - 1/\alpha}$.
>
> $0,2^{1 - 1/\alpha} = 0,8$: $1 - \frac{1}{\alpha} \approx 0,139$, $\alpha \approx 1,16$.

**20.** Dez lâmpadas exponenciais de média 1 ano são acesas juntas. Quando, em média, queima a **última**?

> [!resposta] Ver a resolução
>
> Com $k$ acesas, a próxima queima em $\frac{1}{k}$ de ano, em média (taxas somadas, sem memória).
>
> $\frac{1}{10} + \frac{1}{9} + \cdots + \frac{1}{2} + 1 \approx 2,93$ anos.
>
> A última dura quase o triplo da média. Cresce como $\ln n$.

## Errou algum? Volte aqui

- **1, 2 e 16:** [Distribuição uniforme contínua](/conceitos/distribuicao-uniforme-continua)
- **3, 4, 6, 7, 8, 11 e 20:** [Distribuição exponencial](/conceitos/distribuicao-exponencial)
- **5, 17 e 18:** [Distribuição beta](/conceitos/distribuicao-beta)
- **9 e 15:** [Distribuição gama](/conceitos/distribuicao-gama)
- **10:** [Distribuição log-normal](/conceitos/distribuicao-log-normal)
- **12 e 19:** [Distribuição de Pareto](/conceitos/distribuicao-de-pareto)
- **13 e 14:** [Distribuição de Weibull](/conceitos/distribuicao-de-weibull)
