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

```conta
Por que a soma é o traço e o produto é o determinante
p(\lambda) = \lambda^2 - (\text{traço})\lambda + \det | o atalho das $2 \times 2$
p(\lambda) = (\lambda - \lambda_1)(\lambda - \lambda_2) | o mesmo polinômio, pelas raízes
= \lambda^2 - (\lambda_1 + \lambda_2)\lambda + \lambda_1\lambda_2 | abra os parênteses
\lambda_1 + \lambda_2 = \text{traço} | compare o que multiplica o $\lambda$
\lambda_1\lambda_2 = \det | compare o termo solto
```

Em qualquer tamanho, o determinante sai trocando $\lambda$ por 0 em $\det(A - \lambda I) = (\lambda_1 - \lambda) \cdots (\lambda_n - \lambda)$: sobra $\det A = \lambda_1 \cdots \lambda_n$.

```conta
Conferir em $\begin{pmatrix} 4 & 1 \\ 2 & 3 \end{pmatrix}$
\lambda = 5 \quad \lambda = 2 | os autovalores, já achados pelo polinômio
5 + 2 = 7 = 4 + 3 | a soma é o traço
5 \cdot 2 = 10 = 4 \cdot 3 - 1 \cdot 2 | o produto é o determinante
```

E a parábola da figura é onde o discriminante zera: $(\text{traço})^2 - 4\det = 0$.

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

```conta
As outras linhas da tabela
A^2\vec{v} = A(\lambda\vec{v}) = \lambda A\vec{v} = \lambda^2\vec{v} | cada aplicação multiplica por mais um $\lambda$
(kA)\vec{v} = k(A\vec{v}) = (k\lambda)\vec{v} | o $k$ só acompanha
(A + kI)\vec{v} = \lambda\vec{v} + k\vec{v} = (\lambda + k)\vec{v} | $I\vec{v} = \vec{v}$
(A^2 - 3A + I)\vec{v} = (\lambda^2 - 3\lambda + 1)\vec{v} | junte as três: qualquer polinômio passa
```

```conta
Ver $A^{-1}$ em $\begin{pmatrix} 4 & 1 \\ 2 & 3 \end{pmatrix}$
A^{-1} = \frac{1}{10}\begin{pmatrix} 3 & -1 \\ -2 & 4 \end{pmatrix} | $\det = 10$: troque a diagonal e os sinais
\frac{1}{10}(3 - 1, \; -2 + 4) = \frac{1}{10}(2, 2) | a inversa em $(1, 1)$, o autovetor de 5
= \frac{1}{5}(1, 1) | o autovalor virou $\frac{1}{5}$
```

E $A^T$ tem os **mesmos** autovalores de $A$, mas com **outros** autovetores. O motivo: $\det(A^T - \lambda I) = \det\left((A - \lambda I)^T\right) = \det(A - \lambda I)$, porque transpor não muda o determinante.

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

---

As contas: $1 \cdot 2 \cdot 5 = 10$ e $1 + 2 + 5 = 8$. Depois, $1^2, 2^2, 5^2$. Em $A + I$, os autovalores são $2$, $3$ e $6$, e o determinante é o produto deles.

E nem sabemos quem é $A$.

> [!nao] Não some autovalores de matrizes diferentes
>
> $A = \begin{pmatrix} 0 & 1 \\ 0 & 0 \end{pmatrix}$ e $B = \begin{pmatrix} 0 & 0 \\ 1 & 0 \end{pmatrix}$ só têm autovalor $0$. $A + B$ tem $1$ e $-1$. Os autovetores não eram os mesmos, e aí nada se aproveita.

## Achar o último de graça

Matriz com linhas que somam sempre 6? Então $(1, 1, 1)$ é autovetor, com $\lambda = 6$: cada linha vezes ele dá a soma da linha. Se é $3 \times 3$ e você descobriu mais um, o traço entrega o terceiro.

**$\begin{pmatrix} 1 & 2 & 3 \\ 2 & 3 & 1 \\ 3 & 1 & 2 \end{pmatrix}$:** as linhas somam 6. O traço é 6, então os outros dois somam 0. O determinante é $-18$, então multiplicam $-3$. São $\sqrt{3}$ e $-\sqrt{3}$.

```conta
Os três autovalores, sem polinômio
A(1, 1, 1) = (6, 6, 6) | cada casa é a soma de uma linha: $\lambda_1 = 6$
1(6 - 1) - 2(4 - 3) + 3(2 - 9) | o determinante, pela linha 1
= 5 - 2 - 21 = -18 | some
6 + \lambda_2 + \lambda_3 = 1 + 3 + 2 = 6 | o traço: $\lambda_2 + \lambda_3 = 0$
6\lambda_2\lambda_3 = -18 \;\Rightarrow\; \lambda_2\lambda_3 = -3 | o determinante
-\lambda_2^2 = -3 \;\Rightarrow\; \lambda_2 = \sqrt{3} | com $\lambda_3 = -\lambda_2$: o outro é $-\sqrt{3}$
```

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
> $\lambda^2 - 5\lambda + 6 = 0$: dois números que somam 5 e multiplicam 6.
>
> $2$ e $3$.

**2.** Autovalores de $A$: $-1$ e $4$. E de $A^{-1}$?

> [!resposta] Ver a resposta
>
> Cada um vira o inverso: $\frac{1}{-1} = -1$ e $\frac{1}{4}$.
>
> $-1$ e $\frac{1}{4}$.

**3.** $A^2 = A$. Que autovalores são possíveis?

> [!resposta] Ver a resposta
>
> $A^2\vec{v} = \lambda^2\vec{v}$ e $A\vec{v} = \lambda\vec{v}$ são iguais: $\lambda^2 = \lambda$.
>
> $\lambda(\lambda - 1) = 0$: só $0$ e $1$. É uma [projeção](/conceitos/matrizes-idempotentes-e-nilpotentes).
