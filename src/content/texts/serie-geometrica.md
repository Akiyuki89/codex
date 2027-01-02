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

Comece com um número **finito** de termos. Aí toda conta é permitida.

```conta
A soma de $n$ termos
S_n = a + ar + ar^2 + \ldots + ar^{n-1} | os $n$ primeiros termos
rS_n = ar + ar^2 + \ldots + ar^{n-1} + ar^n | multiplique tudo por $r$: cada termo vira o seguinte
S_n - rS_n = a - ar^n | subtraia: o meio é igual e cancela; ficam o primeiro e o último
S_n(1 - r) = a(1 - r^n) | ponha $S_n$ em evidência de um lado e $a$ do outro
S_n = a \cdot \frac{1 - r^n}{1 - r} | divida por $1 - r$, que não é zero se $r \neq 1$
```

```conta
Agora, infinitos termos
\lvert r \rvert < 1 \Rightarrow r^n \to 0 | multiplicar muitas vezes por um número menor que 1 leva a zero
S = a \cdot \frac{1 - 0}{1 - r} = \frac{a}{1 - r} | o pedaço $r^n$ some
```

Com números, a bola que quica: $a = 0,6$ e $r = 0,6$ dão $\frac{0,6}{1 - 0,6} = \frac{0,6}{0,4} = 1,5$ metro. Somando à mão: $0,6$; $0,96$; $1,176$; $1,306$; $1,383$… está indo para 1,5.

## Usar

**$\sum_{n=0}^{\infty} 5\left(\frac{2}{3}\right)^n$.**

```conta
Identificar e somar
n = 0: \; a = 5 \cdot \left(\frac{2}{3}\right)^0 = 5 | o primeiro termo de verdade
r = \frac{2}{3} < 1 | o número que se repete multiplicando: pode usar a fórmula
S = \frac{5}{1 - \frac{2}{3}} = \frac{5}{\frac{1}{3}} | $1 - \frac{2}{3} = \frac{1}{3}$
= 5 \cdot 3 = 15 | dividir por $\frac{1}{3}$ é multiplicar por 3
```

As somas parciais: $5$; $8,33$; $10,56$; $12,04$; $13,02$. Depois de 20 termos, $14,995$.

> [!atencao] Onde o índice começa
>
> Em $\sum_{n=2}^{\infty} \left(\frac{1}{3}\right)^n$, o primeiro termo é $\frac{1}{9}$, e não 1. Soma: $\frac{1/9}{2/3} = \frac{1}{6}$. Escreva os três primeiros termos e não erra.

## Achar a razão escondida

$$
\sum_{n=1}^{\infty} \frac{2^{n+1}}{5^n} = \frac{4}{5} + \frac{8}{25} + \frac{16}{125} + \ldots
$$

```conta
Achar $a$ e $r$
\frac{2^{n+1}}{5^n} = \frac{2 \cdot 2^n}{5^n} = 2\left(\frac{2}{5}\right)^n | separe um 2 e junte as potências de mesmo expoente
r = \frac{8}{25} \div \frac{4}{5} = \frac{8}{25} \cdot \frac{5}{4} = \frac{2}{5} | confira: o segundo termo dividido pelo primeiro
a = 2 \cdot \frac{2}{5} = \frac{4}{5} | o índice começa em $n = 1$
S = \frac{\frac{4}{5}}{1 - \frac{2}{5}} = \frac{4}{5} \cdot \frac{5}{3} = \frac{4}{3} | $1 - \frac{2}{5} = \frac{3}{5}$; inverta e multiplique
```

## Razão negativa

$1 - \frac{1}{2} + \frac{1}{4} - \frac{1}{8} + \ldots$ tem $r = -\frac{1}{2}$, porque cada termo é o anterior vezes $-\frac{1}{2}$.

```conta
O sinal entra na conta
\lvert r \rvert = \frac{1}{2} < 1 | converge
S = \frac{1}{1 - \left(-\frac{1}{2}\right)} = \frac{1}{\frac{3}{2}} | menos com menos dá mais
= \frac{2}{3} \approx 0,667 | inverta a fração
1;\ 0,5;\ 0,75;\ 0,625;\ 0,6875 \ldots | as somas pulam em volta de 0,667 e se aproximam
```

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

```conta
$0,272727\ldots$ em fração
0,27 + 0,0027 + 0,000027 + \ldots | separe de dois em dois algarismos, o tamanho do bloco que repete
a = \frac{27}{100} \qquad r = \frac{1}{100} | cada bloco é o anterior dividido por 100
S = \frac{\frac{27}{100}}{1 - \frac{1}{100}} = \frac{\frac{27}{100}}{\frac{99}{100}} | $\frac{100}{100} - \frac{1}{100}$
= \frac{27}{99} = \frac{3}{11} | o 100 cancela; divida em cima e embaixo por 9
```

