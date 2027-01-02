> [!definicao]
>
> A **odds** (chance a favor) de um evento de probabilidade $p$ compara acontecer com não acontecer:

$$
\text{odds} = \frac{p}{1-p} \qquad p = \frac{\text{odds}}{1 + \text{odds}}
$$

> [!analogia] O placar do campeonato
>
> Seu time ganhou 3 jogos para cada 1 que perdeu. Você pode dizer “3 para 1”: essa é a odds, 3. Ou pode dizer “ganhou 3 em cada **4**”: essa é a probabilidade, 75%. O 4 é o total. A odds compara os dois lados, e a probabilidade compara um lado com o todo.

```figura
titulo: Os dois lados da balança
plano: -0.05 1.05 -0.9 9.6
altura: 260
marcas: 0.25 3
controle: p 0.05 0.9 0.75 0.05
leitura: p = {100*p}% é o mesmo que odds {p/(1-p)}
curva verde: x/(1-x) 0 0.905
segmento neutro: 0 1 1 1
ponto ambar: p p/(1-p)
```

| Probabilidade | Odds | Em palavras |
| --- | --- | --- |
| 10% | $0{,}11$ | 1 para 9 |
| 50% | $1$ | 1 para 1 |
| 75% | $3$ | 3 para 1 |
| 90% | $9$ | 9 para 1 |
| 99% | $99$ | 99 para 1 |

## De onde vem a fórmula da volta

A primeira fórmula é a definição. A segunda sai dela, isolando o $p$.

```conta
Da odds de volta para a probabilidade
o = \frac{p}{1 - p} | chame a odds de $o$
o(1 - p) = p | multiplique os dois lados por $1 - p$
o - op = p | distribua o $o$
o = p + op | junte o que tem $p$ do mesmo lado
o = p(1 + o) | ponha o $p$ em evidência
p = \frac{o}{1 + o} | divida por $1 + o$
```

```conta
Ida e volta com 75%
o = \frac{0,75}{1 - 0,75} = \frac{0,75}{0,25} = 3 | 3 para 1
p = \frac{3}{1 + 3} = \frac{3}{4} = 0,75 | voltou ao começo
```

## Passo a passo

**Ir de 80% para odds:** $\frac{0{,}8}{1 - 0{,}8} = \frac{0{,}8}{0{,}2} = 4$.

**Voltar de odds 1,5:** $\frac{1{,}5}{1 + 1{,}5} = \frac{1{,}5}{2{,}5} = 0{,}6 = 60\%$.

## A cotação das apostas

Um site paga **2,50** para cada real apostado em um time. A probabilidade embutida é $\frac{1}{2{,}50} = 40\%$.

**As três cotações de um jogo: 2,00, 3,40 e 3,80.** Somando os inversos:

```conta
Por que o inverso, e quanto soma
p \cdot 2,50 = 1 | aposta justa: o que volta em média empata com R\$ 1 apostado
p = \frac{1}{2,50} = 0,40 | isole o $p$: daí vem o inverso da cotação
\frac{1}{2,00} = 0,500 \quad \frac{1}{3,40} \approx 0,294 \quad \frac{1}{3,80} \approx 0,263 | vitória, empate e derrota
0,500 + 0,294 + 0,263 = 1,057 | some as três
```

Passou de 1! Esses 5,7% são o **lucro da casa**. Nenhuma probabilidade de verdade soma mais que 1. É por isso que, a longo prazo, a casa ganha.

## Comparar dois grupos

**De 100 que tomaram o remédio, 10 adoeceram. De 100 que não tomaram, 20.**

### 1. Risco relativo

$\frac{0{,}10}{0{,}20} = 0{,}5$: metade do risco

### 2. Odds de cada grupo

$\frac{10}{90} = 0{,}111$ e $\frac{20}{80} = 0{,}25$

### 3. Razão de odds

$\frac{0{,}111}{0{,}25} \approx 0{,}44$

```conta
As três contas abertas
\frac{10}{100} = 0,10 \qquad \frac{20}{100} = 0,20 | o risco de cada grupo: doentes sobre o total
\frac{0,10}{0,20} = 0,5 | risco relativo
\frac{10}{90} \approx 0,111 \qquad \frac{20}{80} = 0,25 | a odds: doentes sobre **não** doentes
\frac{10}{90} \cdot \frac{80}{20} = \frac{800}{1\,800} = \frac{4}{9} \approx 0,44 | dividir por uma fração é multiplicar pela inversa
```

> [!atencao] Razão de odds não é “vezes o risco”
>
> Se 90% de um grupo e 50% do outro melhoraram, o risco relativo é $1{,}8$, mas a razão de odds é $9$. Uma manchete dizendo “9 vezes mais chance de melhorar” está errada. As duas só ficam parecidas quando o evento é **raro**.

```conta
O exemplo dos 9
\frac{0,9}{0,5} = 1,8 | o risco relativo
\frac{0,9}{0,1} = 9 \qquad \frac{0,5}{0,5} = 1 | as odds de cada grupo
\frac{9}{1} = 9 | a razão de odds: muito longe de 1,8
```

> [!sim] Por que alguém usaria odds
>
> Para [atualizar com Bayes](/conceitos/teorema-de-bayes), basta multiplicar a odds. E o logaritmo dela vai de $-\infty$ a $+\infty$, perfeito para a [regressão logística](/conceitos/regressao-logistica-em-formulas).

## Treine

**1.** Passe 20% para odds.

> [!resposta] Ver a resposta
>
> Acontecer: $0{,}2$. Não acontecer: $1 - 0{,}2 = 0{,}8$.
>
> $$
> \frac{0{,}2}{0{,}8} = \frac{2}{8} = \frac{1}{4} = 0{,}25
> $$
>
> É **1 para 4**.

**2.** Odds de 7 para 3 a favor: qual a probabilidade?

> [!resposta] Ver a resposta
>
> São 7 a favor e 3 contra: $7 + 3 = 10$ no total.
>
> $$
> \frac{7}{10} = 70\%
> $$
>
> Pela fórmula: $\frac{7/3}{1 + 7/3} = \frac{7/3}{10/3} = \frac{7}{10}$ ✓

**3.** Uma cotação de 1,25 embute que probabilidade?

> [!resposta] Ver a resposta
>
> O inverso da cotação:
>
> $$
> \frac{1}{1{,}25} = \frac{100}{125} = \frac{4}{5} = 80\%
> $$
