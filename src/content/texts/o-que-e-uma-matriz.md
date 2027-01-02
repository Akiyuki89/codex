> [!definicao]
>
> Uma **matriz** é uma tabela retangular de números. Com $m$ linhas e $n$ colunas, ela é de **ordem** $m \times n$. O número da linha $i$ e da coluna $j$ se escreve $a_{ij}$.

$$
A = \begin{pmatrix} 4 & 0 & 7 \\ 2 & 5 & 1 \end{pmatrix} \qquad A \text{ é } 2 \times 3
$$

> [!analogia] As poltronas do cinema
>
> O ingresso diz “fila 2, poltrona 3”. Ninguém precisa contar todas as cadeiras: dois números levam direto ao lugar. A matriz é o cinema, e cada poltrona guarda um número em vez de uma pessoa. $a_{23}$ é quem está na fila 2, poltrona 3.

```figura
titulo: Fila e poltrona
plano: -1.6 6.4 -0.4 4
altura: igual
eixos: nenhum
passo: Duas linhas e três colunas: ordem 2 × 3.
retangulo neutro: 1 2 1.2 1.2 | 4
retangulo neutro: 2.2 2 1.2 1.2 | 0
retangulo neutro: 3.4 2 1.2 1.2 | 7
retangulo neutro: 1 0.8 1.2 1.2 | 2
retangulo neutro: 2.2 0.8 1.2 1.2 | 5
retangulo neutro: 3.4 0.8 1.2 1.2 | 1
passo: A linha 2 é deitada.
retangulo neutro: 1 2 1.2 1.2 | 4
retangulo neutro: 2.2 2 1.2 1.2 | 0
retangulo neutro: 3.4 2 1.2 1.2 | 7
retangulo verde: 1 0.8 1.2 1.2 | 2
retangulo verde: 2.2 0.8 1.2 1.2 | 5
retangulo verde: 3.4 0.8 1.2 1.2 | 1
texto verde: -0.2 1.4 | linha 2
passo: A coluna 3 é em pé.
retangulo neutro: 1 2 1.2 1.2 | 4
retangulo neutro: 2.2 2 1.2 1.2 | 0
retangulo lilas: 3.4 2 1.2 1.2 | 7
retangulo neutro: 1 0.8 1.2 1.2 | 2
retangulo neutro: 2.2 0.8 1.2 1.2 | 5
retangulo lilas: 3.4 0.8 1.2 1.2 | 1
texto lilas: 4 3.6 | coluna 3
passo: Onde se cruzam está o elemento da linha 2, coluna 3: o 1.
retangulo neutro: 1 2 1.2 1.2 | 4
retangulo neutro: 2.2 2 1.2 1.2 | 0
retangulo lilas: 3.4 2 1.2 1.2 | 7
retangulo verde: 1 0.8 1.2 1.2 | 2
retangulo verde: 2.2 0.8 1.2 1.2 | 5
retangulo ambar: 3.4 0.8 1.2 1.2 | 1
texto verde: -0.2 1.4 | linha 2
texto lilas: 4 3.6 | coluna 3
```

## Ler endereços

Na matriz da definição:

| Endereço | Valor |
| --- | --- |
| $a_{11}$ | $4$ |
| $a_{13}$ | $7$ |
| $a_{22}$ | $5$ |
| $a_{32}$ | não existe: só há 2 linhas |

> [!nao] Ordem não é quantidade
>
> $2 \times 3$ e $3 \times 2$ guardam seis números, mas são tabelas **diferentes**: uma deitada, outra em pé. Fale sempre as linhas primeiro.

## Montar por uma regra

Às vezes a matriz vem como receita. **Monte a $2 \times 2$ com $a_{ij} = 3i - j$.**

### 1. Linha 1

$3 - 1 = 2$ e $3 - 2 = 1$

### 2. Linha 2

$6 - 1 = 5$ e $6 - 2 = 4$

### 3. Junte

$\begin{pmatrix} 2 & 1 \\ 5 & 4 \end{pmatrix}$

---

Cada casa, com a receita aberta:

```conta
Trocar $i$ e $j$ pelos números da casa
a_{11} = 3 \cdot 1 - 1 = 2 | linha 1, coluna 1: $i = 1$ e $j = 1$
a_{12} = 3 \cdot 1 - 2 = 1 | linha 1, coluna 2: só o $j$ mudou
a_{21} = 3 \cdot 2 - 1 = 5 | linha 2, coluna 1: agora $i = 2$
a_{22} = 3 \cdot 2 - 2 = 4 | linha 2, coluna 2
\begin{pmatrix} a_{11} & a_{12} \\ a_{21} & a_{22} \end{pmatrix} = \begin{pmatrix} 2 & 1 \\ 5 & 4 \end{pmatrix} | ponha cada número no seu endereço
```

