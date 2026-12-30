> [!definicao]
>
> Na **série geométrica**, cada termo é o anterior vezes uma **razão** $r$. Se $\lvert r \rvert < 1$, ela converge, e a soma é:

$$
\verde{a} + a\lilas{r} + a\lilas{r}^2 + a\lilas{r}^3 + \ldots = \frac{\verde{a}}{1 - \lilas{r}}
$$

> [!analogia] A bola que quica
>
> Uma bola cai de 1 metro e volta a 60% da altura. Depois, a 60% disso. E assim por diante. Quica **infinitas** vezes, cada vez mais baixo. Quanto ela sobe ao todo? $0,6 + 0,36 + 0,216 + \ldots$ É uma série geométrica, e dá exatamente **1,5 metro**.

```figura
titulo: Cada barra é a anterior vezes r
plano: 0 12.6 -0.3 5.4
altura: 260
marcas: 2 1
controle: r 0.1 0.9 0.6 0.05
leitura: 10 termos: {soma(r^(k-1),1,10)}   infinitos: {1/(1-r)}
retangulos lilas: r^(piso(x)-1) 1 11 10 0
segmento verde: 0 1/(1-r) 12 1/(1-r)
pontos verde: (1-r^k)/(1-r) 1 11
```

As barras são os termos. Os pontos são as somas, que sobem até a linha.

## De onde vem a fórmula

Chame a soma de $S$. Multiplique por $r$ e subtraia. Tudo cancela, menos o primeiro:

$$
S = a + ar + ar^2 + ar^3 + \ldots
$$
$$
rS = \phantom{a + {}} ar + ar^2 + ar^3 + \ldots
$$
$$
S - rS = a \quad\Rightarrow\quad S = \frac{a}{1 - r}
$$

Isso só é honesto quando a série converge. Com $n$ termos, a conta exata é $S_n = a\frac{1 - r^n}{1 - r}$, e o $r^n$ só some se $\lvert r \rvert < 1$.

## Usar

**$\sum_{n=0}^{\infty} 5\left(\frac{2}{3}\right)^n$.**

### 1. Primeiro termo

$n = 0$: $a = 5$

### 2. Razão

$r = \frac{2}{3}$

### 3. Converge?

$\frac{2}{3} < 1$: sim

### 4. Some

$\frac{5}{1 - \frac{2}{3}} = 15$

> [!atencao] Onde o índice começa
>
> Em $\sum_{n=2}^{\infty} \left(\frac{1}{3}\right)^n$, o primeiro termo é $\frac{1}{9}$, e não 1. Soma: $\frac{1/9}{2/3} = \frac{1}{6}$. Escreva os três primeiros termos e não erra.

## Achar a razão escondida

$$
\sum_{n=1}^{\infty} \frac{2^{n+1}}{5^n} = \frac{4}{5} + \frac{8}{25} + \frac{16}{125} + \ldots
$$

Divida o segundo pelo primeiro: $r = \frac{2}{5}$. Soma: $\frac{4/5}{3/5} = \frac{4}{3}$.

## Razão negativa

$1 - \frac{1}{2} + \frac{1}{4} - \frac{1}{8} + \ldots$ tem $r = -\frac{1}{2}$: $\frac{1}{1 + \frac{1}{2}} = \frac{2}{3}$.

## Quando diverge

| Razão | O que acontece |
| --- | --- |
| $\lvert r \rvert < 1$ | converge |
| $r \ge 1$ | cresce sem parar |
| $r = -1$ | pula: $a, 0, a, 0, \ldots$ |
| $r < -1$ | pula cada vez mais longe |

> [!nao] Usar a fórmula com r = 2
>
> $1 + 2 + 4 + \ldots = \frac{1}{1 - 2} = -1$? Absurdo. **Confira $\lvert r \rvert < 1$ primeiro.**

## Dízima vira fração

$0,272727\ldots = \frac{27}{100} + \frac{27}{100^2} + \ldots$ com $a = \frac{27}{100}$ e $r = \frac{1}{100}$:

$$
\frac{27/100}{99/100} = \frac{27}{99} = \frac{3}{11}
$$

E $0,999\ldots = \frac{9/10}{9/10} = 1$. **Igual** a 1, e não “quase”.

## O remédio que se acumula

Você toma 200 mg por dia, e o corpo elimina 70% até o dia seguinte. Quanto há no corpo, logo após a dose, depois de muito tempo?

$$
200 + 200(0,3) + 200(0,3)^2 + \ldots = \frac{200}{0,7} \approx 286 \text{ mg}
$$

O remédio não se acumula para sempre: ele **estabiliza**. É assim que se calcula uma dose de manutenção.

## Indo mais fundo: quanto vale receber para sempre

Alguém oferece R\$ 1.000 por ano, **para sempre**. Quanto você pagaria por isso? Infinito? Não. Mil reais daqui a 100 anos valem quase nada hoje. Com juros de 10% ao ano, mil reais no ano que vem valem $\frac{1000}{1,1}$ hoje. No outro, $\frac{1000}{1,1^2}$:

$$
\frac{1000}{1,1} + \frac{1000}{1,1^2} + \ldots = \frac{1000/1,1}{1 - 1/1,1} = \frac{1000}{0,1} = 10.000
$$

Um pagamento eterno vale **dez mil reais**, e a conta final é bonita: parcela dividida pelos juros. O teste do bom senso: ponha 10 mil a 10% ao ano, e eles rendem mil por ano, para sempre, sem mexer no que foi guardado. Com esse raciocínio se avaliam empresas, aluguéis e aposentadorias.

## Treine

**1.** $3 + 1 + \frac{1}{3} + \frac{1}{9} + \ldots$

> [!resposta] Ver a resposta
>
> $\frac{3}{1 - \frac{1}{3}} = \frac{9}{2}$.

**2.** $0,151515\ldots$ em fração.

> [!resposta] Ver a resposta
>
> $\frac{15}{99} = \frac{5}{33}$.

**3.** Para quais $x$ converge $\sum_{n=0}^{\infty} (2x)^n$, e quanto vale?

> [!resposta] Ver a resposta
>
> $\lvert x \rvert < \frac{1}{2}$, e vale $\frac{1}{1 - 2x}$.
