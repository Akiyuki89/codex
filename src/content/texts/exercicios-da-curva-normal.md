> [!analogia] A régua universal
>
> Um é alto com 1,95 m, outro é rápido com 10 segundos. Quem é mais raro? Metros e segundos não se comparam. Mas troque a régua: meça cada um em **desvios** a partir da média do seu grupo. Agora os dois falam a mesma língua. O escore z é essa régua.

```figura
titulo: Mova a marca
plano: -3.6 3.6 -0.06 0.46
controle: a -3 3 1 0.25
leitura: marca em z = {a}
area ambar: 0.3989*exp(-x^2/2) -3.6 a
curva verde: 0.3989*exp(-x^2/2) -3.6 3.6
segmento verde: a 0 a 0.3989*exp(-a^2/2)
```

## Um exercício feito do começo ao fim

Uma pergunta que não está na lista: **uma prova tem média 60 e desvio 8. Que fração tira entre 56 e 72?** Da tabela: $P(Z \le 1,5) \approx 0,9332$ e $P(Z \le 0,5) \approx 0,6915$.

```conta
Trocar pontos por desvios e ler a tabela
z_1 = \frac{56 - 60}{8} = -0,5 | 56 está meio desvio **abaixo** da média
z_2 = \frac{72 - 60}{8} = 1,5 | 72 está um desvio e meio acima
P(Z \le 1,5) = 0,9332 | tudo o que fica à esquerda de 72
P(Z \le -0,5) = 1 - 0,6915 | a tabela só tem positivos; por simetria, é a cauda do outro lado
= 0,3085 | a fração abaixo de 56
0,9332 - 0,3085 = 0,6247 | o pedaço do meio: cerca de **62%**
```

## Fácil

**1.** Notas com média 70 e desvio 10. Qual o escore z de 85?

> [!resposta] Ver a resolução
>
> Veja a distância até a média e divida pelo tamanho do desvio:
>
> $$
> z = \frac{85 - 70}{10} = 1,5
> $$
>
> A nota está um desvio e meio acima da média.

**2.** $z = -2$, média 100, desvio 15. Que valor é esse?

> [!resposta] Ver a resolução
>
> Desfaça o escore: saia da média e ande $z$ desvios.
>
> $$
> x = 100 + (-2) \cdot 15 = 70
> $$
>
> Confira: $\frac{70 - 100}{15} = -2$.

**3.** Em uma normal, que fração está a menos de um desvio da média?

> [!resposta] Ver a resolução
>
> É a regra 68, 95, 99,7: a menos de um desvio, cerca de **68%**; de dois, 95%; de três, 99,7%.
>
> Vem da área do sino de $-1$ a $1$: $0,8413 - 0,1587 = 0,6826$.

**4.** E que fração está **acima** da média?

> [!resposta] Ver a resolução
>
> O sino é igual dos dois lados da média. A área toda é 1, e cada lado fica com **metade**.
>
> Por isso, na normal, a média é também a mediana.

**5.** $X \sim N(5, 16)$. Quais são a média e o desvio?

> [!resposta] Ver a resolução
>
> Em $N(\mu, \sigma^2)$, o segundo número é a **variância**.
>
> Média 5. Variância 16, e o desvio é $\sqrt{16} = 4$.
>
> Trocar 16 por desvio é o engano mais comum com essa notação.

## Médio

**6.** Pacotes de café: média 500 g, desvio 5 g. Que fração tem menos de 490 g?

> [!resposta] Ver a resolução
>
> Troque gramas por desvios:
>
> $$
> z = \frac{490 - 500}{5} = -2
> $$
>
> A menos de 2 desvios ficam uns 95%. Fora, 5%, divididos entre as duas pontas.
>
> Abaixo de 490: metade, **2,5%**. Um pacote em cada 40.

**7.** Use $P(Z \le 1,5) \approx 0,9332$. Que fração passa de 85 nas notas do exercício 1?

> [!resposta] Ver a resolução
>
> O 85 tem $z = 1,5$. A tabela dá o que fica **até** ele. Acima está o resto:
>
> $$
> 1 - 0,9332 = 0,0668
> $$
>
> Cerca de $6,7\%$ das notas.

**8.** Com a mesma tabela, ache $P(-1,5 \le Z \le 1,5)$.

> [!resposta] Ver a resolução
>
> Até $1,5$ há $0,9332$. Abaixo de $-1,5$, por simetria, há o mesmo que acima de $1,5$: $0,0668$.
>
> $$
> 0,9332 - 0,0668 = 0,8664
> $$
>
> Cerca de 87%: fica entre os 68% de um desvio e os 95% de dois.

**9.** Alturas: média 170 cm, desvio 8. Que altura deixa só 2,5% das pessoas acima?

> [!resposta] Ver a resolução
>
> Se 2,5% ficam acima e, por simetria, 2,5% abaixo, no meio há 95%. Isso corresponde a $z = 1,96$.
>
> $$
> 170 + 1,96 \cdot 8 = 170 + 15,68 \approx 185,7
> $$
>
> Resposta em centímetros: cerca de 1,86 m.

