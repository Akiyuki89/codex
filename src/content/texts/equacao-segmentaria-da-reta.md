> [!definicao]
>
> Se a reta corta o eixo $x$ em $(p, 0)$ e o eixo $y$ em $(0, q)$, a **equação segmentária** é

$$
\frac{x}{p} + \frac{y}{q} = 1
$$

> [!analogia] O varal de canto
>
> Um varal vai de um prego na parede de baixo a outro prego na parede do lado. Para descrevê-lo, ninguém fala de inclinação. Fala-se dos **dois pregos**: um a 4 metros do canto, o outro a 3. A equação segmentária é a lista dos pregos.

```figura
titulo: Os dois pregos
plano: -5 6.4 -4 5.4
altura: igual
controle: p -4 6 5 0.75
controle: q -3.25 5 2.75 0.75
leitura: x/({p}) + y/({q}) = 1
curva verde: q*(1-x/p)
ponto ambar: p 0 | p @ p+0.1 -0.6
ponto lilas: 0 q | q @ -0.45 q+0.35
```

## Por que funciona

Teste os dois pregos. Em $(p, 0)$: $\frac{p}{p} + 0 = 1$. Em $(0, q)$: $0 + \frac{q}{q} = 1$. Os dois cabem, e por dois pontos passa **uma** reta só.

Dá para chegar nela também sem adivinhar, partindo da [equação reduzida](/conceitos/equacao-reduzida-da-reta):

```conta
Da reduzida para a segmentária
m = \frac{q - 0}{0 - p} = -\frac{q}{p} | a inclinação entre $(p, 0)$ e $(0, q)$
y = -\frac{q}{p}x + q | o corte no eixo $y$ é $q$
\frac{q}{p}x + y = q | passe o termo do $x$ para a esquerda
\frac{x}{p} + \frac{y}{q} = 1 | divida tudo por $q$: na primeira parcela o $q$ cancela, e $\frac{q}{q} = 1$
```

## Escrever

**A reta corta em $(4, 0)$ e $(0, -3)$.**

### 1. Ponha embaixo

$\frac{x}{4} + \frac{y}{-3} = 1$

### 2. Vezes 12

$3x - 4y = 12$

### 3. Forma geral

$3x - 4y - 12 = 0$

## Descobrir os cortes

```conta
Os cortes de $5x + 2y = 20$
\frac{5x}{20} + \frac{2y}{20} = \frac{20}{20} | divida tudo por 20, para aparecer o 1
\frac{x}{4} + \frac{y}{10} = 1 | $\frac{5}{20} = \frac{1}{4}$ e $\frac{2}{20} = \frac{1}{10}$
p = 4 \qquad q = 10 | leia os números de baixo
```

Corta em $(4, 0)$ e $(0, 10)$. Pronto para desenhar.

> [!nao] Do outro lado tem de ser 1
>
> Em $\frac{x}{3} + \frac{y}{5} = 2$, os cortes **não** são 3 e 5. Divida por 2: são 6 e 10.

> [!sim] O dedo no olho
>
> Para achar o corte no eixo $x$, **tampe** o termo do $y$. Em $5x + 2y = 20$, tampando $2y$ sobra $5x = 20$. Tampando o outro, $2y = 20$. É a segmentária feita de cabeça.

## O triângulo com os eixos

A reta e os dois eixos formam um triângulo retângulo. A base é $|p|$, a altura é $|q|$:

$$
\text{Área} = \frac{|p\,q|}{2}
$$

```conta
Com cortes 4 e 10
\text{Área} = \frac{\text{base} \times \text{altura}}{2} | no canto dos eixos o ângulo é reto
= \frac{4 \cdot 10}{2} | a base é o corte no $x$, a altura é o corte no $y$
= \frac{40}{2} = 20 | em quadradinhos
```

Esta é a pergunta de prova preferida para esta equação.

## Um problema de orçamento

**Você tem 60 reais. O lanche custa 12 e o suco, 5.** Com $x$ lanches e $y$ sucos:

```conta
Da conta do lanche aos cortes
12x + 5y = 60 | o que se gasta em lanches mais o que se gasta em sucos
\frac{12x}{60} + \frac{5y}{60} = 1 | divida tudo por 60
\frac{x}{5} + \frac{y}{12} = 1 | $60 \div 12 = 5$ e $60 \div 5 = 12$
```

Os cortes contam a história: **5** lanches e nenhum suco, ou **12** sucos e nenhum lanche. Tudo o que está na reta entre os dois é uma troca possível.

## As retas que ficam de fora

- **Pela origem:** ela corta os dois eixos no mesmo lugar, o zero. E não se divide por zero.
- **Deitadas ou em pé:** só cortam um eixo. Para elas, basta $y = q$ ou $x = p$.

Por isso esta forma é uma ferramenta de ocasião: ótima quando os cortes aparecem, e a [geral](/conceitos/equacao-geral-da-reta) para o resto.

## Treine

**1.** Escreva a reta por $(6, 0)$ e $(0, 2)$, na forma geral.

> [!resposta] Ver a resposta
>
> Os cortes vão embaixo: $\frac{x}{6} + \frac{y}{2} = 1$.
>
> Multiplique tudo por 6: $x + 3y = 6$.
>
> **$x + 3y - 6 = 0$**.

**2.** Onde $3x - 7y = 21$ corta os eixos?

> [!resposta] Ver a resposta
>
> Divida por 21: $\frac{x}{7} - \frac{y}{3} = 1$.
>
> O menos vai para baixo: $\frac{x}{7} + \frac{y}{-3} = 1$.
>
> Em **$(7, 0)$ e $(0, -3)$**.

**3.** Área do triângulo entre $\frac{x}{8} + \frac{y}{5} = 1$ e os eixos.

> [!resposta] Ver a resposta
>
> Os cortes são 8 e 5.
>
> $$
> \frac{8 \cdot 5}{2} = \frac{40}{2}
> $$
>
> **20**.
