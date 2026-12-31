> [!analogia] Metade do bolo que sobrou
>
> Coma metade do bolo, depois metade do que sobrou, depois metade de novo, para sempre. São infinitas garfadas, e você nunca passa de **um** bolo. Mas nem toda soma infinita se comporta: tudo depende de as parcelas encolherem **rápido o bastante**.

```figura
titulo: As somas parciais encostam no 1
plano: -0.4 10.6 -0.12 1.25
altura: 220
marcas: 2 0.5
controle: n 1 10 3 1
leitura: depois de {n} garfadas: {1-0.5^n} do bolo
segmento ambar: 0 1 10.6 1
retangulos verde: 1-0.5^x 0.5 n+0.5 n 0.5
```

## Fácil

**1.** Para onde vai a sequência $a_n = \dfrac{6n + 1}{2n - 3}$?

> [!resposta] Ver a resolução
>
> Só o maior grau manda: $\frac{6n}{2n} = 3$.

**2.** Quanto vale $1 + \dfrac{1}{5} + \dfrac{1}{25} + \cdots$?

> [!resposta] Ver a resolução
>
> Geométrica de razão $\frac{1}{5}$.
>
> $\frac{1}{1 - \frac{1}{5}} = \frac{5}{4}$

**3.** $\displaystyle\sum \frac{n}{3n + 1}$ converge?

> [!resposta] Ver a resolução
>
> Os termos vão para $\frac{1}{3}$, e não para zero.
>
> Somar infinitas vezes quase $\frac{1}{3}$ explode: **diverge**.

**4.** $\displaystyle\sum \frac{1}{n^3}$ converge? E $\displaystyle\sum \frac{1}{\sqrt{n}}$?

> [!resposta] Ver a resolução
>
> Séries $p$: convergem só com $p > 1$.
>
> $p = 3$: converge. $p = \frac{1}{2}$: diverge.

**5.** As somas parciais de uma série são $S_n = 5 - \dfrac{1}{n}$. Quanto vale a série?

> [!resposta] Ver a resolução
>
> O valor da série é para onde as somas vão: **5**.

## Médio

**6.** Escreva $0,363636\ldots$ como fração, usando série.

> [!resposta] Ver a resolução
>
> $0,36 + 0,0036 + \cdots$: primeiro termo $\frac{36}{100}$, razão $\frac{1}{100}$.
>
> $\frac{36/100}{99/100} = \frac{36}{99} = \frac{4}{11}$

**7.** $\displaystyle\sum_{n=1}^{\infty} \frac{1}{n(n + 2)}$

> [!resposta] Ver a resolução
>
> $\frac{1}{n(n + 2)} = \frac{1}{2}\left(\frac{1}{n} - \frac{1}{n + 2}\right)$
>
> Quase tudo cancela. Sobram os dois primeiros: $\frac{1}{2}\left(1 + \frac{1}{2}\right) = \frac{3}{4}$.

**8.** $\displaystyle\sum_{n=0}^{\infty} \frac{2^n + 3^n}{6^n}$

> [!resposta] Ver a resolução
>
> Separe em duas geométricas: razões $\frac{1}{3}$ e $\frac{1}{2}$.
>
> $\frac{3}{2} + 2 = \frac{7}{2}$

**9.** Uma bola cai de 2 m e volta a 75% da altura, sempre. Quanto ela percorre ao todo?

> [!resposta] Ver a resolução
>
> Queda: 2. Depois, sobe e desce cada quique: $2 \cdot (1,5 + 1,125 + \cdots)$.
>
> $2 + 2 \cdot \frac{1,5}{0,25} = 14$ m

**10.** Para onde vai $a_n = \left(1 + \dfrac{2}{n}\right)^n$?

> [!resposta] Ver a resolução
>
> É o molde do número $e$: vai para $e^2 \approx 7,39$.

## Difícil

**11.** Mostre que a harmônica $1 + \frac{1}{2} + \frac{1}{3} + \cdots$ diverge, agrupando termos.

> [!resposta] Ver a resolução
>
> $\frac{1}{3} + \frac{1}{4} > \frac{1}{2}$. Os 4 seguintes, até $\frac{1}{8}$, também somam mais que $\frac{1}{2}$. Os 8 seguintes, idem.
>
> Dá para juntar **infinitas metades**. A soma passa de qualquer número.

**12.** Quantos termos da harmônica são precisos para passar de 10?

> [!resposta] Ver a resolução
>
> A soma até $n$ é perto de $\ln n + 0,577$.
>
> $\ln n \approx 9,423$, então $n \approx e^{9,423} \approx 12.370$
>
> Ela cresce sem parar, mas com uma preguiça enorme.

