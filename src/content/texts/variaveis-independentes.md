> [!definicao]
>
> $X$ e $Y$ são **independentes** quando, para **todos** os valores,

$$
p(x, y) = p_X(x) \cdot p_Y(y)
$$

> [!analogia] A tabuada
>
> Uma tabuada só precisa das bordas: sabendo a linha 6 e a coluna 7, o recheio é 42, sem olhar. Variáveis independentes são assim: as margens **contam tudo**. Se alguma casa não bate com a tabuada, as duas variáveis estão conversando.

```figura
titulo: Linhas com o mesmo formato
plano: 0 10 0 6
altura: 280
eixos: nenhum
passo: Independentes: as duas linhas têm a mesma divisão, 50%, 30%, 20%.
retangulo verde: 0.5 3.4 4.5 1.6 | 50% @ 2.75 4.2
retangulo lilas: 5 3.4 2.7 1.6 | 30% @ 6.35 4.2
retangulo ambar: 7.7 3.4 1.8 1.6 | 20% @ 8.6 4.2
retangulo verde: 0.5 0.8 4.5 1.6 | 50% @ 2.75 1.6
retangulo lilas: 5 0.8 2.7 1.6 | 30% @ 6.35 1.6
retangulo ambar: 7.7 0.8 1.8 1.6 | 20% @ 8.6 1.6
texto neutro: 2.5 5.5 | X = 0
texto neutro: 2.5 2.9 | X = 1
passo: Dependentes: a divisão de Y muda quando X muda.
retangulo verde: 0.5 3.4 1.8 1.6 | 20% @ 1.4 4.2
retangulo lilas: 2.3 3.4 2.7 1.6 | 30% @ 3.65 4.2
retangulo ambar: 5 3.4 4.5 1.6 | 50% @ 7.25 4.2
retangulo verde: 0.5 0.8 5.4 1.6 | 60% @ 3.2 1.6
retangulo lilas: 5.9 0.8 1.8 1.6 | 20% @ 6.8 1.6
retangulo ambar: 7.7 0.8 1.8 1.6 | 20% @ 8.6 1.6
texto neutro: 2.5 5.5 | X = 0
texto neutro: 2.5 2.9 | X = 1
```

## De onde vem o produto

```conta
Da informação à tabuada
P(Y = y \mid X = x) = p_Y(y) | independência: saber $x$ não muda a chance de $y$
\frac{p(x, y)}{p_X(x)} = p_Y(y) | a condicional é a casa sobre o total da linha
p(x, y) = p_X(x) \cdot p_Y(y) | passe $p_X(x)$ multiplicando
```

## Testar em uma tabela

| | $Y=0$ | $Y=1$ | Total |
| --- | --- | --- | --- |
| $X=0$ | 0,12 | 0,28 | 0,40 |
| $X=1$ | 0,18 | 0,42 | 0,60 |
| Total | 0,30 | 0,70 | 1 |

### 1. Casa (0, 0)

$0{,}40 \cdot 0{,}30 = 0{,}12$ ✓

### 2. Casa (0, 1)

$0{,}40 \cdot 0{,}70 = 0{,}28$ ✓

### 3. As outras

$0{,}18$ ✓ e $0{,}42$ ✓

### 4. Conclua

independentes

Outro jeito de ver: em tabela independente, as linhas têm o **mesmo formato**.

```conta
Comparar as linhas
\frac{0,12}{0,40} = 0,30 \qquad \frac{0,28}{0,40} = 0,70 | a linha $X = 0$, dividida pelo seu total
\frac{0,18}{0,60} = 0,30 \qquad \frac{0,42}{0,60} = 0,70 | a linha $X = 1$, dividida pelo seu total
30\% \text{ e } 70\% | as duas iguais à margem de baixo: saber $X$ não informa nada sobre $Y$
```

Se **uma** falhasse, já seriam dependentes. Um **zero** no recheio, com margens que não são zero, resolve na hora: dependentes.

## O que se ganha com isso

