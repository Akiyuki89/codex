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

| $x$ | 0 | 1 | 2 | 3 |
| --- | --- | --- | --- | --- |
| $p(x)$ | $\frac{1}{8}$ | $\frac{3}{8}$ | $\frac{3}{8}$ | $\frac{1}{8}$ |

## Usar a tabela

**Chance de pelo menos 2 caras?** Some as colunas: $\frac{3}{8} + \frac{1}{8} = 50\%$.

**Chance de 1 ou 2?** $\frac{3}{8} + \frac{3}{8} = 75\%$.

## Achar o que falta

**$X$ vale 1, 2, 3 ou 4, com chances $0{,}1$; $0{,}3$; $0{,}4$ e $k$.** A soma é 1: $k = 0{,}2$.

**$p(x) = cx$ para $x = 1, 2, 3, 4$.** Então $c(1 + 2 + 3 + 4) = 1$, e $c = 0{,}1$.

## Infinitos valores também pode

**Lance uma moeda até sair cara. $X$ = quantos lançamentos.** Pode ser 1, 2, 3, ... sem fim:

$$
p(x) = \left(\frac{1}{2}\right)^x
$$

A soma é $\frac{1}{2} + \frac{1}{4} + \frac{1}{8} + \cdots = 1$, uma [série geométrica](/conceitos/serie-geometrica). Continua sendo um quilo de massinha, em gavetas que não acabam.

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
> Não: soma 1, mas há uma chance negativa.

**2.** Se $p(x) = \frac{c}{x}$ para $x = 1, 2, 4$, quanto vale $c$?

> [!resposta] Ver a resposta
>
> $c\left(1 + \frac{1}{2} + \frac{1}{4}\right) = 1$: $c = \frac{4}{7}$.

**3.** Com os dois dados, $P(X \ge 11)$.

> [!resposta] Ver a resposta
>
> $\frac{2 + 1}{36} = \frac{1}{12}$.
