> [!definicao]
>
> Para matrizes de **mesma ordem**, a soma é feita **casa a casa**. E um número na frente multiplica **todas** as casas:

$$
(A + B)_{ij} = a_{ij} + b_{ij} \qquad (kA)_{ij} = k \cdot a_{ij}
$$

> [!analogia] Dois dias de vendas
>
> A tabela de sábado e a de domingo têm as mesmas linhas, os produtos, e as mesmas colunas, as lojas. Para ter o fim de semana, você soma pão do centro com pão do centro. Ninguém soma pão do centro com leite do bairro. E se a tabela de domingo tivesse uma loja a mais, a soma **não faria sentido**.

```figura
titulo: Casa com casa
plano: -0.4 10.4 -0.4 3.4
altura: igual
eixos: nenhum
passo: Sábado mais domingo.
retangulo verde: 0 1.4 1.2 1.2 | 5
retangulo verde: 1.2 1.4 1.2 1.2 | 2
retangulo verde: 0 0.2 1.2 1.2 | 1
retangulo verde: 1.2 0.2 1.2 1.2 | 8
texto neutro: 3 1.4 | +
retangulo lilas: 3.6 1.4 1.2 1.2 | 3
retangulo lilas: 4.8 1.4 1.2 1.2 | 6
retangulo lilas: 3.6 0.2 1.2 1.2 | 4
retangulo lilas: 4.8 0.2 1.2 1.2 | 0
texto neutro: 6.8 1.4 | =
passo: A primeira casa com a primeira casa: 5 + 3.
retangulo ambar: 0 1.4 1.2 1.2 | 5
retangulo verde: 1.2 1.4 1.2 1.2 | 2
retangulo verde: 0 0.2 1.2 1.2 | 1
retangulo verde: 1.2 0.2 1.2 1.2 | 8
texto neutro: 3 1.4 | +
retangulo ambar: 3.6 1.4 1.2 1.2 | 3
retangulo lilas: 4.8 1.4 1.2 1.2 | 6
retangulo lilas: 3.6 0.2 1.2 1.2 | 4
retangulo lilas: 4.8 0.2 1.2 1.2 | 0
texto neutro: 6.8 1.4 | =
retangulo ambar: 7.6 1.4 1.2 1.2 | 8
passo: E assim em todas.
retangulo verde: 0 1.4 1.2 1.2 | 5
retangulo verde: 1.2 1.4 1.2 1.2 | 2
retangulo verde: 0 0.2 1.2 1.2 | 1
retangulo verde: 1.2 0.2 1.2 1.2 | 8
texto neutro: 3 1.4 | +
retangulo lilas: 3.6 1.4 1.2 1.2 | 3
retangulo lilas: 4.8 1.4 1.2 1.2 | 6
retangulo lilas: 3.6 0.2 1.2 1.2 | 4
retangulo lilas: 4.8 0.2 1.2 1.2 | 0
texto neutro: 6.8 1.4 | =
retangulo ambar: 7.6 1.4 1.2 1.2 | 8
retangulo ambar: 8.8 1.4 1.2 1.2 | 8
retangulo ambar: 7.6 0.2 1.2 1.2 | 5
retangulo ambar: 8.8 0.2 1.2 1.2 | 8
```

## Subtrair e multiplicar por número

**Com $A = \begin{pmatrix} 5 & 2 \\ 1 & 8 \end{pmatrix}$ e $B = \begin{pmatrix} 3 & 6 \\ 4 & 0 \end{pmatrix}$, calcule $2A - B$.**

### 1. O dobro de A

$\begin{pmatrix} 10 & 4 \\ 2 & 16 \end{pmatrix}$

### 2. Tire B, casa a casa

$10 - 3$, $4 - 6$, $2 - 4$, $16 - 0$

### 3. Resultado

$\begin{pmatrix} 7 & -2 \\ -2 & 16 \end{pmatrix}$

> [!nao] Tamanhos diferentes não se somam
>
> $2 \times 3$ com $3 \times 2$: **não existe** a soma, embora as duas tenham seis números. Não invente zeros para completar.

> [!nao] Somar um número a uma matriz
>
> $A + 5$ não está definido. O que às vezes se quer dizer é $A + 5I$: somar 5 **só na diagonal**.

## Funciona como se espera

| Regra | Escrita |
| --- | --- |
| a ordem não importa | $A + B = B + A$ |
| agrupe como quiser | $(A + B) + C = A + (B + C)$ |
| a nula não muda | $A + 0 = A$ |
| distribui | $k(A + B) = kA + kB$ |

São as mesmas regras dos números, porque em cada casa **há** só números. A surpresa vem na [multiplicação](/conceitos/multiplicacao-de-matrizes).

## Equação com matriz

**Ache $X$ em $3X + A = B$, com as matrizes de cima.**

Passe o $A$ e divida por 3, como faria com letras:

$$
X = \tfrac{1}{3}(B - A) = \tfrac{1}{3}\begin{pmatrix} -2 & 4 \\ 3 & -8 \end{pmatrix}
$$

Deixar o $\frac{1}{3}$ do lado de fora evita um punhado de frações.

> [!sim] Ponha em evidência
>
> Se todas as casas são múltiplas de 4, escreva $4 \cdot$ matriz menor. As contas seguintes ficam com números pequenos, e o 4 volta só no fim.

## Média, mistura e transição

Somar com pesos que totalizam 1 dá uma **mistura**. Uma foto $A$ que se transforma na foto $B$ aos poucos, no cinema, é

$$
(1 - t)A + tB \qquad t \text{ de } 0 \text{ a } 1
$$

Em $t = 0$, só $A$; em $t = 1$, só $B$; no meio, as duas sobrepostas. É a conta de [dividir um segmento](/conceitos/dividir-um-segmento), casa por casa.

```figura
titulo: De um quadro a outro
plano: -0.4 6.4 -0.4 3.2
altura: igual
eixos: nenhum
controle: t 0 1 0.5 0.1
leitura: brilho das barras: {8*(1-t)+2*t}, {3*(1-t)+9*t}, {6*(1-t)+4*t}
retangulo neutro: 0.6 0 1 (8*(1-t)+2*t)*0.33
retangulo verde: 2.6 0 1 (3*(1-t)+9*t)*0.33
retangulo lilas: 4.6 0 1 (6*(1-t)+4*t)*0.33
```

## Treine

**1.** $\begin{pmatrix} 1 & 2 \\ 3 & 4 \end{pmatrix} + \begin{pmatrix} 0 & -2 \\ 5 & 1 \end{pmatrix}$.

> [!resposta] Ver a resposta
>
> $\begin{pmatrix} 1 & 0 \\ 8 & 5 \end{pmatrix}$.

**2.** $-3 \begin{pmatrix} 2 & -1 \end{pmatrix}$.

> [!resposta] Ver a resposta
>
> $\begin{pmatrix} -6 & 3 \end{pmatrix}$.

**3.** Se $A + X = 0$, quem é $X$?

> [!resposta] Ver a resposta
>
> $-A$, a matriz **oposta**: todos os sinais trocados.