```conta
E $0,999\ldots$?
0,9 + 0,09 + 0,009 + \ldots | $a = \frac{9}{10}$ e $r = \frac{1}{10}$
S = \frac{\frac{9}{10}}{1 - \frac{1}{10}} = \frac{\frac{9}{10}}{\frac{9}{10}} = 1 | **igual** a 1, e não “quase”
```

## O remédio que se acumula

Você toma 200 mg por dia, e o corpo elimina 70% até o dia seguinte. Quanto há no corpo, logo após a dose, depois de muito tempo?

```conta
Logo após cada dose
\text{dia 1: } 200 | a primeira dose
\text{dia 2: } 200 + 0,3 \cdot 200 = 260 | sobraram 30% da anterior, mais a dose nova
\text{dia 3: } 200 + 0,3 \cdot 260 = 278 | sobraram 30% de tudo o que havia
\text{dia 4: } 200 + 0,3 \cdot 278 = 283,4 | o aumento encolhe a cada dia
```

```conta
Depois de muito tempo
200 + 200(0,3) + 200(0,3)^2 + \ldots | a dose de hoje, o resto da de ontem, o resto da de anteontem
S = \frac{200}{1 - 0,3} = \frac{200}{0,7} \approx 286\ \text{mg} | geométrica com $a = 200$ e $r = 0,3$
0,3 \cdot 286 + 200 \approx 286 | confira: um dia a mais não muda nada
```

O remédio não se acumula para sempre: ele **estabiliza**. É assim que se calcula uma dose de manutenção.

## Indo mais fundo: quanto vale receber para sempre

Alguém oferece R\$ 1.000 por ano, **para sempre**. Quanto você pagaria por isso? Infinito? Não. Mil reais daqui a 100 anos valem quase nada hoje. Com juros de 10% ao ano, mil reais no ano que vem valem $\frac{1000}{1,1}$ hoje. No outro, $\frac{1000}{1,1^2}$:

```conta
Somar todos os pagamentos futuros
\frac{1.000}{1,1} + \frac{1.000}{1,1^2} + \frac{1.000}{1,1^3} + \ldots | cada ano mais longe divide mais uma vez por 1,1
a = \frac{1.000}{1,1} \qquad r = \frac{1}{1,1} | geométrica, com razão menor que 1
S = \frac{\frac{1.000}{1,1}}{1 - \frac{1}{1,1}} = \frac{\frac{1.000}{1,1}}{\frac{0,1}{1,1}} | $\frac{1,1}{1,1} - \frac{1}{1,1} = \frac{0,1}{1,1}$
= \frac{1.000}{0,1} = 10.000 | o 1,1 cancela
```

Um pagamento eterno vale **dez mil reais**, e a conta final é bonita: parcela dividida pelos juros. O teste do bom senso: ponha 10 mil a 10% ao ano, e eles rendem mil por ano, para sempre, sem mexer no que foi guardado. Com esse raciocínio se avaliam empresas, aluguéis e aposentadorias.

## Treine

**1.** $3 + 1 + \frac{1}{3} + \frac{1}{9} + \ldots$

> [!resposta] Ver a resposta
>
> $a = 3$, e $r = \frac{1}{3}$, porque $1 \div 3 = \frac{1}{3}$.
>
> $$
> \frac{3}{1 - \frac{1}{3}} = \frac{3}{\frac{2}{3}} = 3 \cdot \frac{3}{2} = \frac{9}{2}
> $$
>
> Somando: $3 + 1 + 0,33 + 0,11 = 4,44$, perto de 4,5.

**2.** $0,151515\ldots$ em fração.

> [!resposta] Ver a resposta
>
> O bloco que repete é 15: $a = \frac{15}{100}$ e $r = \frac{1}{100}$.
>
> $$
> \frac{\frac{15}{100}}{\frac{99}{100}} = \frac{15}{99} = \frac{5}{33}
> $$

**3.** Para quais $x$ converge $\sum_{n=0}^{\infty} (2x)^n$, e quanto vale?

> [!resposta] Ver a resposta
>
> A razão é $r = 2x$. Converge se $\lvert 2x \rvert < 1$, ou seja, $\lvert x \rvert < \frac{1}{2}$.
>
> O primeiro termo é $(2x)^0 = 1$:
>
> $$
> \frac{1}{1 - 2x}
> $$
>
> Teste com $x = \frac{1}{4}$: $1 + \frac{1}{2} + \frac{1}{4} + \ldots = 2$, e $\frac{1}{1 - \frac{1}{2}} = 2$.