| Conta | Com independência |
| --- | --- |
| $E(XY)$ | $E(X)\,E(Y)$ |
| $\text{Var}(X + Y)$ | $\text{Var}(X) + \text{Var}(Y)$ |
| $\text{Cov}(X, Y)$ | $0$ |
| $E(X \mid Y)$ | $E(X)$ |

Veja duas dessas contas na tabela de cima:

```conta
A média do produto
E(X) = 1 \cdot 0,60 = 0,60 \qquad E(Y) = 1 \cdot 0,70 = 0,70 | o valor 0 não contribui
E(XY) = 1 \cdot 1 \cdot 0,42 = 0,42 | o produto só é 1 na casa (1, 1)
0,60 \cdot 0,70 = 0,42 | iguais, como promete a independência
\text{Cov}(X, Y) = 0,42 - 0,42 = 0 | por isso a covariância dá zero
```

## Na contínua

A densidade tem de **se separar** em uma parte só com $x$ e outra só com $y$, e a região precisa ser um retângulo.

- $f = 4xy$ no quadrado: $2x \cdot 2y$. Independentes.
- $f = x + y$ no quadrado: não se separa. Dependentes.
- $f = 2$ no triângulo $x + y < 1$: a fórmula é constante, mas a **região** amarra. Se $x = 0{,}9$, $y$ não passa de $0{,}1$. Dependentes.

```conta
Testar $f = 4xy$ e $f = x + y$ no quadrado
\int_0^1 4xy\,dy = 2x \qquad \int_0^1 4xy\,dx = 2y | as duas marginais
2x \cdot 2y = 4xy | o produto devolve a conjunta: independentes
\int_0^1 (x + y)\,dy = x + \tfrac{1}{2} \qquad \int_0^1 (x + y)\,dx = y + \tfrac{1}{2} | as marginais da outra
\left(x + \tfrac{1}{2}\right)\left(y + \tfrac{1}{2}\right) = xy + \tfrac{x}{2} + \tfrac{y}{2} + \tfrac{1}{4} | o produto, termo por termo
\ne x + y | em $(0, 0)$, um dá $\frac{1}{4}$ e o outro dá 0: dependentes
```

> [!atencao] A armadilha da região
>
> Olhar só a fórmula engana. Sempre pergunte: saber $x$ muda os valores **possíveis** de $y$?

## i.i.d.

A sigla mais usada da estatística: **independentes e identicamente distribuídas**. Cada observação vem do mesmo “dado” e não olha para as outras. Dez lançamentos do mesmo dado são i.i.d. As temperaturas de dez dias seguidos **não são**: hoje parece com ontem.

> [!sim] Uma ligação escondida
>
> Muitas coisas parecem ligadas porque as duas dependem de uma terceira. Venda de sorvete e de ventilador sobem juntas. **Fixado o calor**, podem ser independentes. Isso se chama independência condicional, e é a ideia por trás do [Naive Bayes](/conceitos/naive-bayes).

## Treine

**1.** $P(X=1) = 0{,}5$, $P(Y=1) = 0{,}4$, $P(X=1, Y=1) = 0{,}25$. Independentes?

> [!resposta] Ver a resposta
>
> Se fossem, a casa (1, 1) seria o produto das margens:
>
> $$
> 0{,}5 \cdot 0{,}4 = 0{,}20
> $$
>
> Mas ela vale $0{,}25$. Uma casa falhou: **não são independentes**.

**2.** $E(X) = 3$, $E(Y) = 5$, independentes. Quanto é $E(XY)$?

> [!resposta] Ver a resposta
>
> Independentes: a média do produto é o produto das médias.
>
> $$
> E(XY) = 3 \cdot 5 = 15
> $$

**3.** Dois dados. $X$ = o primeiro, $S$ = a soma. São independentes?

> [!resposta] Ver a resposta
>
> Não: se $X = 1$, a soma não passa de 7.
>
> Na conta: $P(X = 1 \text{ e } S = 12) = 0$, mas o produto das margens é $\frac{1}{6} \cdot \frac{1}{36}$, maior que zero.
