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

## Fácil

**1.** Notas com média 70 e desvio 10. Qual o escore z de 85?

> [!resposta] Ver a resolução
>
> $\frac{85 - 70}{10} = 1,5$

**2.** $z = -2$, média 100, desvio 15. Que valor é esse?

> [!resposta] Ver a resolução
>
> $100 - 30 = 70$

**3.** Em uma normal, que fração está a menos de um desvio da média?

> [!resposta] Ver a resolução
>
> Cerca de **68%**.

**4.** E que fração está **acima** da média?

> [!resposta] Ver a resolução
>
> **Metade**: ela é simétrica.

**5.** $X \sim N(5, 16)$. Quais são a média e o desvio?

> [!resposta] Ver a resolução
>
> Média 5; o 16 é a **variância**: desvio 4.

## Médio

**6.** Pacotes de café: média 500 g, desvio 5 g. Que fração tem menos de 490 g?

> [!resposta] Ver a resolução
>
> $z = -2$: cerca de **2,5%** (metade dos 5% de fora).

**7.** Use $P(Z \le 1,5) \approx 0,9332$. Que fração passa de 85 nas notas do exercício 1?

> [!resposta] Ver a resolução
>
> $1 - 0,9332 \approx 6,7\%$

**8.** Com a mesma tabela, ache $P(-1,5 \le Z \le 1,5)$.

> [!resposta] Ver a resolução
>
> $0,9332 - 0,0668 = 0,8664$

**9.** Alturas: média 170 cm, desvio 8. Que altura deixa só 2,5% das pessoas acima?

> [!resposta] Ver a resolução
>
> $z = 1,96$: $170 + 1,96 \cdot 8 \approx 185,7$ cm.

**10.** Um atleta corre em $z = -2,5$ (tempo menor é melhor) e outro salta em $z = 2$. Quem foi mais raro?

> [!resposta] Ver a resolução
>
> O corredor: 2,5 desvios do lado bom, contra 2.

## Difícil

**11.** O elevador leva 8 pessoas, com pesos normais de média 75 e desvio 12. Distribuição do peso total? Chance de passar de 680 kg?

> [!resposta] Ver a resolução
>
> Média 600; variância $8 \cdot 144 = 1152$, desvio $\approx 33,9$.
>
> $z = \frac{80}{33,9} \approx 2,36$: cerca de **0,9%**.

**12.** Uma máquina enche garrafas com desvio 4 mL. Em quanto regular a média para só 1% sair com menos de 500 mL? ($P(Z < -2,33) \approx 0,01$)

> [!resposta] Ver a resolução
>
> $500 = \mu - 2,33 \cdot 4$: $\mu \approx 509,3$ mL.
>
> Diminuir o desvio economizaria produto em **todas** as garrafas.

**13.** Jogue uma moeda 100 vezes. Estime a chance de 60 caras ou mais, com a correção de meio ponto.

> [!resposta] Ver a resolução
>
> Média 50, desvio 5.
>
> $z = \frac{59,5 - 50}{5} = 1,9$: cerca de **2,9%**. (A conta exata dá 2,8%.)

**14.** $A \sim N(100, 9)$ e $B \sim N(104, 16)$ são os tempos de dois corredores, independentes. Chance de $A$ chegar antes?

> [!resposta] Ver a resolução
>
> $B - A$ tem média 4 e variância $9 + 16 = 25$.
>
> $P(B - A > 0) = P(Z > -0,8) \approx 79\%$

**15.** Se 16% dos valores passam de 80 e 2,5% passam de 95, estime a média e o desvio.

> [!resposta] Ver a resolução
>
> 16% acima: um desvio. 2,5%: dois desvios.
>
> $\sigma = 95 - 80 = 15$ e $\mu = 80 - 15 = 65$.

## Muito difícil

**16.** Mostre que a curva $e^{-x^2/2}$ muda de curvatura exatamente em $x = \pm 1$.

> [!resposta] Ver a resolução
>
> $f' = -xe^{-x^2/2}$ e $f'' = (x^2 - 1)e^{-x^2/2}$.
>
> Zero em $\pm 1$, com troca de sinal.
>
> Por isso o **desvio** se vê no desenho: é onde o sino para de abrir e começa a se deitar.

**17.** Dois grupos têm o mesmo desvio, e a média de um é só 0,5 desvio maior. Compare as frações dos dois acima de $z = 3$ (medido no menor).

> [!resposta] Ver a resolução
>
> No menor: $P(Z > 3) \approx 0,135\%$. No maior: $P(Z > 2,5) \approx 0,62\%$.
>
> Quase **5 vezes** mais. Uma diferença pequena no meio vira enorme na ponta: cuidado ao comparar campeões para falar de grupos.

**18.** Pais e filhos têm altura média 172, desvio 7, com correlação 0,5 (normal em duas dimensões). O pai tem 186. Ache a altura média e o desvio dos filhos dele. Chance de o filho ser mais alto que o pai?

> [!resposta] Ver a resolução
>
> O pai está a 2 desvios. O filho: média $172 + 0,5 \cdot 14 = 179$.
>
> Desvio: $7\sqrt{1 - 0,25} \approx 6,06$.
>
> $z = \frac{186 - 179}{6,06} \approx 1,15$: cerca de **12%**.

**19.** Mostre que, para $z$ grande, $P(Z > z)$ é menor que $\dfrac{\varphi(z)}{z}$, em que $\varphi$ é a densidade. Estime $P(Z > 5)$.

> [!resposta] Ver a resolução
>
> Para $x > z$: $1 < \frac{x}{z}$. Então $\int_z^{\infty} \varphi(x)\,dx < \frac{1}{z}\int_z^{\infty} x\varphi(x)\,dx = \frac{\varphi(z)}{z}$.
>
> $\varphi(5) \approx 1,49 \cdot 10^{-6}$: menos de $3 \cdot 10^{-7}$.
>
> Uma em 3,5 milhões: os físicos exigem “cinco sigmas” para anunciar uma partícula nova.

**20.** Por que $\displaystyle\int_{-\infty}^{\infty} e^{-x^2/2}\,dx = \sqrt{2\pi}$?

> [!resposta] Ver a resolução
>
> Chame de $I$ e calcule $I^2$ como integral dupla de $e^{-(x^2 + y^2)/2}$ no plano.
>
> Em polares: $\int_0^{2\pi}\int_0^{\infty} re^{-r^2/2}\,dr\,d\theta = 2\pi \cdot 1$.
>
> $I = \sqrt{2\pi}$. Não há fórmula para a primitiva; subir uma dimensão resolveu. O $\pi$ aparece porque o sino em 2D é **redondo**.

## Errou algum? Volte aqui

- **1, 2 e 10:** [Escore z](/conceitos/escore-z)
- **3, 6 e 15:** [Regra 68-95-99,7](/conceitos/regra-68-95-99-7)
- **4, 5, 11, 14, 16 e 20:** [Distribuição normal](/conceitos/distribuicao-normal)
- **7, 8, 9, 12, 17 e 19:** [Como usar a tabela da normal](/conceitos/tabela-da-normal)
- **13:** [Aproximar a binomial pela normal](/conceitos/aproximar-a-binomial-pela-normal)
- **18:** [Normal em duas dimensões](/conceitos/normal-em-duas-dimensoes)
