> [!definicao]
>
> Três famílias, pelo que acontece ao **repetir**:

| Nome | Regra | Desenho |
| --- | --- | --- |
| idempotente | $A^2 = A$ | [projeção](/conceitos/projecao-como-matriz) |
| involutiva | $A^2 = I$ | [espelho](/conceitos/escala-e-reflexao) |
| nilpotente | $A^k = 0$ | escorregador |

> [!analogia] O carimbo, o interruptor e a escada
>
> Carimbar “PAGO” duas vezes no mesmo lugar não muda nada: **idempotente**. Apertar o interruptor duas vezes volta ao começo: **involutiva**. Descer uma escada de três degraus, três vezes, sempre acaba no chão, e lá se fica: **nilpotente**.

```figura
titulo: Três jeitos de repetir
plano: -3.4 3.4 -2 3.2
altura: igual
passo: Projeção: a segunda vez não faz nada.
segmento neutro: -3.4 -1.7 3.4 1.7
ponto verde: 0.5 2.5
tracejado neutro: 0.5 2.5 1.4 0.7
ponto ambar: 1.4 0.7
passo: Espelho: a segunda vez volta.
segmento neutro: -3.4 -1.7 3.4 1.7
ponto verde: 0.5 2.5
tracejado lilas: 0.5 2.5 2.3 -1.1
ponto ambar: 2.3 -1.1
passo: Nilpotente: cai no eixo, e depois no zero.
ponto verde: 1.5 2.5
seta lilas: 1.5 2.5 2.5 0
ponto ambar: 2.5 0
seta lilas: 2.4 -0.25 0.1 -0.25
ponto erro: 0 0
```

## Reconhecer cada uma

### 1. Idempotente

$\begin{pmatrix} 3 & -6 \\ 1 & -2 \end{pmatrix}^2 = \begin{pmatrix} 3 & -6 \\ 1 & -2 \end{pmatrix}$ ✓

### 2. Involutiva

$\begin{pmatrix} 3 & -4 \\ 2 & -3 \end{pmatrix}^2 = I$ ✓

### 3. Nilpotente

$\begin{pmatrix} 2 & -4 \\ 1 & -2 \end{pmatrix}^2 = 0$ ✓

---

```conta
A primeira, casa a casa
3 \cdot 3 + (-6) \cdot 1 = 3 | linha 1 com coluna 1
3 \cdot (-6) + (-6) \cdot (-2) = -18 + 12 = -6 | linha 1 com coluna 2
1 \cdot 3 + (-2) \cdot 1 = 1 | linha 2 com coluna 1
1 \cdot (-6) + (-2) \cdot (-2) = -6 + 4 = -2 | linha 2 com coluna 2: voltou a **própria** matriz
```

```conta
A segunda
9 - 8 = 1 \quad -12 + 12 = 0 | linha 1, $(3, -4)$, com as colunas $(3, 2)$ e $(-4, -3)$
6 - 6 = 0 \quad -8 + 9 = 1 | linha 2, $(2, -3)$, com as mesmas colunas
\begin{pmatrix} 1 & 0 \\ 0 & 1 \end{pmatrix} = I | dois passos e voltou ao começo
```

```conta
A terceira
4 - 4 = 0 \quad -8 + 8 = 0 | linha 1, $(2, -4)$, com as colunas $(2, 1)$ e $(-4, -2)$
2 - 2 = 0 \quad -4 + 4 = 0 | linha 2, $(1, -2)$, com as mesmas colunas
\begin{pmatrix} 0 & 0 \\ 0 & 0 \end{pmatrix} | sumiu no segundo passo
```

Nenhuma tem cara de projeção, espelho ou zero. É preciso **testar**.

## O que os autovalores entregam

De $A^2 = A$ e $A\vec{v} = \lambda\vec{v}$: $\lambda^2 = \lambda$.

