> [!definicao]
>
> Se $A$ tem autovalores $\lambda_1, \dots, \lambda_n$, contados com repetição:

$$
\lambda_1 + \dots + \lambda_n = \text{traço de } A \qquad \lambda_1 \cdots \lambda_n = \det A
$$

> [!analogia] O recibo da compra
>
> Você não confere item por item: olha o **total**. Se não bate, algo foi cobrado errado. O traço e o determinante são os totais dos autovalores. Achou 2 e 6, e a diagonal soma 7? Refaça.

```figura
titulo: Traço e determinante dizem quase tudo
plano: -5 5 -4 6
altura: 300
eixos: xy
controle: t -4 4 1 0.5
controle: d -3 5 -2 0.5
leitura: traço {t}, determinante {d}, delta {t^2-4*d}
curva neutro: x^2/4
ponto ambar: t d
texto neutro: 3.7 1.2 | reais
texto neutro: -1.6 4.4 | complexos
texto neutro: 2.4 -2.6 | sinais trocados
```

Na figura, cada ponto é uma matriz $2 \times 2$: o traço na horizontal, o determinante na vertical. Acima da parábola $\det = \frac{(\text{traço})^2}{4}$, os autovalores são [complexos](/conceitos/autovalores-complexos).

## A tabela que poupa contas

Se $A\vec{v} = \lambda\vec{v}$, então, com o **mesmo** autovetor:

| Matriz | Autovalor |
| --- | --- |
| $A^k$ | $\lambda^k$ |
| $A^{-1}$ | $\frac{1}{\lambda}$ |
| $kA$ | $k\lambda$ |
| $A + kI$ | $\lambda + k$ |
| $A^2 - 3A + I$ | $\lambda^2 - 3\lambda + 1$ |

A prova da segunda: $\vec{v} = A^{-1}(\lambda\vec{v})$, logo $A^{-1}\vec{v} = \frac{1}{\lambda}\vec{v}$.

E $A^T$ tem os **mesmos** autovalores de $A$, mas com **outros** autovetores.

## Usar

**$A$ é $3 \times 3$, com autovalores $1$, $2$ e $5$.**

### 1. Determinante e traço

$10$ e $8$

### 2. Autovalores de A²

$1, 4, 25$

### 3. det(A + I)

$2 \cdot 3 \cdot 6 = 36$

### 4. Tem inversa?

Sim: nenhum é zero

E nem sabemos quem é $A$.

> [!nao] Não some autovalores de matrizes diferentes
>
> $A = \begin{pmatrix} 0 & 1 \\ 0 & 0 \end{pmatrix}$ e $B = \begin{pmatrix} 0 & 0 \\ 1 & 0 \end{pmatrix}$ só têm autovalor $0$. $A + B$ tem $1$ e $-1$. Os autovetores não eram os mesmos, e aí nada se aproveita.

## Achar o último de graça

Matriz com linhas que somam sempre 6? Então $(1, 1, 1)$ é autovetor, com $\lambda = 6$: cada linha vezes ele dá a soma da linha. Se é $3 \times 3$ e você descobriu mais um, o traço entrega o terceiro.

**$\begin{pmatrix} 1 & 2 & 3 \\ 2 & 3 & 1 \\ 3 & 1 & 2 \end{pmatrix}$:** as linhas somam 6. O traço é 6, então os outros dois somam 0. O determinante é $-18$, então multiplicam $-3$. São $\sqrt{3}$ e $-\sqrt{3}$.

## Uma lista de “é o mesmo que”

Para uma matriz quadrada, estas frases dizem a mesma coisa:

- zero **não** é autovalor;
- o determinante não é zero;
- existe inversa;
- as colunas são independentes.

> [!sim] Mudar de base não muda
>
> [Matrizes semelhantes](/conceitos/matrizes-semelhantes), $P^{-1}AP$, têm os mesmos autovalores. Eles são da **transformação**, e não da tabela que a descreve.

## Treine

**1.** Traço 5 e determinante 6. Autovalores?

> [!resposta] Ver a resposta
>
> $2$ e $3$.

**2.** Autovalores de $A$: $-1$ e $4$. E de $A^{-1}$?

> [!resposta] Ver a resposta
>
> $-1$ e $\frac{1}{4}$.

**3.** $A^2 = A$. Que autovalores são possíveis?

> [!resposta] Ver a resposta
>
> $\lambda^2 = \lambda$: só $0$ e $1$. É uma [projeção](/conceitos/matrizes-idempotentes-e-nilpotentes).
