> [!definicao]
>
> O **menor** $M_{ij}$ é o determinante que sobra ao apagar a linha $i$ e a coluna $j$. O **cofator** é ele com sinal: $C_{ij} = (-1)^{i+j}M_{ij}$. O **teorema de Laplace** diz que, andando por qualquer linha $i$,

$$
\det A = a_{i1}C_{i1} + a_{i2}C_{i2} + \dots + a_{in}C_{in}
$$

> [!analogia] Dividir o trabalho
>
> O chefe recebe uma tarefa grande e a reparte em tarefas menores, do mesmo tipo. Quem as recebe reparte de novo, até sobrar algo que qualquer um faz. O $4 \times 4$ vira quatro $3 \times 3$, cada um vira três $2 \times 2$. E tarefa multiplicada por **zero** ninguém precisa fazer.

```figura
titulo: Apague a linha e a coluna
plano: -0.6 7.4 -0.4 4
altura: igual
eixos: nenhum
passo: O 2 do canto: apague a linha e a coluna dele. Sobra 4, 1, 1, 5.
retangulo ambar: 1 2.4 1.2 1.2 | 2
retangulo erro: 2.2 2.4 1.2 1.2 | 3
retangulo erro: 3.4 2.4 1.2 1.2 | 0
retangulo erro: 1 1.2 1.2 1.2 | 6
retangulo verde: 2.2 1.2 1.2 1.2 | 4
retangulo verde: 3.4 1.2 1.2 1.2 | 1
retangulo erro: 1 0 1.2 1.2 | 7
retangulo verde: 2.2 0 1.2 1.2 | 1
retangulo verde: 3.4 0 1.2 1.2 | 5
passo: O 3 do meio: sobra 6, 1, 7, 5. E o sinal dele é menos.
retangulo erro: 1 2.4 1.2 1.2 | 2
retangulo ambar: 2.2 2.4 1.2 1.2 | 3
retangulo erro: 3.4 2.4 1.2 1.2 | 0
retangulo verde: 1 1.2 1.2 1.2 | 6
retangulo erro: 2.2 1.2 1.2 1.2 | 4
retangulo verde: 3.4 1.2 1.2 1.2 | 1
retangulo verde: 1 0 1.2 1.2 | 7
retangulo erro: 2.2 0 1.2 1.2 | 1
retangulo verde: 3.4 0 1.2 1.2 | 5
passo: O 0 não precisa de conta. Os sinais formam um tabuleiro de xadrez.
retangulo verde: 1 2.4 1.2 1.2 | +
retangulo erro: 2.2 2.4 1.2 1.2 | −
retangulo verde: 3.4 2.4 1.2 1.2 | +
retangulo erro: 1 1.2 1.2 1.2 | −
retangulo verde: 2.2 1.2 1.2 1.2 | +
retangulo erro: 3.4 1.2 1.2 1.2 | −
retangulo verde: 1 0 1.2 1.2 | +
retangulo erro: 2.2 0 1.2 1.2 | −
retangulo verde: 3.4 0 1.2 1.2 | +
```

## Por que funciona

No $3 \times 3$, junte as seis parcelas de [Sarrus](/conceitos/calcular-determinantes) por quem está na primeira linha:

```conta
Juntar as parcelas
aei + bfg + cdh - ceg - afh - bdi | as seis parcelas
= (aei - afh) + (bfg - bdi) + (cdh - ceg) | junte as que têm $a$, as que têm $b$, as que têm $c$
= a(ei - fh) - b(di - fg) + c(dh - eg) | ponha a letra em evidência; no $b$, o menos sai também
= a\,M_{11} - b\,M_{12} + c\,M_{13} | cada parêntese é o menor: o xis do que sobrou
```

O sinal de menos do meio não foi inventado: ele já estava nas parcelas. Para tamanhos maiores, o mesmo agrupamento se repete.

## Passo a passo

**A matriz da figura, pela linha 1.**

### 1. O 2, sinal mais

$2 \cdot (4 \cdot 5 - 1 \cdot 1) = 38$

### 2. O 3, sinal menos

