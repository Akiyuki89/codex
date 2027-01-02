> [!definicao]
>
> A **série harmônica** é $1 + \frac{1}{2} + \frac{1}{3} + \frac{1}{4} + \ldots$, e ela **diverge**. Ela faz parte da família das **séries p**:

$$
\sum_{n=1}^{\infty} \frac{1}{n^{\lilas{p}}} \quad\text{converge se } \lilas{p} > 1 \text{ e diverge se } \lilas{p} \le 1
$$

> [!analogia] O pão-duro eterno
>
> No primeiro dia ele lhe dá 1 real. No segundo, 50 centavos. No terceiro, 33. No milésimo, um décimo de centavo. Parece que você nunca vai ficar rico. Mas, com paciência **infinita**, vai: a soma passa de qualquer valor. Só que chegar a 20 reais leva mais de **700 mil anos**.

```figura
titulo: Uma sobe para sempre, a outra tem teto
plano: 0 31 -0.3 4.6
altura: 270
marcas: 5 1
pontos lilas: ln(k)+0.5772+1/(2*k) 1 30
tracejado verde: 0 1.6449 31 1.6449
pontos verde: 1.6449-1/k+1/(2*k^2)-1/(6*k^3) 1 30
texto lilas: 20 4.15 | soma de 1/n
texto verde: 20 1.15 | soma de 1/n²
```

## Por que a harmônica diverge

Agrupe os termos em blocos que **dobram** de tamanho:

$$
1 + \frac{1}{2} + \underbrace{\left(\frac{1}{3} + \frac{1}{4}\right)}_{> \frac{1}{2}} + \underbrace{\left(\frac{1}{5} + \ldots + \frac{1}{8}\right)}_{> \frac{1}{2}} + \ldots
$$

```conta
O tamanho de cada bloco
\frac{1}{3} + \frac{1}{4} > \frac{1}{4} + \frac{1}{4} = \frac{1}{2} | troque cada termo pelo **menor** do bloco: a soma diminui
\frac{1}{5} + \ldots + \frac{1}{8} > 4 \cdot \frac{1}{8} = \frac{1}{2} | 4 termos, todos de pelo menos $\frac{1}{8}$
\frac{1}{9} + \ldots + \frac{1}{16} > 8 \cdot \frac{1}{16} = \frac{1}{2} | 8 termos, todos de pelo menos $\frac{1}{16}$
S_{2^k} \ge 1 + \frac{k}{2} | o primeiro 1, mais $k$ blocos de pelo menos meio
1 + \frac{k}{2} \to \infty | há infinitos blocos: a soma **não tem teto**
```

Confira com $k = 3$: os 8 primeiros termos somam $2,718$, e a conta garantia pelo menos $1 + \frac{3}{2} = 2,5$.

O argumento é de **Nicole Oresme**, por volta de 1350, e nunca precisou ser melhorado.

## Quão devagar?

$$
1 + \frac{1}{2} + \ldots + \frac{1}{n} \approx \ln n + 0,577
$$

| Termos | Soma |
| --- | --- |
| 10 | $2,93$ |
| 1.000 | $7,49$ |
| 1 milhão | $14,39$ |
| 1 bilhão | $21,30$ |

Um teste com $n = 1.000$: $\ln 1.000 = 6,908$, e $6,908 + 0,577 = 7,485$. A soma de verdade é $7,4855$.

```conta
Quantos dias até juntar 20 reais?
\ln n + 0,577 = 20 | use a aproximação da soma
\ln n = 19,423 | passe o 0,577 para o outro lado
n = e^{19,423} \approx 272 \text{ milhões} | a exponencial desfaz o logaritmo
\frac{272.000.000}{365} \approx 746.000 \text{ anos} | um termo por dia
```

> [!nao] “Somei até um milhão e parou de crescer”
>
> Não parou. Um computador que soma com casas limitadas chega a um ponto em que o próximo termo é pequeno demais para mudar o número guardado. Ele **parece** convergir. A máquina está errada, e a demonstração, certa.

## A família p

| Série | $p$ | |
| --- | --- | --- |
| $\sum \frac{1}{\sqrt{n}}$ | $\frac{1}{2}$ | diverge |
| $\sum \frac{1}{n}$ | $1$ | diverge |
| $\sum \frac{1}{n^{1,01}}$ | $1,01$ | **converge** |
| $\sum \frac{1}{n^2}$ | $2$ | converge |
| $\sum \frac{1}{n^3}$ | $3$ | converge |

É a mesma fronteira das [integrais impróprias](/conceitos/integrais-improprias), e por um bom motivo: o [teste da integral](/conceitos/teste-da-integral) liga as duas.

> [!nao] Confundir com geométrica
>
> Em $\frac{1}{n^2}$, o $n$ está na **base**: série p. Em $\frac{1}{2^n}$, o $n$ está no **expoente**: geométrica. São famílias diferentes, com testes diferentes.

Por que $\sum \frac{1}{n^2}$ converge? Dá para prendê-la embaixo de uma [telescópica](/conceitos/series-telescopicas):

```conta
Um teto para a soma dos inversos dos quadrados
n^2 > n(n - 1) | $n$ vezes $n$ é mais que $n$ vezes o anterior
\frac{1}{n^2} < \frac{1}{n(n - 1)} = \frac{1}{n - 1} - \frac{1}{n} | denominador maior, fração menor; e a da direita vira diferença
\frac{1}{4} + \frac{1}{9} + \ldots < \left(1 - \frac{1}{2}\right) + \left(\frac{1}{2} - \frac{1}{3}\right) + \ldots = 1 | a soma das diferenças fecha em 1
1 + \frac{1}{4} + \frac{1}{9} + \ldots < 1 + 1 = 2 | devolva o primeiro termo: só sobe e tem teto 2, logo **converge**
```