## Quando duas são iguais

Mesma ordem **e** os mesmos números nos mesmos lugares. Isso permite achar letras escondidas:

$$
\begin{pmatrix} x + 1 & 3 \\ 0 & 2y \end{pmatrix} = \begin{pmatrix} 5 & 3 \\ 0 & 8 \end{pmatrix}
$$

```conta
Comparar lugar por lugar
x + 1 = 5 | casa de cima, à esquerda, nas duas matrizes
x = 4 | passe o 1 subtraindo
2y = 8 | casa de baixo, à direita
y = 4 | divida por 2
\begin{pmatrix} 4+1 & 3 \\ 0 & 2\cdot4 \end{pmatrix} = \begin{pmatrix} 5 & 3 \\ 0 & 8 \end{pmatrix} | confira: ponha 4 no lugar das letras e as duas ficam iguais
```

As outras casas, $3 = 3$ e $0 = 0$, já concordavam. Se uma delas brigasse, nenhum $x$ resolveria.

## Tabela ou máquina?

A matriz tem duas vidas, e é bom conhecer as duas desde já.

**Como tabela,** ela guarda: preços por loja, notas por aluno, distâncias entre cidades.

**Como máquina,** ela age: entra um vetor, sai outro. A matriz $\begin{pmatrix} 2 & 0 \\ 0 & 1 \end{pmatrix}$ recebe $(x, y)$ e devolve $(2x, y)$: estica na horizontal. É a visão das [transformações](/conceitos/matriz-de-uma-transformacao).

```conta
A máquina trabalhando com $(3, 5)$
\begin{pmatrix} 2 & 0 \\ 0 & 1 \end{pmatrix} \begin{pmatrix} 3 \\ 5 \end{pmatrix} | cada linha da matriz encontra a coluna que entrou
\text{linha 1: } 2 \cdot 3 + 0 \cdot 5 = 6 | o $x$ dobra, e o 0 apaga o $y$
\text{linha 2: } 0 \cdot 3 + 1 \cdot 5 = 5 | o 0 apaga o $x$, e o $y$ passa igual
(3, 5) \to (6, 5) | esticou na horizontal e não mexeu na altura
```

```figura
titulo: A máquina em ação
plano: -1 7 -1 4
altura: igual
controle: a 0.5 3 2 0.25
controle: d 0.5 1.8 1 0.1
leitura: matriz com {a} e {d} na diagonal: (2, 2) vai para ({2*a}, {2*d})
poligono neutro: 0 0 2 0 2 2 0 2
poligono verde: 0 0 2*a 0 2*a 2*d 0 2*d
seta neutro: 0 0 2 2
seta ambar: 0 0 2*a 2*d
```

## As colunas são vetores

Uma matriz $3 \times 2$ também pode ser vista como **dois vetores em pé**, lado a lado. Ou três deitados, um em cima do outro. Trocar de leitura no meio de um problema é o hábito mais útil desta matéria.

> [!atencao] Parênteses ou colchetes?
>
> Tanto faz: $\begin{pmatrix} 1 & 2 \end{pmatrix}$ e $\begin{bmatrix} 1 & 2 \end{bmatrix}$ são a mesma coisa. Só **não** use barras retas, $\begin{vmatrix} a & b \\ c & d \end{vmatrix}$: elas já significam o [determinante](/conceitos/o-que-o-determinante-mede), que é um número.

## Treine

**1.** Ordem de $\begin{pmatrix} 1 \\ 2 \\ 3 \end{pmatrix}$.

> [!resposta] Ver a resposta
>
> Conte as linhas, de cima para baixo: 3. Conte as colunas: 1.
>
> Linhas primeiro: ordem **$3 \times 1$**.

**2.** Quantos números tem uma matriz $4 \times 6$?

> [!resposta] Ver a resposta
>
> São 4 linhas com 6 números em cada uma: $6 + 6 + 6 + 6 = 4 \cdot 6 = 24$.

**3.** Monte a $2 \times 3$ com $a_{ij} = i \cdot j$.

> [!resposta] Ver a resposta
>
> Linha 1, com $i = 1$: $1 \cdot 1$, $1 \cdot 2$, $1 \cdot 3$.
>
> Linha 2, com $i = 2$: $2 \cdot 1$, $2 \cdot 2$, $2 \cdot 3$.
>
> $$
> \begin{pmatrix} 1 & 2 & 3 \\ 2 & 4 & 6 \end{pmatrix}
> $$
>
> É um pedaço da tabuada.
