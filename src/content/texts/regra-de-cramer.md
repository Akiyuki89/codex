> [!definicao]
>
> Se $\det A \neq 0$, a solução de $A\vec{x} = \vec{b}$ é, letra por letra,

$$
x_i = \frac{\det A_i}{\det A}
$$

em que $A_i$ é $A$ com a **coluna $i$ trocada por $\vec{b}$**.

> [!analogia] O reserva em campo
>
> Quanto vale cada jogador? Tire um, ponha o reserva no lugar dele, e veja como muda o placar. Volte o titular e teste o seguinte. O reserva é o $\vec{b}$. Ele entra no lugar de uma coluna de cada vez, e a comparação com o time completo dá a resposta daquela letra.

```figura
titulo: A área diz quanto vale x
plano: -0.6 9.4 -0.8 9.4
altura: igual
passo: As colunas u e v: área 5.
poligono verde: 0 0 2 1 3 4 1 3
seta verde: 0 0 2 1 | u
seta lilas: 0 0 1 3 | v
passo: O alvo b = 3u + v. Troque u por b: a área fica 15.
poligono neutro: 0 0 2 1 3 4 1 3
poligono ambar: 0 0 7 6 8 9 1 3
seta lilas: 0 0 1 3 | v
seta ambar: 0 0 7 6 | b
passo: É a mesma área de 3u com v: escorregar b na direção de v não muda a área. 15 ÷ 5 = 3.
poligono verde: 0 0 6 3 7 6 1 3
seta verde: 0 0 6 3 | 3u
seta lilas: 0 0 1 3 | v
```

## Passo a passo

**$2x + 3y = 7$ e $4x - y = 7$.**

### 1. O de baixo

$\begin{vmatrix} 2 & 3 \\ 4 & -1 \end{vmatrix} = -2 - 12 = -14$

### 2. Para o x

troque a **1ª** coluna:

$\begin{vmatrix} 7 & 3 \\ 7 & -1 \end{vmatrix} = -28$

### 3. Para o y

troque a **2ª** coluna:

$\begin{vmatrix} 2 & 7 \\ 4 & 7 \end{vmatrix} = -14$

### 4. Divida

$x = \frac{-28}{-14} = 2$ e $y = \frac{-14}{-14} = 1$

> [!nao] Volte a coluna antes de trocar a outra
>
> Para o $y$, a primeira coluna é a **original**. Só uma coluna trocada por vez.

## Por que funciona

O alvo é uma mistura: $\vec{b} = x\,\vec{u} + y\,\vec{v}$. Olhe a área entre $\vec{b}$ e $\vec{v}$. A parte $y\,\vec{v}$ está na direção de $\vec{v}$, e **não faz área** com ele. Sobra $x$ vezes a área de $\vec{u}$ com $\vec{v}$. Logo, $x$ é a razão das duas áreas. É a figura.

## Se o de baixo for zero

| $\det A$ | Os de cima | Sistema |
| --- | --- | --- |
| $\neq 0$ | tanto faz | uma solução |
| $0$ | algum $\neq 0$ | **nenhuma** |
| $0$ | todos $0$ | escalone |

> [!nao] Tudo zero não garante infinitas
>
> Com três letras, $x + y + z = 1$, $x + y + z = 2$ e $x + y + z = 3$ têm **todos** os determinantes iguais a zero, e nenhuma solução. Nesse caso Cramer não decide. Volte ao [escalonamento](/conceitos/escalonamento).

## Quando usar

**Vale a pena:**

- sistemas $2 \times 2$, de cabeça;
- quando só interessa **uma** das letras;
- quando há parâmetros, e se quer uma fórmula.

**Não vale:** de $4 \times 4$ para cima. Para 10 equações são 11 determinantes $10 \times 10$.

> [!sim] A fórmula do 2 × 2
>
> De $ax + by = e$ e $cx + dy = f$ sai direto: $x = \frac{ed - bf}{ad - bc}$ e $y = \frac{af - ec}{ad - bc}$. É a regra que os programas de jogos usam para cruzar duas retas.

## Com parâmetro

**Para que $k$ tem solução única? $kx + y = 1$, $4x + ky = 2$.**

$\det = k^2 - 4$. Solução única para $k \neq \pm 2$. Nesse caso, $x = \frac{k - 2}{k^2 - 4} = \frac{1}{k + 2}$ e $y = \frac{2k - 4}{k^2 - 4} = \frac{2}{k + 2}$. Fórmula pronta para **todos** os $k$ de uma vez: é aqui que Cramer brilha.

## Treine

**1.** $x + y = 5$ e $x - y = 1$ por Cramer.

> [!resposta] Ver a resposta
>
> $\det = -2$; $x = \frac{-6}{-2} = 3$, $y = \frac{-4}{-2} = 2$.

**2.** $\det A = 4$ e $\det A_2 = -12$. Que letra você sabe?

> [!resposta] Ver a resposta
>
> A **segunda**: vale $-3$.

**3.** $x + 2y = 3$, $2x + 4y = 7$: o que Cramer diz?

> [!resposta] Ver a resposta
>
> $\det A = 0$ e $\det A_1 = 12 - 14 \neq 0$: **sem** solução.
