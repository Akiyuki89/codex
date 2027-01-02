> [!definicao]
>
> Para os dois tamanhos pequenos há fórmulas prontas. Na $2 \times 2$, o **xis**. Na $3 \times 3$, a **regra de Sarrus**, com seis diagonais.

$$
\begin{vmatrix} a & b \\ c & d \end{vmatrix} = ad - bc
$$

> [!analogia] Trançar o cadarço
>
> Cruza para um lado, cruza para o outro. No tênis pequeno, um cruzamento só. No maior, você vai passando por mais furos, sempre em diagonal: primeiro todas para um lado, depois todas para o outro. Os primeiros contam a favor. Os segundos, contra.

```figura
titulo: As diagonais que descem e as que sobem
plano: -0.2 7.2 -1 3.8
altura: igual
eixos: nenhum
passo: A matriz, com as duas primeiras colunas repetidas.
texto neutro: 1 3 | 1
texto neutro: 2 3 | 2
texto neutro: 3 3 | 3
texto neutro: 1 1.8 | 0
texto neutro: 2 1.8 | 4
texto neutro: 3 1.8 | 1
texto neutro: 1 0.6 | 2
texto neutro: 2 0.6 | 1
texto neutro: 3 0.6 | 5
segmento neutro: 3.6 3.4 3.6 0.2
texto lilas: 4.2 3 | 1
texto lilas: 5.2 3 | 2
texto lilas: 4.2 1.8 | 0
texto lilas: 5.2 1.8 | 4
texto lilas: 4.2 0.6 | 2
texto lilas: 5.2 0.6 | 1
passo: Descendo, somam: 20 + 4 + 0 = 24.
texto neutro: 1 3 | 1
texto neutro: 2 3 | 2
texto neutro: 3 3 | 3
texto neutro: 1 1.8 | 0
texto neutro: 2 1.8 | 4
texto neutro: 3 1.8 | 1
texto neutro: 1 0.6 | 2
texto neutro: 2 0.6 | 1
texto neutro: 3 0.6 | 5
texto lilas: 4.2 3 | 1
texto lilas: 5.2 3 | 2
texto lilas: 4.2 1.8 | 0
texto lilas: 5.2 1.8 | 4
texto lilas: 4.2 0.6 | 2
texto lilas: 5.2 0.6 | 1
segmento verde: 0.7 3.36 3.3 0.24
segmento verde: 1.7 3.36 4.45 0.24
segmento verde: 2.7 3.36 5.5 0.24
passo: Subindo, subtraem: 24 + 1 + 0 = 25. Total: 24 − 25 = −1.
texto neutro: 1 3 | 1
texto neutro: 2 3 | 2
texto neutro: 3 3 | 3
texto neutro: 1 1.8 | 0
texto neutro: 2 1.8 | 4
texto neutro: 3 1.8 | 1
texto neutro: 1 0.6 | 2
texto neutro: 2 0.6 | 1
texto neutro: 3 0.6 | 5
texto lilas: 4.2 3 | 1
texto lilas: 5.2 3 | 2
texto lilas: 4.2 1.8 | 0
texto lilas: 5.2 1.8 | 4
texto lilas: 4.2 0.6 | 2
texto lilas: 5.2 0.6 | 1
segmento erro: 0.7 0.24 3.3 3.36
segmento erro: 1.7 0.24 4.45 3.36
segmento erro: 2.7 0.24 5.5 3.36
```

## O 2 × 2

$$
\begin{vmatrix} 5 & 2 \\ 3 & 4 \end{vmatrix} = 5 \cdot 4 - 2 \cdot 3 = 14
$$

```conta
Cuidado com menos vezes menos
\begin{vmatrix} 2 & -3 \\ 4 & 1 \end{vmatrix} = 2 \cdot 1 - (-3) \cdot 4 | escreva os parênteses em volta do $-3$
= 2 - (-12) | $-3$ vezes 4 dá $-12$
= 2 + 12 = 14 | tirar um número negativo é somar
```

> [!nao] O erro mais comum
>
> Quase todo erro de determinante é de sinal. Sem os parênteses, a conta viraria $2 - 12 = -10$.

## O 3 × 3, com calma

Siga a figura.

### 1. Copie duas colunas

a 1ª e a 2ª, à direita

### 2. Desça

$1 \cdot 4 \cdot 5 = 20$ // $2 \cdot 1 \cdot 2 = 4$ // $3 \cdot 0 \cdot 1 = 0$

### 3. Suba

$2 \cdot 4 \cdot 3 = 24$ // $1 \cdot 1 \cdot 1 = 1$ // $5 \cdot 0 \cdot 2 = 0$

### 4. Subtraia

$24 - 25 = -1$

---

A fórmula por extenso, só para ver de onde vem cada uma:

$$
aei + bfg + cdh - ceg - afh - bdi
$$

Ela vem de abrir o $3 \times 3$ em três $2 \times 2$, andando pela primeira linha. É o [teorema de Laplace](/conceitos/cofatores-e-teorema-de-laplace):

