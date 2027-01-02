> [!definicao]
>
> Multiplicar duas matrizes $n \times n$ pela definição faz $n^3$ multiplicações. Existem caminhos com **menos**, e truques de ordem que não mudam a resposta.

> [!analogia] A viagem em grupo
>
> Oito pessoas precisam de oito passagens. Alguém descobre um jeito de ir com sete, combinando as bagagens. Economiza uma. Parece pouco. Mas se cada passageiro for, ele mesmo, um grupo de oito, e assim por diante, a economia se **multiplica** em cada nível.

```figura
titulo: O custo cresce, e a diferença também
plano: 0 10 0 1000
altura: 300
eixos: xy
controle: n 1 10 8 1
leitura: tamanho 2^{n}: Strassen faz {100*(7/8)^n}% das multiplicações da escola
curva erro: x^3 | n³ @ 7 520
curva verde: x^2.807 | Strassen @ 9 300
curva neutro: x^2 | n² @ 8.8 140
```

## Primeiro, a ordem dos parênteses

$ABC$ dá o mesmo de qualquer jeito, mas não **custa** o mesmo. Multiplicar $(p \times q)$ por $(q \times r)$ custa $pqr$.

```conta
Por que custa $pqr$
p \cdot r | o resultado tem $p$ linhas e $r$ colunas: esse é o número de casas
q | cada casa multiplica uma linha de $q$ números por uma coluna de $q$ números
p \cdot r \cdot q = pqr | casas vezes produtos por casa
n \cdot n \cdot n = n^3 | com as três medidas iguais a $n$
```

**$A$: $10 \times 1000$, $B$: $1000 \times 5$, $C$: $5 \times 500$.**

### 1. (AB)C

$AB$ custa $10 \cdot 1000 \cdot 5 = 50.000$ e sai $10 \times 5$. Vezes $C$: $10 \cdot 5 \cdot 500 = 25.000$. Total: $75.000$

### 2. A(BC)

$BC$ custa $1000 \cdot 5 \cdot 500 = 2.500.000$ e sai $1000 \times 500$. Com $A$: $10 \cdot 1000 \cdot 500 = 5.000.000$. Total: $7.500.000$

### 3. Compare

**100 vezes** mais caro

> [!sim] Vetor no fim? Comece por ele
>
> $ABC\vec{x}$: faça $C\vec{x}$, depois $B$, depois $A$. Nunca sai uma matriz no caminho. Só essa mania já economiza mais que qualquer algoritmo esperto.

## Strassen: sete em vez de oito

Para $2 \times 2$, a escola usa 8 multiplicações. Em 1969, Volker Strassen mostrou que **7** bastam:

$$
\begin{aligned} m_1 &= (a + d)(e + h) \\ m_2 &= (c + d)e \\ m_3 &= a(f - h) \\ m_4 &= d(g - e) \\ m_5 &= (a + b)h \\ m_6 &= (c - a)(e + f) \\ m_7 &= (b - d)(g + h) \end{aligned}
$$

E as quatro casas da resposta:

$$
\begin{aligned} \text{linha 1:}\; & m_1 + m_4 - m_5 + m_7, \\ & m_3 + m_5 \\ \text{linha 2:}\; & m_2 + m_4, \\ & m_1 - m_2 + m_3 + m_6 \end{aligned}
$$

Aqui $\begin{pmatrix} a & b \\ c & d \end{pmatrix}$ vezes $\begin{pmatrix} e & f \\ g & h \end{pmatrix}$. Veja por que a primeira casa dá $ae + bg$, como na regra da escola:

```conta
Abrindo a casa $m_1 + m_4 - m_5 + m_7$
m_1 = \verde{ae} + ah + de + dh | $(a + d)(e + h)$, distribuído
m_4 = dg - de | o $-de$ cancela com o $de$ de $m_1$
-m_5 = -ah - bh | o $-ah$ cancela com o $ah$ de $m_1$
m_7 = \verde{bg} + bh - dg - dh | $bh$, $dg$ e $dh$ cancelam com os que restavam
m_1 + m_4 - m_5 + m_7 = \verde{ae + bg} | linha 1 vezes coluna 1, como devia
```

