> [!definicao]
>
> Um **feixe de retas** é uma família de retas com algo em comum: ou passam todas pelo mesmo **ponto**, ou têm todas a mesma **direção**.

> [!analogia] O ventilador e a persiana
>
> As pás do ventilador saem todas do mesmo eixo: feixe **concorrente**. As lâminas da persiana nunca se tocam: feixe **paralelo**. Em cada um, um botão só escolhe qual delas você quer: o ângulo, ou a altura.

```figura
titulo: O botão m gira a reta no ponto fixo
plano: -3 6 -2.5 5.5
altura: igual
controle: m -3 3 0.5 0.25
leitura: y − 2 = {m}(x − 1)
curva neutro: 2+2*(x-1)
curva neutro: 2-(x-1)
curva neutro: 2-0.3*(x-1)
curva verde: 2+m*(x-1)
ponto ambar: 1 2 | (1, 2) @ 1.2 2.9
```

## Os dois tipos

| Feixe | Equação | O botão |
| --- | --- | --- |
| por $(x_0, y_0)$ | $y - y_0 = m(x - x_0)$ | $m$ |
| paralelo | $ax + by = k$ | $k$ |

> [!nao] Falta uma
>
> $y - y_0 = m(x - x_0)$ não alcança a **vertical** $x = x_0$, porque ela não tem $m$. Em problema de tangente, essa costuma ser a resposta que o aluno perdeu.

## Achar a do feixe que serve

**Entre as retas por $(1, 2)$, qual passa por $(4, 8)$?** $8 - 2 = m \cdot 3$: $m = 2$.

**Entre as paralelas a $3x + 4y = 0$, quais estão a 2 da origem?**

### 1. A família

$3x + 4y = k$

### 2. A condição

$\frac{|k|}{5} = 2$

### 3. As duas

$3x + 4y = 10$ e $3x + 4y = -10$

## O truque de misturar

Duas retas, $r: x + y - 3 = 0$ e $s: 2x - y - 3 = 0$. Qualquer mistura

$$
(x + y - 3) + k(2x - y - 3) = 0
$$

é uma reta que passa pelo **cruzamento** das duas. Motivo: no cruzamento, os dois parênteses valem zero.

**Qual delas passa pela origem?**

### 1. Ponha (0, 0)

$-3 - 3k = 0$

### 2. Ache k

$k = -1$

### 3. A reta

$-x + 2y = 0$

O cruzamento é $(2, 1)$, e $-2 + 2 = 0$ ✓. Nem precisamos dele para a conta.

## Achar o ponto fixo escondido

“Mostre que esta reta passa sempre pelo mesmo ponto, seja qual for o $k$.”

$$
(k + 1)x + (k - 1)y = 2k
$$

Separe o que tem $k$ do que não tem:

$$
k(x + y - 2) + (x - y) = 0
$$

Para valer com **todo** $k$, os dois parênteses são zero: $x + y = 2$ e $x = y$. O ponto é $(1, 1)$.

## A mesma ideia, mais longe

Misturar equações serve para [planos](/conceitos/feixe-de-planos), que giram em torno de uma reta como folhas de um livro, para [circunferências](/conceitos/potencia-de-um-ponto) e para [cônicas](/conceitos/conica-por-cinco-pontos). Em todas: a mistura passa por onde as duas originais se cruzam.

## Treine

**1.** Feixe por $(0, 5)$.

> [!resposta] Ver a resposta
>
> $y = mx + 5$, e $x = 0$.

**2.** Por que ponto passam todas as retas $y = kx - 3k + 1$?

> [!resposta] Ver a resposta
>
> $y - 1 = k(x - 3)$: $(3, 1)$.

**3.** A paralela a $2x - y = 0$ por $(1, 7)$.

> [!resposta] Ver a resposta
>
> $k = 2 - 7$: $2x - y = -5$.