```conta
A mesma ideia nas três
A^2\vec{v} = A(\lambda\vec{v}) = \lambda^2\vec{v} | aplicar duas vezes multiplica duas vezes por $\lambda$
A^2 = A: \; \lambda^2 = \lambda \;\Rightarrow\; \lambda(\lambda - 1) = 0 | idempotente: $\lambda$ é 0 ou 1
A^2 = I: \; \lambda^2 = 1 | involutiva: $\lambda$ é 1 ou $-1$
A^k = 0: \; \lambda^k = 0 | nilpotente: só $\lambda = 0$
```

| Família | Autovalores | Traço |
| --- | --- | --- |
| idempotente | 0 e 1 | o **posto** |
| involutiva | 1 e $-1$ | inteiro |
| nilpotente | só 0 | **zero** |

O traço é a soma dos autovalores. Na idempotente ele conta quantos são 1, e esses são as direções que sobrevivem: o posto. No exemplo, $3 + (-2) = 1$: projeta em uma **reta**.

As duas primeiras sempre [diagonalizam](/conceitos/quando-da-para-diagonalizar). A nilpotente, nunca, a não ser que já seja zero.

> [!nao] Nas matrizes há mais zeros
>
> Com números, $x^2 = 0$ obriga $x = 0$, e $x^2 = x$ só tem 0 e 1. Com matrizes há **infinitas** soluções de cada uma. A lei do cancelamento não vale.

## Uma vira a outra

Se $P$ é idempotente:

- $I - P$ também é: projeta no que sobrou;
- $2P - I$ é involutiva: a sombra vira **espelho**.

$$
2\begin{pmatrix} 3 & -6 \\ 1 & -2 \end{pmatrix} - I = \begin{pmatrix} 5 & -12 \\ 2 & -5 \end{pmatrix}
$$

Eleve essa última ao quadrado e dá $I$.

```conta
Por que funciona com qualquer $P$
(I - P)^2 = I - 2P + P^2 | abra o quadrado; $I$ comuta com tudo
= I - 2P + P = I - P | troque $P^2$ por $P$: **idempotente**
(2P - I)^2 = 4P^2 - 4P + I | abra o outro quadrado
= 4P - 4P + I = I | troque $P^2$ por $P$: **involutiva**
```

```conta
Conferir com os números
25 - 24 = 1 \quad -60 + 60 = 0 | em $(2P - I)^2$: linha $(5, -12)$ com as colunas $(5, 2)$ e $(-12, -5)$
10 - 10 = 0 \quad -24 + 25 = 1 | linha $(2, -5)$: deu $I$
I - P = \begin{pmatrix} -2 & 6 \\ -1 & 3 \end{pmatrix} | a outra projeção
4 - 6 = -2 \quad -12 + 18 = 6 | ao quadrado: a linha 1 volta a ser $(-2, 6)$
2 - 3 = -1 \quad -6 + 9 = 3 | e a linha 2 volta a ser $(-1, 3)$
```

> [!sim] Projeção torta
>
> $P^2 = P$ basta para ser projeção. Ser **a prumo**, [ortogonal](/conceitos/projecao-ortogonal), exige também $P^T = P$. A do exemplo não é simétrica: ela projeta inclinado, como a sombra de um sol das 16 horas.

## A força da nilpotente

Triangular com a diagonal zerada é sempre nilpotente: cada multiplicação empurra os números uma diagonal para cima, até saírem da tabela.

$$
N = \begin{pmatrix} 0 & 1 & 5 \\ 0 & 0 & 2 \\ 0 & 0 & 0 \end{pmatrix}
$$

$$
N^2 = \begin{pmatrix} 0 & 0 & 2 \\ 0 & 0 & 0 \\ 0 & 0 & 0 \end{pmatrix}, \quad N^3 = 0
$$