**10.** Um atleta corre em $z = -2,5$ (tempo menor é melhor) e outro salta em $z = 2$. Quem foi mais raro?

> [!resposta] Ver a resolução
>
> Meça os dois na mesma régua, a dos desvios, do lado que é bom para cada um.
>
> No corredor, tempo menor é melhor: $-2,5$ são 2,5 desvios para o lado bom. No saltador, 2 desvios.
>
> **O corredor** foi mais raro: cerca de $0,6\%$ fazem igual ou melhor, contra $2,3\%$.

## Difícil

**11.** O elevador leva 8 pessoas, com pesos normais de média 75 e desvio 12. Distribuição do peso total? Chance de passar de 680 kg?

> [!resposta] Ver a resolução
>
> Soma de normais independentes é normal. As médias somam e as **variâncias** somam, mas os desvios não.
>
> **Média:** $8 \cdot 75 = 600$. **Variância:** $8 \cdot 12^2 = 8 \cdot 144 = 1152$. **Desvio:** $\sqrt{1152} \approx 33,9$.
>
> $$
> z = \frac{680 - 600}{33,9} \approx 2,36
> $$
>
> Acima disso há cerca de **0,9%**.
>
> Se você multiplicasse o desvio, $8 \cdot 12 = 96$, erraria muito: pesados e leves se compensam.

**12.** Uma máquina enche garrafas com desvio 4 mL. Em quanto regular a média para só 1% sair com menos de 500 mL? ($P(Z < -2,33) \approx 0,01$)

> [!resposta] Ver a resolução
>
> O 500 tem de ficar no ponto $z = -2,33$, que deixa 1% abaixo:
>
> $$
> 500 = \mu - 2,33 \cdot 4
> $$
>
> $\mu = 500 + 9,32 \approx 509,3$ mL.
>
> Ou seja, 9 mL a mais em **todas** as garrafas, por causa do desvio. Com desvio 2 mL, a folga cairia pela metade.

**13.** Jogue uma moeda 100 vezes. Estime a chance de 60 caras ou mais, com a correção de meio ponto.

> [!resposta] Ver a resolução
>
> O número de caras é binomial: média $100 \cdot \frac{1}{2} = 50$ e desvio $\sqrt{100 \cdot \frac{1}{2} \cdot \frac{1}{2}} = 5$.
>
> **Meio ponto.** No histograma, a barra do 60 vai de 59,5 a 60,5. Para incluir o 60 inteiro, comece em 59,5:
>
> $$
> z = \frac{59,5 - 50}{5} = 1,9
> $$
>
> Acima: cerca de **2,9%**. A conta exata dá $2,8\%$. Sem a correção, $z = 2$ daria $2,3\%$, mais longe.

**14.** $A \sim N(100, 9)$ e $B \sim N(104, 16)$ são os tempos de dois corredores, independentes. Chance de $A$ chegar antes?

> [!resposta] Ver a resolução
>
> $A$ chega antes se $A < B$, isto é, se $D = B - A$ é positivo. Estude $D$, que também é normal.
>
> **Média:** $104 - 100 = 4$. **Variância:** as duas somam, mesmo na diferença: $9 + 16 = 25$. Desvio 5.
>
> $$
> z = \frac{0 - 4}{5} = -0,8
> $$
>
> $P(D > 0) = P(Z > -0,8)$, que por simetria é $P(Z < 0,8) \approx 0,79$.
>
> **79%**: quem é 4 segundos melhor ainda perde uma em cada cinco.

**15.** Se 16% dos valores passam de 80 e 2,5% passam de 95, estime a média e o desvio.

> [!resposta] Ver a resolução
>
> Use a regra dos desvios de trás para a frente.
>
> **16% acima.** No meio ficam 68%, e sobram 32%, metade para cada lado: é um desvio. $\mu + \sigma = 80$.
>
> **2,5% acima.** São dois desvios. $\mu + 2\sigma = 95$.
>
> Subtraia uma da outra: $\sigma = 15$. Volte: $\mu = 80 - 15 = 65$.
>
> Prova real: $65 + 2 \cdot 15 = 95$.

## Muito difícil

**16.** Mostre que a curva $e^{-x^2/2}$ muda de curvatura exatamente em $x = \pm 1$.

> [!resposta] Ver a resolução
>
> A curvatura é a segunda derivada.
>
> **Primeira:** pela cadeia, $f' = -xe^{-x^2/2}$.
>
> **Segunda:** pela regra do produto, $-1 \cdot e^{-x^2/2} + (-x)(-x)e^{-x^2/2}$. Ponha em evidência:
>
> $$
> f'' = (x^2 - 1)e^{-x^2/2}
> $$
>
> A exponencial nunca é zero. Então $f'' = 0$ quando $x^2 = 1$: em $x = \pm 1$.
>
> **Troca de sinal:** em $x = 0$ dá $-1$, curva para baixo; em $x = 2$ dá positivo, curva para cima.
>
> Por isso o **desvio** se vê no desenho: é onde o sino para de abrir e começa a se deitar.

