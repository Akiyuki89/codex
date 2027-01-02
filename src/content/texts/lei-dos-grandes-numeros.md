> [!definicao]
>
> Se $X_1, X_2, \dots$ são independentes, com a mesma distribuição e média $\mu$, então a média das $n$ primeiras se aproxima de $\mu$ quando $n$ cresce:

$$
\bar{X}_n = \frac{X_1 + X_2 + \cdots + X_n}{n} \;\longrightarrow\; \mu
$$

> [!analogia] O cassino nunca aposta
>
> Você joga dez vezes na roleta: pode sair rico ou pobre. O cassino joga **um milhão** de vezes por mês, contra todo mundo. Para ele, não há sorte: a média de 2,7% de lucro por real apostado chega sempre, como um salário. O mesmo jogo é aventura para um e rotina para o outro. A diferença é só o $n$.

```figura
titulo: O funil se fecha em volta da média
plano: -20 520 -0.06 1.06
altura: 270
marcas: 100 0.5
controle: n 10 500 50 10
leitura: lilás: 520 lançamentos sorteados. Com {n}, 95% das vezes a fração de caras fica entre {100*(0.5-0.98/raiz(n))}% e {100*(0.5+0.98/raiz(n))}%
entre verde: 0.5-0.98/raiz(x) 0.5+0.98/raiz(x) 5 520
segmento lilas: 10 0.300 20 0.400
segmento lilas: 20 0.400 30 0.500
segmento lilas: 30 0.500 40 0.450
segmento lilas: 40 0.450 50 0.420
segmento lilas: 50 0.420 60 0.400
segmento lilas: 60 0.400 70 0.429
segmento lilas: 70 0.429 80 0.400
segmento lilas: 80 0.400 90 0.400
segmento lilas: 90 0.400 100 0.410
segmento lilas: 100 0.410 110 0.436
segmento lilas: 110 0.436 120 0.458
segmento lilas: 120 0.458 130 0.454
segmento lilas: 130 0.454 140 0.464
segmento lilas: 140 0.464 150 0.467
segmento lilas: 150 0.467 160 0.469
segmento lilas: 160 0.469 170 0.471
segmento lilas: 170 0.471 180 0.494
segmento lilas: 180 0.494 190 0.489
segmento lilas: 190 0.489 200 0.490
segmento lilas: 200 0.490 210 0.490
segmento lilas: 210 0.490 220 0.505
segmento lilas: 220 0.505 230 0.513
segmento lilas: 230 0.513 240 0.504
segmento lilas: 240 0.504 250 0.500
segmento lilas: 250 0.500 260 0.504
segmento lilas: 260 0.504 270 0.507
segmento lilas: 270 0.507 280 0.504
segmento lilas: 280 0.504 290 0.500
segmento lilas: 290 0.500 300 0.503
segmento lilas: 300 0.503 310 0.494
segmento lilas: 310 0.494 320 0.491
segmento lilas: 320 0.491 330 0.482
segmento lilas: 330 0.482 340 0.482
segmento lilas: 340 0.482 350 0.483
segmento lilas: 350 0.483 360 0.486
segmento lilas: 360 0.486 370 0.489
segmento lilas: 370 0.489 380 0.489
segmento lilas: 380 0.489 390 0.487
segmento lilas: 390 0.487 400 0.485
segmento lilas: 400 0.485 410 0.493
segmento lilas: 410 0.493 420 0.495
segmento lilas: 420 0.495 430 0.498
segmento lilas: 430 0.498 440 0.491
segmento lilas: 440 0.491 450 0.489
segmento lilas: 450 0.489 460 0.493
segmento lilas: 460 0.493 470 0.491
segmento lilas: 470 0.491 480 0.500
segmento lilas: 480 0.500 490 0.504
segmento lilas: 490 0.504 500 0.502
segmento lilas: 500 0.502 510 0.496
segmento lilas: 510 0.496 520 0.496
segmento neutro: 0 0.5 520 0.5
segmento ambar: n 0.5-0.98/raiz(n) n 0.5+0.98/raiz(n)
```

## Em números

Lançando moedas:

| Lançamentos | Faixa de 95% das vezes |
| --- | --- |
| 10 | 19% a 81% |
| 100 | 40% a 60% |
| 1 000 | 47% a 53% |
| 10 000 | 49% a 51% |

```conta
De onde vem a faixa de 100 lançamentos
\sigma = \sqrt{0,5 \cdot 0,5} = 0,5 | o desvio de um lançamento, contando cara como 1
\frac{\sigma}{\sqrt{n}} = \frac{0,5}{\sqrt{100}} = 0,05 | o desvio da média de 100
1,96 \cdot 0,05 \approx 0,098 | 95% do sino cabe em 1,96 desvio para cada lado
0,5 \pm 0,098 \to 40\% \text{ a } 60\% | a linha da tabela
```

Para o erro cair **10 vezes**, são precisos **100 vezes** mais lançamentos: o desvio da média é $\frac{\sigma}{\sqrt{n}}$.