```conta
Com $\begin{pmatrix} 1 & 2 \\ 3 & 4 \end{pmatrix}\begin{pmatrix} 5 & 6 \\ 7 & 8 \end{pmatrix}$
m_1 = 5 \cdot 13 = 65, \quad m_2 = 7 \cdot 5 = 35 | $(1 + 4)(5 + 8)$ e $(3 + 4) \cdot 5$
m_3 = 1 \cdot (-2) = -2, \quad m_4 = 4 \cdot 2 = 8 | $1(6 - 8)$ e $4(7 - 5)$
m_5 = 3 \cdot 8 = 24, \quad m_6 = 2 \cdot 11 = 22 | $(1 + 2) \cdot 8$ e $(3 - 1)(5 + 6)$
m_7 = -2 \cdot 15 = -30 | $(2 - 4)(7 + 8)$: a sétima e última multiplicação
65 + 8 - 24 - 30 = 19, \quad -2 + 24 = 22 | a linha 1 da resposta
35 + 8 = 43, \quad 65 - 35 - 2 + 22 = 50 | a linha 2
\begin{pmatrix} 19 & 22 \\ 43 & 50 \end{pmatrix} | pela escola: $1 \cdot 5 + 2 \cdot 7 = 19$, e assim por diante
```

Ele nunca troca a ordem de um produto. Por isso as letras podem ser **[blocos](/conceitos/matrizes-em-blocos)**, matrizes também. Aplique dentro de si mesmo: em tamanho $n$, são cerca de $n^{2,81}$ multiplicações.

```conta
De onde sai o $2,81$
M(n) = 7\,M\!\left(\tfrac{n}{2}\right) | parta em 4 blocos: 7 produtos de blocos com metade do tamanho
M(n) = 7^k, \quad n = 2^k | depois de $k$ cortes ao meio, chega-se a tamanho 1
k = \log_2 n | quantas vezes dá para cortar
7^{\log_2 n} = n^{\log_2 7} | as duas têm o mesmo logaritmo: $\log_2 n \cdot \log_2 7$
\log_2 7 \approx 2,807 | com 8 no lugar do 7, daria $\log_2 8 = 3$, o $n^3$ da escola
```

Para $n = 1.024 = 2^{10}$: $8^{10} \approx 1,07$ bilhão contra $7^{10} \approx 0,28$ bilhão.

| $n$ | Escola | Strassen |
| --- | --- | --- |
| 1.024 | 1,07 bilhão | 0,28 bilhão |

> [!nao] Mais rápido no papel
>
> São mais somas, mais memória e um pouco mais de erro de arredondamento. Só compensa em matrizes de centenas ou milhares de linhas, e parando a recursão antes de chegar ao $2 \times 2$.

## O recorde

O expoente vem caindo desde então: está perto de $2,37$. Mas esses métodos só ganhariam em matrizes que não cabem no universo. Ninguém sabe se dá para chegar a $2$. É um dos grandes problemas em aberto da computação.

## O que acelera de verdade

A memória é lenta, e a conta é rápida. Programas bons partem as matrizes em **blocos** que cabem na memória próxima do processador, e fazem todos os produtos daquele bloco antes de buscar outro. São os mesmos $n^3$ produtos, dezenas de vezes mais rápido. E uma placa de vídeo faz milhares ao mesmo tempo, que é o motivo de a inteligência artificial depender delas.

## Treine

**1.** Custo de $(20 \times 30)(30 \times 40)$.

> [!resposta] Ver a resposta
>
> $pqr = 20 \cdot 30 \cdot 40 =$ **$24.000$**.

**2.** Melhor ordem para $A_{2 \times 100}B_{100 \times 3}C_{3 \times 50}$.

> [!resposta] Ver a resposta
>
> $(AB)C$: $2 \cdot 100 \cdot 3 + 2 \cdot 3 \cdot 50 = 600 + 300 = 900$.
>
> $A(BC)$: $100 \cdot 3 \cdot 50 + 2 \cdot 100 \cdot 50 = 15.000 + 10.000 = 25.000$.
>
> Melhor: **$(AB)C$**.

**3.** Com $n$ dobrado, quantas vezes mais custa a escola? E Strassen?

> [!resposta] Ver a resposta
>
> Escola: $(2n)^3 = 8n^3$, ou seja, **$8$** vezes.
>
> Strassen: um corte a mais custa um fator **$7$**.