A regra para qualquer $p$ sai do [teste da integral](/conceitos/teste-da-integral).

## Usar como régua

**$\sum \frac{1}{n\sqrt{n}}$ converge?**

### 1. Junte os expoentes

$n \cdot n^{\frac{1}{2}} = n^{\frac{3}{2}}$

### 2. Identifique p

$p = \frac{3}{2}$

### 3. Compare com 1

$\frac{3}{2} > 1$

### 4. Conclua

Converge

## A torre que avança no ar

Empilhe tábuas iguais na beira de uma mesa, cada uma um pouco para fora. Quanto a de cima pode avançar? Com o melhor encaixe, os avanços são $\frac{1}{2}, \frac{1}{4}, \frac{1}{6}, \frac{1}{8}, \ldots$ do comprimento da tábua. É **metade da harmônica**: diverge. Dá para avançar quanto você quiser.

O melhor encaixe sai de uma conta de [centro de massa](/conceitos/centro-de-massa):

```conta
De onde vem o $\frac{1}{2n}$
\text{as } n - 1 \text{ de cima: }\allowbreak \text{centro na beira da tábua } n | é o limite antes de caírem
\text{a tábua } n\text{: centro } \frac{1}{2} \text{ para dentro} | o meio dela, medido a partir da beira
\bar{x} = \frac{(n - 1) \cdot 0 + 1 \cdot \frac{1}{2}}{n} = \frac{1}{2n} | o centro de massa das $n$ tábuas juntas
\text{avanço da tábua } n = \frac{1}{2n} | ponha esse centro bem na beira de baixo: é o máximo sem cair
```

```figura
titulo: Com 4 tábuas, a de cima já está toda fora da mesa
plano: -1.4 2.4 -0.7 1.6
altura: igual
eixos: nenhum
poligono neutro: -1.4 -0.6 0 -0.6 0 0 -1.4 0
retangulo verde: 0.125-1 0 1 0.2
retangulo lilas: 0.2917-1 0.2 1 0.2
retangulo ambar: 0.5417-1 0.4 1 0.2
retangulo verde: 1.0417-1 0.6 1 0.2
tracejado erro: 0 -0.6 0 1.4
```

$\frac{1}{2}\left(1 + \frac{1}{2} + \frac{1}{3} + \frac{1}{4}\right) = 1,04$: com **quatro**, a última já saiu inteira. Para avançar 5 comprimentos, são necessárias 12.367 tábuas.

## Indo mais fundo: o problema de Basileia

$\sum \frac{1}{n^2}$ converge. Para quanto? Os melhores matemáticos da Europa tentaram, por quase um século. As somas iam para perto de $1,645$, um número que não se parecia com nada. Em 1734, **Leonhard Euler**, aos 27 anos, respondeu:

$$
1 + \frac{1}{4} + \frac{1}{9} + \frac{1}{16} + \ldots = \frac{\pi^2}{6}
$$

O que **pi** faz em uma soma de quadrados? Não há círculo à vista. Euler tratou o seno como se fosse um polinômio com infinitas raízes, $\pi, 2\pi, 3\pi, \ldots$, e comparou dois jeitos de escrevê-lo. Foi ousado, e só depois justificaram cada passo.

```conta
A ideia de Euler
\frac{\sen x}{x} = 1 - \frac{x^2}{6} + \frac{x^4}{120} - \ldots | o seno como polinômio infinito, dividido por $x$
\frac{\sen x}{x} = \left(1 - \frac{x^2}{\pi^2}\right)\left(1 - \frac{x^2}{4\pi^2}\right)\left(1 - \frac{x^2}{9\pi^2}\right)\cdots | o mesmo, escrito pelas raízes $\pm\pi$, $\pm 2\pi$, $\pm 3\pi$…
-\frac{1}{6} = -\frac{1}{\pi^2} - \frac{1}{4\pi^2} - \frac{1}{9\pi^2} - \ldots | compare quem multiplica $x^2$ nos dois
\frac{\pi^2}{6} = 1 + \frac{1}{4} + \frac{1}{9} + \ldots | multiplique tudo por $-\pi^2$
```

Confira: $\frac{\pi^2}{6} = \frac{9,8696}{6} = 1,6449$. Era o número misterioso.

Ele achou também para $p = 4$, $6$, $8$, sempre com potências de $\pi$. Para $p = 3$, não conseguiu. **Ninguém** conseguiu até hoje. Só em 1978 Roger Apéry provou que $\sum \frac{1}{n^3} \approx 1,202$ não é uma fração. Quanto é, em termos de números conhecidos, continua em aberto.

## Treine

**1.** $\sum \frac{5}{n^4}$ converge?

> [!resposta] Ver a resposta
>
> O 5 é constante e sai: $5\sum \frac{1}{n^4}$. É série p com $p = 4 > 1$. **Converge.**

**2.** $\sum \frac{1}{\sqrt[3]{n^2}}$?

> [!resposta] Ver a resposta
>
> Escreva a raiz como expoente: $\sqrt[3]{n^2} = n^{\frac{2}{3}}$.
>
> $p = \frac{2}{3}$, que não é maior que 1. **Diverge.**

**3.** E $\sum \frac{1}{n + 1000}$?

> [!resposta] Ver a resposta
>
> Escreva os primeiros: $\frac{1}{1001} + \frac{1}{1002} + \frac{1}{1003} + \ldots$
>
> É a harmônica sem os mil primeiros termos, que somavam só $7,49$. Infinito menos $7,49$ ainda é infinito: **diverge**.
