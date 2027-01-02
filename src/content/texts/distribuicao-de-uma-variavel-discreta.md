> [!definicao]
>
> A **distribuição** de uma variável discreta $X$ é a lista de todos os valores com as suas chances, $p(x) = P(X = x)$. Duas exigências:

$$
p(x) \ge 0 \qquad \sum_x p(x) = 1
$$

> [!analogia] Um quilo de massinha
>
> Você tem exatamente **1 quilo** de massinha e várias gavetas numeradas. Põe mais nas gavetas prováveis e menos nas raras. Pode deixar uma vazia. Não pode pôr massinha negativa, e no fim usou o quilo inteiro. Por isso se fala em “função **massa** de probabilidade”.

```figura
titulo: A soma de dois dados
plano: 1.2 12.8 -0.02 0.19
altura: 250
eixos: x
marcas: 1 0
controle: a 2 12 5 1
leitura: P(X = {a}) = {6-abs(a-7)}/36 = {100*(6-abs(a-7))/36}%
retangulos neutro: (6-abs(x-7))/36 1.5 12.5 11 0.5
retangulos verde: (6-abs(x-7))/36 a-0.5 a+0.5 1 0.5
```

## Montar uma

**Três moedas, $X$ = número de caras.**

### 1. Valores possíveis

0, 1, 2, 3

### 2. Conte os casos (de 8)

1, 3, 3, 1

### 3. Divida

$\frac{1}{8}, \frac{3}{8}, \frac{3}{8}, \frac{1}{8}$

### 4. Confira

soma $= 1$ ✓

```conta
De onde vêm 1, 3, 3 e 1
2 \cdot 2 \cdot 2 = 8 | os casos possíveis com três moedas
\text{0 cara: } KKK | 1 caso
\text{1 cara: } CKK,\ KCK,\ KKC | 3 casos
\text{2 caras: } CCK,\ CKC,\ KCC | 3 casos
\text{3 caras: } CCC | 1 caso
\frac{1 + 3 + 3 + 1}{8} = \frac{8}{8} = 1 | as chances somam 1: nada ficou de fora
```

| $x$ | 0 | 1 | 2 | 3 |
| --- | --- | --- | --- | --- |
| $p(x)$ | $\frac{1}{8}$ | $\frac{3}{8}$ | $\frac{3}{8}$ | $\frac{1}{8}$ |

## Usar a tabela

**Chance de pelo menos 2 caras?** Some as colunas: $\frac{3}{8} + \frac{1}{8} = 50\%$.

**Chance de 1 ou 2?** $\frac{3}{8} + \frac{3}{8} = 75\%$.

## Achar o que falta

**$X$ vale 1, 2, 3 ou 4, com chances $0{,}1$; $0{,}3$; $0{,}4$ e $k$.** A soma é 1:

```conta
Achar o $k$
0,1 + 0,3 + 0,4 + k = 1 | todas as chances juntas dão certeza
0,8 + k = 1 | some as conhecidas
k = 0,2 | o que falta para 1
```

**$p(x) = cx$ para $x = 1, 2, 3, 4$.** A chance cresce junto com o valor:

```conta
Achar o $c$
c \cdot 1 + c \cdot 2 + c \cdot 3 + c \cdot 4 = 1 | ponha 1, 2, 3 e 4 no lugar de $x$ e some
c(1 + 2 + 3 + 4) = 1 | o $c$ está em todas: ponha em evidência
10c = 1 \Rightarrow c = 0,1 | divida por 10
0,1 + 0,2 + 0,3 + 0,4 = 1 | prova: as quatro chances somam 1
```

## Infinitos valores também pode

**Lance uma moeda até sair cara. $X$ = quantos lançamentos.** Pode ser 1, 2, 3, ... sem fim:

$$
p(x) = \left(\frac{1}{2}\right)^x
$$

Para sair a primeira cara no lançamento $x$, é preciso dar coroa nos $x - 1$ primeiros e cara no último: são $x$ fatores iguais a $\frac{1}{2}$. A soma é uma [série geométrica](/conceitos/serie-geometrica):

```conta
Somar infinitas chances
S = \frac{1}{2} + \frac{1}{4} + \frac{1}{8} + \cdots | chame a soma de $S$
2S = 1 + \frac{1}{2} + \frac{1}{4} + \cdots | dobre cada parcela
2S = 1 + S | depois do 1, a fila é a mesma $S$
S = 1 | tire $S$ dos dois lados
```

Continua sendo um quilo de massinha, em gavetas que não acabam.

> [!atencao] Valores não são chances
>
> Na tabela, a linha de cima ($x$) pode ser qualquer número, até negativo, e não soma 1. É a linha de **baixo** que obedece às regras.

> [!sim] Você não precisa inventar sempre
>
> Algumas tabelas aparecem tanto que têm nome e fórmula pronta: [binomial](/conceitos/distribuicao-binomial), [Poisson](/conceitos/distribuicao-de-poisson), [geométrica](/conceitos/distribuicao-geometrica). O próximo módulo é um catálogo delas.

## Treine

**1.** Pode ser uma distribuição: $0{,}5$; $0{,}7$; $-0{,}2$?

> [!resposta] Ver a resposta
>
> A soma está certa: $0{,}5 + 0{,}7 - 0{,}2 = 1$.
>
> Mas $-0{,}2$ é negativo, e a primeira exigência pede $p(x) \ge 0$.
>
> **Não pode.**

**2.** Se $p(x) = \frac{c}{x}$ para $x = 1, 2, 4$, quanto vale $c$?

> [!resposta] Ver a resposta
>
> As chances são $c$, $\frac{c}{2}$ e $\frac{c}{4}$, e somam 1:
>
> $$
> c\left(1 + \frac{1}{2} + \frac{1}{4}\right) = 1
> $$
>
> $$
> c \cdot \frac{4 + 2 + 1}{4} = \frac{7c}{4} = 1
> $$
>
> Multiplique por 4 e divida por 7: **$c = \frac{4}{7}$**.

**3.** Com os dois dados, $P(X \ge 11)$.

> [!resposta] Ver a resposta
>
> Soma 11: (5,6) e (6,5), 2 casos. Soma 12: (6,6), 1 caso.
>
> $$
> \frac{2 + 1}{36} = \frac{3}{36} = \frac{1}{12} \approx 8,3\%
> $$
