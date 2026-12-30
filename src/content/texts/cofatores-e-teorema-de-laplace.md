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

> [!nao] O sinal é do lugar, e não do número
>
> Um $-3$ em uma casa de sinal menos entra como $-(-3) = +3$. São **dois** sinais: o do tabuleiro e o do próprio número.

## Escolha bem a fila

**$\begin{vmatrix} 1 & 5 & 0 & 2 \\ 3 & 1 & 0 & 4 \\ 7 & 8 & 2 & 6 \\ 2 & 1 & 0 & 1 \end{vmatrix}$.** A coluna 3 tem três zeros. Só o 2 trabalha, na casa $(3, 3)$, com sinal $+$:

$$
2 \cdot \begin{vmatrix} 1 & 5 & 2 \\ 3 & 1 & 4 \\ 2 & 1 & 1 \end{vmatrix} = 2 \cdot 24 = 48
$$

Um $4 \times 4$ resolvido com **um** Sarrus.

> [!sim] Fabrique zeros antes
>
> Somar a uma linha um múltiplo de outra **não muda** o determinante. Faça isso até uma coluna ter um só número diferente de zero, e só então abra. É a união dos dois métodos.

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

Na $2 \times 2$, isso é a fórmula conhecida: os cofatores de $a, b, c, d$ são $d, -c, -b, a$. Transpondo, dá $\begin{pmatrix} d & -b \\ -c & a \end{pmatrix}$. Mistério resolvido.

## Treine

**1.** Cofator da casa $(2, 3)$ em $\begin{pmatrix} 1 & 2 & 0 \\ 4 & 5 & 6 \\ 3 & 1 & 7 \end{pmatrix}$.

> [!resposta] Ver a resposta
>
> Menor: $1 \cdot 1 - 2 \cdot 3 = -5$. Sinal menos: $C_{23} = 5$.

**2.** Por que fila você abriria $\begin{pmatrix} 4 & 0 & 1 \\ 2 & 0 & 3 \\ 5 & 6 & 7 \end{pmatrix}$? Quanto dá?

> [!resposta] Ver a resposta
>
> Pela coluna 2: $-6 \cdot (12 - 2) = -60$.

**3.** Sinal da casa $(4, 1)$.

> [!resposta] Ver a resposta
>
> $(-1)^5$: **menos**.