```conta
A única casa que sobra em $N^2$
0 \cdot 5 + 1 \cdot 2 + 5 \cdot 0 = 2 | linha 1 de $N$ com coluna 3
0 \cdot 1 + 1 \cdot 0 + 5 \cdot 0 = 0 | linha 1 com coluna 2: zero, e o resto também
0 \cdot 0 + 0 \cdot 2 + 2 \cdot 0 = 0 | em $N^3 = N^2 \cdot N$: o 2 encontra a linha 3 de $N$, toda zero
```

Em tamanho $n$, se for nilpotente, $N^n = 0$ com certeza: não demora mais que isso.

E a série que nunca acaba, com ela, acaba:

$$
(I - N)^{-1} = I + N + N^2
$$

```conta
Por que a série para
(I - N)(I + N + N^2) | multiplique e veja se dá a identidade
= I + N + N^2 - N - N^2 - N^3 | distribua
= I - N^3 | os do meio se cancelam
= I | porque $N^3 = 0$
```

```conta
Com a matriz do exemplo
I + N = \begin{pmatrix} 1 & 1 & 5 \\ 0 & 1 & 2 \\ 0 & 0 & 1 \end{pmatrix} | a identidade mais $N$
I + N + N^2 = \begin{pmatrix} 1 & 1 & 7 \\ 0 & 1 & 2 \\ 0 & 0 & 1 \end{pmatrix} | o canto ganha 2: $5 + 2 = 7$
I - N = \begin{pmatrix} 1 & -1 & -5 \\ 0 & 1 & -2 \\ 0 & 0 & 1 \end{pmatrix} | a matriz que queremos inverter
1 \cdot 7 + (-1) \cdot 2 + (-5) \cdot 1 = 0 | linha 1 de $I - N$ com coluna 3 da outra: zero, como na identidade
```

É como se resolve uma fila de tarefas em que cada uma só depende das anteriores: o efeito se propaga por no máximo $n$ etapas.

## Toda matriz é um pouco dos dois

Qualquer matriz (nos complexos) é uma diagonalizável **mais** uma nilpotente que comuta com ela. É o que a [forma de Jordan](/conceitos/forma-de-jordan) mostra: a diagonal e os uns ao lado.

```conta
Separar $\begin{pmatrix} 3 & 1 \\ 0 & 3 \end{pmatrix}$ e elevar
A = 3I + N | a diagonal, e $N$ com o 1 do canto
N^2 = \begin{pmatrix} 0 & 1 \\ 0 & 0 \end{pmatrix}\begin{pmatrix} 0 & 1 \\ 0 & 0 \end{pmatrix} = \begin{pmatrix} 0 & 0 \\ 0 & 0 \end{pmatrix} | a parte nilpotente some no quadrado
A^2 = 9I + 6N + N^2 = 9I + 6N | o quadrado da soma, sem o último termo
= \begin{pmatrix} 9 & 6 \\ 0 & 9 \end{pmatrix} | sem multiplicar $A$ por $A$
```

## Treine

**1.** $A$ é idempotente e tem inversa. Quem é ela?

> [!resposta] Ver a resposta
>
> Parta de $A \cdot A = A$ e multiplique os dois lados por $A^{-1}$.
>
> $A^{-1}AA = A^{-1}A$. À esquerda sobra $A$, e à direita, $I$.
>
> $A = I$: a única projeção que não perde nada é não fazer nada.

**2.** Uma projeção $5 \times 5$ tem traço 2. Projeta em quê?

> [!resposta] Ver a resposta
>
> Autovalores 0 e 1, e a soma deles é o traço: $1 + 1 + 0 + 0 + 0 = 2$.
>
> Duas direções sobrevivem: projeta em um **plano**.

**3.** $\begin{pmatrix} 0 & 7 \\ 0 & 0 \end{pmatrix}$ é qual das três?

> [!resposta] Ver a resposta
>
> Linha 1 do quadrado: $0 \cdot 0 + 7 \cdot 0 = 0$ e $0 \cdot 7 + 7 \cdot 0 = 0$. A linha 2 já é zero.
>
> $A^2 = 0$: **nilpotente**.