**17.** Dois grupos têm o mesmo desvio, e a média de um é só 0,5 desvio maior. Compare as frações dos dois acima de $z = 3$ (medido no menor).

> [!resposta] Ver a resolução
>
> O corte está em $z = 3$ para o grupo menor. Para o outro, cuja média é 0,5 maior, falta menos: $3 - 0,5 = 2,5$.
>
> **No menor:** $P(Z > 3) \approx 0,135\%$. **No maior:** $P(Z > 2,5) \approx 0,62\%$.
>
> $$
> \frac{0,62}{0,135} \approx 4,6
> $$
>
> Quase **5 vezes** mais, e os dois grupos são quase iguais no meio. Uma diferença pequena vira enorme na ponta: cuidado ao comparar campeões para falar de grupos.

**18.** Pais e filhos têm altura média 172, desvio 7, com correlação 0,5 (normal em duas dimensões). O pai tem 186. Ache a altura média e o desvio dos filhos dele. Chance de o filho ser mais alto que o pai?

> [!resposta] Ver a resolução
>
> **Onde está o pai:** $\frac{186 - 172}{7} = 2$ desvios acima.
>
> **A média dos filhos:** só a parte $\rho = 0,5$ do desvio passa adiante: 1 desvio acima.
>
> $$
> 172 + 0,5 \cdot 2 \cdot 7 = 179
> $$
>
> **O desvio dos filhos dele:** saber do pai tira parte da dúvida, com o fator $\sqrt{1 - \rho^2}$: $7\sqrt{0,75} \approx 6,06$.
>
> **Passar do pai:**
>
> $$
> z = \frac{186 - 179}{6,06} \approx 1,15
> $$
>
> Cerca de **12%**. Filhos de pais muito altos são altos, mas em geral menos que o pai: é a regressão à média.

**19.** Mostre que, para $z$ grande, $P(Z > z)$ é menor que $\dfrac{\varphi(z)}{z}$, em que $\varphi$ é a densidade. Estime $P(Z > 5)$.

> [!resposta] Ver a resolução
>
> A cauda é $\int_z^{\infty} \varphi(x)\,dx$. Dentro dela $x > z$, então $\frac{x}{z} > 1$. Multiplicar por ele só aumenta:
>
> $$
> \int_z^{\infty} \varphi(x)\,dx < \frac{1}{z}\int_z^{\infty} x\,\varphi(x)\,dx
> $$
>
> A da direita tem primitiva: a derivada de $\varphi$ é $-x\varphi$, e a integral dá $\varphi(z) - 0$.
>
> $$
> P(Z > z) < \frac{\varphi(z)}{z}
> $$
>
> **Em $z = 5$:** $\varphi(5) = \frac{e^{-12,5}}{\sqrt{2\pi}} \approx 1,49 \cdot 10^{-6}$. Dividido por 5: menos de $3 \cdot 10^{-7}$.
>
> O valor exato é $2,87 \cdot 10^{-7}$, uma em 3,5 milhões. Os físicos exigem “cinco sigmas” para anunciar uma partícula nova.

**20.** Por que $\displaystyle\int_{-\infty}^{\infty} e^{-x^2/2}\,dx = \sqrt{2\pi}$?

> [!resposta] Ver a resolução
>
> Chame a integral de $I$ e calcule $I^2$. Multiplique uma cópia em $x$ por uma em $y$; os expoentes somam:
>
> $$
> I^2 = \iint e^{-(x^2 + y^2)/2}\,dx\,dy
> $$
>
> Agora é um volume sobre o plano, e $x^2 + y^2 = r^2$. Passe para polares, com $dx\,dy = r\,dr\,d\theta$:
>
> $$
> I^2 = \int_0^{2\pi}\int_0^{\infty} re^{-r^2/2}\,dr\,d\theta
> $$
>
> O $r$ que apareceu é o que faltava: a primitiva é $-e^{-r^2/2}$. A de dentro dá $0 - (-1) = 1$. A de fora dá $2\pi$.
>
> $I^2 = 2\pi$, e $I = \sqrt{2\pi} \approx 2,51$.
>
> A primitiva do sino não tem fórmula, e subir uma dimensão resolveu. O $\pi$ aparece porque o sino em 2D é **redondo**.

## Errou algum? Volte aqui

- **1, 2 e 10:** [Escore z](/conceitos/escore-z)
- **3, 6 e 15:** [Regra 68-95-99,7](/conceitos/regra-68-95-99-7)
- **4, 5, 11, 14, 16 e 20:** [Distribuição normal](/conceitos/distribuicao-normal)
- **7, 8, 9, 12, 17 e 19:** [Como usar a tabela da normal](/conceitos/tabela-da-normal)
- **13:** [Aproximar a binomial pela normal](/conceitos/aproximar-a-binomial-pela-normal)
- **18:** [Normal em duas dimensões](/conceitos/normal-em-duas-dimensoes)