$-3 \cdot (6 \cdot 5 - 1 \cdot 7) = -69$

### 3. O 0

nada a fazer

### 4. Some

$38 - 69 = -31$

---

Com os menores à mostra:

```conta
A mesma conta, aberta
2\begin{vmatrix} 4 & 1 \\ 1 & 5 \end{vmatrix} - 3\begin{vmatrix} 6 & 1 \\ 7 & 5 \end{vmatrix} + 0\begin{vmatrix} 6 & 4 \\ 7 & 1 \end{vmatrix} | cada número vezes o que sobra; sinais $+\,-\,+$
\begin{vmatrix} 4 & 1 \\ 1 & 5 \end{vmatrix} = 20 - 1 = 19 | apague a linha 1 e a coluna 1
\begin{vmatrix} 6 & 1 \\ 7 & 5 \end{vmatrix} = 30 - 7 = 23 | apague a linha 1 e a coluna 2
2 \cdot 19 - 3 \cdot 23 + 0 | o terceiro nem precisa ser calculado
= 38 - 69 = -31 | o determinante
```

E por outra linha? Tem de dar o mesmo. Pela linha 3, $(7, 1, 5)$, os sinais começam com $+$:

```conta
Conferir pela linha 3
7\begin{vmatrix} 3 & 0 \\ 4 & 1 \end{vmatrix} - 1\begin{vmatrix} 2 & 0 \\ 6 & 1 \end{vmatrix} + 5\begin{vmatrix} 2 & 3 \\ 6 & 4 \end{vmatrix} | apague a linha 3 e a coluna de cada número
= 7 \cdot 3 - 1 \cdot 2 + 5 \cdot (8 - 18) | o xis em cada um
= 21 - 2 - 50 = -31 | o mesmo resultado
```

> [!nao] O sinal é do lugar, e não do número
>
> Um $-3$ em uma casa de sinal menos entra como $-(-3) = +3$. São **dois** sinais: o do tabuleiro e o do próprio número.

## Escolha bem a fila

**$\begin{vmatrix} 1 & 5 & 0 & 2 \\ 3 & 1 & 0 & 4 \\ 7 & 8 & 2 & 6 \\ 2 & 1 & 0 & 1 \end{vmatrix}$.** A coluna 3 tem três zeros. Só o 2 trabalha, na casa $(3, 3)$, com sinal $+$:

$$
2 \cdot \begin{vmatrix} 1 & 5 & 2 \\ 3 & 1 & 4 \\ 2 & 1 & 1 \end{vmatrix} = 2 \cdot 24 = 48
$$

```conta
O Sarrus de dentro
1 \cdot 1 \cdot 1 + 5 \cdot 4 \cdot 2 + 2 \cdot 3 \cdot 1 | as diagonais que descem
= 1 + 40 + 6 = 47 | some
2 \cdot 1 \cdot 2 + 1 \cdot 4 \cdot 1 + 5 \cdot 3 \cdot 1 | as diagonais que sobem
= 4 + 4 + 15 = 23 | some
47 - 23 = 24 | descem menos sobem
2 \cdot 24 = 48 | o 2 da coluna 3, com sinal $+$
```

Um $4 \times 4$ resolvido com **um** Sarrus.

> [!sim] Fabrique zeros antes
>
> Somar a uma linha um múltiplo de outra **não muda** o determinante. Faça isso até uma coluna ter um só número diferente de zero, e só então abra. É a união dos dois métodos.

```conta
Fabricar zeros e abrir
\begin{vmatrix} 1 & 2 & 1 \\ 2 & 5 & 4 \\ 3 & 7 & 8 \end{vmatrix} | nenhum zero: seriam três menores
= \begin{vmatrix} 1 & 2 & 1 \\ 0 & 1 & 2 \\ 0 & 1 & 5 \end{vmatrix} | $L_2 \to L_2 - 2L_1$ e $L_3 \to L_3 - 3L_1$: o valor é o mesmo
= 1 \cdot \begin{vmatrix} 1 & 2 \\ 1 & 5 \end{vmatrix} | abra pela coluna 1: só o 1 trabalha
= 5 - 2 = 3 | um xis, e acabou
```