## Por que é verdade

Pela [desigualdade de Chebyshev](/conceitos/desigualdades-de-markov-e-chebyshev), com o desvio da média $\frac{\sigma}{\sqrt{n}}$:

```conta
A prova em cinco linhas
E(\bar{X}_n) = \frac{\mu + \mu + \cdots + \mu}{n} = \mu | a média das médias é a própria $\mu$
\text{Var}(\bar{X}_n) = \frac{n\sigma^2}{n^2} = \frac{\sigma^2}{n} | variâncias somam, e o $\frac{1}{n}$ sai ao quadrado
\varepsilon = k \cdot \frac{\sigma}{\sqrt{n}} \Rightarrow k = \frac{\varepsilon\sqrt{n}}{\sigma} | a folga $\varepsilon$, contada em desvios
P\big(\lvert \bar{X}_n - \mu \rvert \ge \varepsilon\big) \le \frac{1}{k^2} = \frac{\sigma^2}{n\varepsilon^2} | Chebyshev
\frac{\sigma^2}{n\varepsilon^2} \to 0 | o $n$ está embaixo: crescendo, a chance de estar longe some
```

```conta
Com a moeda: $\sigma^2 = 0,25$ e folga de 1 ponto, $\varepsilon = 0,01$
n = 10\,000: \quad \frac{0,25}{10\,000 \cdot 0,0001} = 0,25 | no máximo 25% de chance de errar por 1 ponto
n = 1\,000\,000: \quad \frac{0,25}{1\,000\,000 \cdot 0,0001} = 0,0025 | com cem vezes mais, no máximo 0,25%
```

Escolha qualquer folga $\varepsilon$, por menor que seja. O lado direito vai a zero quando $n$ cresce. Fim da prova.

## O que ela não diz

**Não diz que os números se equilibram.** Em 10 000 lançamentos, é normal haver 100 caras a mais que coroas. Em um milhão, 1000 a mais. A **diferença cresce**; a **porcentagem** é que se aproxima.

```conta
A diferença cresce, a porcentagem encolhe
\text{caras} - \text{coroas} = \text{soma de } \pm 1 | cada lançamento soma 1 ou tira 1: desvio $\sqrt{n}$
\sqrt{10\,000} = 100 \qquad \frac{100}{10\,000} = 1\% | diferença típica, e quanto ela é do total
\sqrt{1\,000\,000} = 1\,000 \qquad \frac{1\,000}{1\,000\,000} = 0,1\% | a diferença é 10 vezes maior, e a fatia, 10 vezes menor
```

 Por isso a [falácia do apostador](/conceitos/falacia-do-apostador) é falácia.

**Não diz quando.** “Grande” depende do desvio. Para a moeda, 1000 é bastante. Para bilhetes de loteria, 1000 não é nada.

> [!atencao] Precisa existir média
>
> Com cauda muito pesada ([Pareto](/conceitos/distribuicao-de-pareto) com $\alpha \le 1$), a média nunca sossega: de tempos em tempos vem um valor que a joga longe, para sempre.

## Fraca e forte

- **Fraca:** para cada $n$ grande, é improvável estar longe.
- **Forte:** com probabilidade 1, a sequência inteira **entra e fica** perto.

Para usar no dia a dia, a diferença não importa. Para quem prova teoremas, sim.

> [!sim] Ela justifica quase tudo
>
> Pesquisas eleitorais, seguros, testes de remédio e a [simulação de Monte Carlo](/conceitos/simulacao-de-monte-carlo) se apoiam nela: a média do que você **vê** serve para falar da média que você **não vê**.

## Treine

**1.** O desvio de uma medida é 8. Qual o desvio da média de 64 medidas?

> [!resposta] Ver a resposta
>
> O desvio da média é $\frac{\sigma}{\sqrt{n}}$:
>
> $$
> \frac{8}{\sqrt{64}} = \frac{8}{8} = 1
> $$

**2.** Para reduzir o erro pela metade, quantas vezes mais dados?

> [!resposta] Ver a resposta
>
> Queremos $\frac{\sigma}{\sqrt{kn}} = \frac{1}{2} \cdot \frac{\sigma}{\sqrt{n}}$.
>
> $$
> \sqrt{k} = 2 \quad\Rightarrow\quad k = 4
> $$
>
> **4 vezes** mais dados.

**3.** Em qual hospital há mais dias com mais de 60% de meninos: o de 15 partos por dia ou o de 45?

> [!resposta] Ver a resposta
>
> **No de 15.** O desvio da porcentagem é $\frac{0{,}5}{\sqrt{n}}$:
>
> Com 15: $\frac{0{,}5}{3{,}87} \approx 12{,}9\%$. Com 45: $\frac{0{,}5}{6{,}71} \approx 7{,}5\%$.
>
> Passar de 60% está a menos de 1 desvio no primeiro e a mais de 1 no segundo.
>
> As chances exatas: 15% dos dias contra 7%.