**13.** $\displaystyle\sum_{n=1}^{\infty} \ln\frac{n}{n + 1}$ converge?

> [!resposta] Ver a resolução
>
> $\ln\frac{n}{n + 1} = \ln n - \ln(n + 1)$: telescópica.
>
> $S_n = -\ln(n + 1) \to -\infty$. **Diverge**, mesmo com os termos indo a zero.

**14.** Um remédio perde 60% por dia no corpo. Tomando 100 mg todo dia, quanto há logo depois de cada dose, a longo prazo?

> [!resposta] Ver a resolução
>
> Sobra 40% de cada dose anterior: $100(1 + 0,4 + 0,4^2 + \cdots)$.
>
> $\frac{100}{0,6} \approx 167$ mg. O nível estabiliza, não cresce sem fim.

**15.** $a_1 = 1$ e $a_{n+1} = \sqrt{2 + a_n}$. Para onde vai?

> [!resposta] Ver a resolução
>
> Se ela se acomoda em $L$, então $L = \sqrt{2 + L}$.
>
> $L^2 - L - 2 = 0$: $L = 2$ ou $L = -1$.
>
> Raiz não é negativa: vai para **2**. (Ela sobe sempre e nunca passa de 2, então de fato se acomoda.)

## Muito difícil

**16.** $\displaystyle\sum_{n=1}^{\infty} \frac{2n + 1}{n^2(n + 1)^2}$

> [!resposta] Ver a resolução
>
> $\frac{1}{n^2} - \frac{1}{(n + 1)^2} = \frac{(n + 1)^2 - n^2}{n^2(n + 1)^2} = \frac{2n + 1}{n^2(n + 1)^2}$. É ela mesma!
>
> Telescópica: sobra só o primeiro, **1**.

**17.** Uma formiga anda 1 cm por minuto em um elástico de 1 m. A cada minuto, o elástico estica mais 1 m, por igual. Ela chega à outra ponta?

> [!resposta] Ver a resolução
>
> No minuto $n$, ela anda $\frac{1}{100n}$ da **fração** do elástico. Esticar não muda a fração já andada.
>
> Total: $\frac{1}{100}\left(1 + \frac{1}{2} + \frac{1}{3} + \cdots\right)$. A harmônica não tem limite: passa de 1.
>
> **Chega**, depois de uns $e^{100}$ minutos. A paciência é infinita também.

**18.** Tire da harmônica todos os termos com algarismo 9 no denominador. A soma ainda é infinita?

> [!resposta] Ver a resolução
>
> De 1 a 9 sobram 8 termos, cada um no máximo 1. De 10 a 99, $8 \cdot 9 = 72$, cada um no máximo $\frac{1}{10}$. Depois, $8 \cdot 81$, no máximo $\frac{1}{100}$.
>
> Soma menor que $8\left(1 + \frac{9}{10} + \frac{81}{100} + \cdots\right) = 80$. **Converge!**
>
> Números grandes quase sempre têm um 9.

**19.** Ache $\displaystyle\sum_{n=1}^{\infty} \frac{F_n}{10^n}$, com $F$ de Fibonacci: $1, 1, 2, 3, 5, 8, \ldots$

> [!resposta] Ver a resolução
>
> Chame de $S$. Como $F_n = F_{n-1} + F_{n-2}$: $S = \frac{1}{10} + \frac{S}{10} + \frac{S}{100}$.
>
> $S \cdot \frac{89}{100} = \frac{1}{10}$: $S = \frac{10}{89} \approx 0,11236$.
>
> Olhe as casas: $0,1\ 1\ 2\ 3\ 5\ \ldots$ com o “vai um” no 8.

**20.** $\displaystyle\lim_{n \to \infty} \sqrt[n]{n!} \cdot \frac{1}{n}$

> [!resposta] Ver a resolução
>
> Tire logaritmo: $\frac{1}{n}\sum_{k=1}^{n} \ln\frac{k}{n}$, uma soma de Riemann.
>
> $\int_0^1 \ln x\, dx = -1$.
>
> O limite é $e^{-1} \approx 0,368$. É a semente da fórmula de Stirling.

## Errou algum? Volte aqui

- **1, 10, 15 e 20:** [Limite de uma sequência](/conceitos/limite-de-uma-sequencia)
- **3 e 5:** [O que é uma série infinita](/conceitos/o-que-e-uma-serie)
- **2, 6, 9, 14 e 19:** [Série geométrica](/conceitos/serie-geometrica)
- **7, 13 e 16:** [Séries telescópicas](/conceitos/series-telescopicas)
- **4, 11, 12, 17 e 18:** [Série harmônica e séries p](/conceitos/serie-harmonica-e-series-p)
- **8:** [Propriedades das séries e teste da divergência](/conceitos/propriedades-das-series)