```conta
De onde vêm as seis parcelas
a\begin{vmatrix} e & f \\ h & i \end{vmatrix} - b\begin{vmatrix} d & f \\ g & i \end{vmatrix} + c\begin{vmatrix} d & e \\ g & h \end{vmatrix} | cada letra vezes o que sobra sem a linha e a coluna dela
= a(ei - fh) - b(di - fg) + c(dh - eg) | abra cada $2 \times 2$ com o xis
= aei - afh - bdi + bfg + cdh - ceg | distribua: o $-b$ troca os sinais de dentro
\verde{aei + bfg + cdh} | as três com mais: são as diagonais que **descem**
\erro{-ceg - afh - bdi} | as três com menos: são as que **sobem**
```

## Só até 3 × 3

> [!nao] Sarrus não vale para 4 × 4
>
> Repetir colunas e traçar diagonais daria 8 parcelas. O determinante $4 \times 4$ tem **24**. O resultado sai errado, sem nenhum aviso. De 4 para cima, use [Laplace](/conceitos/cofatores-e-teorema-de-laplace) ou [escalonamento](/conceitos/determinante-por-escalonamento).

## Atalhos que valem para qualquer tamanho

Antes de calcular, olhe. O determinante é **zero** se houver:

- uma linha ou coluna só de zeros;
- duas linhas, ou duas colunas, iguais ou proporcionais.

E, se a matriz é **triangular** ou diagonal, é só multiplicar a diagonal:

$$
\begin{vmatrix} 2 & 7 & 9 \\ 0 & 3 & 5 \\ 0 & 0 & 4 \end{vmatrix} = 2 \cdot 3 \cdot 4 = 24
$$

```conta
Por que a triangular é só a diagonal
aei + bfg + cdh - ceg - afh - bdi | a fórmula das seis parcelas
d = 0, \; g = 0, \; h = 0 | na triangular superior, os três de baixo são zero
= aei + 0 + 0 - 0 - 0 - 0 | toda parcela com $d$, $g$ ou $h$ some
= aei | sobrou o produto da diagonal
```

## Com letra dentro

**Para que $k$ o determinante de $\begin{pmatrix} k & 2 \\ 8 & k \end{pmatrix}$ é zero?**

```conta
Achar os valores de $k$
\begin{vmatrix} k & 2 \\ 8 & k \end{vmatrix} = k \cdot k - 2 \cdot 8 | o xis, com a letra dentro
= k^2 - 16 | o determinante depende de $k$
k^2 - 16 = 0 | queremos que ele seja zero
k^2 = 16 | passe o 16
k = 4 \quad \text{ou} \quad k = -4 | dois números têm quadrado 16
```

Confira: $4 \cdot 4 - 16 = 0$ e $(-4)(-4) - 16 = 0$. Só nesses dois valores a matriz perde a inversa. É essa conta que acha os [autovalores](/conceitos/polinomio-caracteristico).

## Onde você já viu

- [Área do triângulo com coordenadas](/conceitos/area-de-triangulo-por-coordenadas): metade de um determinante.
- [Três pontos alinhados](/conceitos/tres-pontos-alinhados): determinante zero.
- [Produto vetorial](/conceitos/produto-vetorial): um $3 \times 3$ com $\vec{i}$, $\vec{j}$, $\vec{k}$ em cima.

## Treine

**1.** $\begin{vmatrix} 3 & -1 \\ 2 & 6 \end{vmatrix}$.

> [!resposta] Ver a resposta
>
> $3 \cdot 6 - (-1) \cdot 2 = 18 - (-2)$.
>
> $18 + 2 = 20$.
>
> Resultado: **20**.

**2.** $\begin{vmatrix} 1 & 0 & 2 \\ 3 & 1 & 0 \\ 0 & 2 & 1 \end{vmatrix}$.

> [!resposta] Ver a resposta
>
> Copie as colunas 1 e 2 à direita.
>
> Descem: $1 \cdot 1 \cdot 1 = 1$, $0 \cdot 0 \cdot 0 = 0$ e $2 \cdot 3 \cdot 2 = 12$. Somam 13.
>
> Sobem: $2 \cdot 1 \cdot 0 = 0$, $1 \cdot 0 \cdot 2 = 0$ e $0 \cdot 3 \cdot 1 = 0$. Somam 0.
>
> $13 - 0 =$ **13**.

**3.** $\begin{vmatrix} 1 & 2 & 3 \\ 5 & 7 & 9 \\ 2 & 4 & 6 \end{vmatrix}$, sem conta.

> [!resposta] Ver a resposta
>
> A linha 3 é o dobro da linha 1: $2\,(1, 2, 3) = (2, 4, 6)$.
>
> Linhas proporcionais: o determinante é **0**.
>
> Pelas diagonais: $42 + 36 + 60 = 138$ descendo e $42 + 36 + 60 = 138$ subindo.
