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

Nenhuma tem cara de projeção, espelho ou zero. É preciso **testar**.

## O que os autovalores entregam

De $A^2 = A$ e $A\vec{v} = \lambda\vec{v}$: $\lambda^2 = \lambda$.

| Família | Autovalores | Traço |
| --- | --- | --- |
| idempotente | 0 e 1 | o **posto** |
| involutiva | 1 e $-1$ | inteiro |
| nilpotente | só 0 | **zero** |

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

Em tamanho $n$, se for nilpotente, $N^n = 0$ com certeza: não demora mais que isso.

E a série que nunca acaba, com ela, acaba:

$$
(I - N)^{-1} = I + N + N^2
$$

É como se resolve uma fila de tarefas em que cada uma só depende das anteriores: o efeito se propaga por no máximo $n$ etapas.

## Toda matriz é um pouco dos dois

Qualquer matriz (nos complexos) é uma diagonalizável **mais** uma nilpotente que comuta com ela. É o que a [forma de Jordan](/conceitos/forma-de-jordan) mostra: a diagonal e os uns ao lado.

## Treine

**1.** $A$ é idempotente e tem inversa. Quem é ela?

> [!resposta] Ver a resposta
>
> $A^2 = A$, vezes $A^{-1}$: $A = I$.

**2.** Uma projeção $5 \times 5$ tem traço 2. Projeta em quê?

> [!resposta] Ver a resposta
>
> Em um **plano**.

**3.** $\begin{pmatrix} 0 & 7 \\ 0 & 0 \end{pmatrix}$ é qual das três?

> [!resposta] Ver a resposta
>
> **Nilpotente**.