## Quanto trabalho dá

Sem zeros, o número de parcelas é $n!$:

| Tamanho | Parcelas |
| --- | --- |
| 3 | 6 |
| 5 | 120 |
| 10 | 3,6 milhões |
| 25 | $1,5 \cdot 10^{25}$ |

O de 25 levaria **milhões de anos** em um supercomputador. Por [escalonamento](/conceitos/determinante-por-escalonamento), umas dez mil contas. Laplace é ótimo para matrizes pequenas, com zeros ou com letras. Só isso.

## Cofatores também invertem

Troque cada número pelo seu cofator e transponha. É a **adjunta**, e

$$
A^{-1} = \frac{1}{\det A}\,\text{adj}(A)
$$

Na $2 \times 2$, isso é a fórmula conhecida:

```conta
A adjunta do 2 × 2
C_{11} = +d \qquad C_{12} = -c | apague a linha 1: sobra $d$ ou $c$, conforme a coluna apagada
C_{21} = -b \qquad C_{22} = +a | apague a linha 2: sobra $b$ ou $a$; os sinais seguem o tabuleiro
\begin{pmatrix} d & -c \\ -b & a \end{pmatrix} | a tabela dos cofatores
\begin{pmatrix} d & -b \\ -c & a \end{pmatrix} | transponha: $-b$ e $-c$ trocam de lugar. É a matriz da fórmula
```

Por que a adjunta inverte? Na diagonal de $A \cdot \text{adj}(A)$ aparece Laplace, que dá $\det A$. Fora dela, aparece Laplace de uma matriz com duas linhas **iguais**, que dá 0:

```conta
Ver isso com $\begin{pmatrix} 4 & 7 \\ 1 & 2 \end{pmatrix}$
\begin{pmatrix} 4 & 7 \\ 1 & 2 \end{pmatrix} \begin{pmatrix} 2 & -7 \\ -1 & 4 \end{pmatrix} | a matriz vezes a sua adjunta
\text{diagonal: } 4 \cdot 2 - 7 \cdot 1 = 1 | é o próprio $\det A$
\text{fora: } 4 \cdot (-7) + 7 \cdot 4 = 0 | é $-\begin{vmatrix} 4 & 7 \\ 4 & 7 \end{vmatrix}$: duas linhas iguais
A \cdot \text{adj}(A) = \det A \cdot I | dividir por $\det A$ dá a identidade
```

## Treine

**1.** Cofator da casa $(2, 3)$ em $\begin{pmatrix} 1 & 2 & 0 \\ 4 & 5 & 6 \\ 3 & 1 & 7 \end{pmatrix}$.

> [!resposta] Ver a resposta
>
> Apague a linha 2 e a coluna 3. Sobra $\begin{pmatrix} 1 & 2 \\ 3 & 1 \end{pmatrix}$.
>
> Menor: $1 \cdot 1 - 2 \cdot 3 = -5$.
>
> Sinal: $(-1)^{2+3} = (-1)^5 = -1$.
>
> $C_{23} = -(-5) =$ **5**.

**2.** Por que fila você abriria $\begin{pmatrix} 4 & 0 & 1 \\ 2 & 0 & 3 \\ 5 & 6 & 7 \end{pmatrix}$? Quanto dá?

> [!resposta] Ver a resposta
>
> Pela **coluna 2**, que tem dois zeros. Só o 6 trabalha, na casa $(3, 2)$, com sinal $(-1)^{3+2} = -1$.
>
> Apague a linha 3 e a coluna 2: sobra $\begin{vmatrix} 4 & 1 \\ 2 & 3 \end{vmatrix} = 12 - 2 = 10$.
>
> $-6 \cdot 10 =$ **$-60$**.

**3.** Sinal da casa $(4, 1)$.

> [!resposta] Ver a resposta
>
> Some o endereço: $4 + 1 = 5$. Como 5 é ímpar, $(-1)^5 = -1$: **menos**.
>
> No tabuleiro, descendo a coluna 1: $+$, $-$, $+$, $-$.
