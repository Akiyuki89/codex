> [!definicao]
>
> Uma matriz é **esparsa** quando quase todas as casas são zero, tantas que vale a pena guardar **só as outras**.

> [!analogia] A lista de presença
>
> Uma escola tem 1000 alunos. Hoje faltaram 7. Você anota os 1000 nomes com “veio” ou “faltou”? Não: anota **os 7**. O resto se entende. Uma matriz esparsa é uma lista de faltas.

```figura
titulo: Uma matriz de vizinhos: quase tudo vazio
plano: -0.4 10.4 -0.4 10.4
altura: igual
eixos: nenhum
retangulo neutro: 0 0 10 10
retangulo verde: 0 9 1 1
retangulo verde: 1 8 1 1
retangulo verde: 2 7 1 1
retangulo verde: 3 6 1 1
retangulo verde: 4 5 1 1
retangulo verde: 5 4 1 1
retangulo verde: 6 3 1 1
retangulo verde: 7 2 1 1
retangulo verde: 8 1 1 1
retangulo verde: 9 0 1 1
retangulo lilas: 1 9 1 1
retangulo lilas: 2 8 1 1
retangulo lilas: 3 7 1 1
retangulo lilas: 4 6 1 1
retangulo lilas: 5 5 1 1
retangulo lilas: 6 4 1 1
retangulo lilas: 7 3 1 1
retangulo lilas: 8 2 1 1
retangulo lilas: 9 1 1 1
retangulo lilas: 0 8 1 1
retangulo lilas: 1 7 1 1
retangulo lilas: 2 6 1 1
retangulo lilas: 3 5 1 1
retangulo lilas: 4 4 1 1
retangulo lilas: 5 3 1 1
retangulo lilas: 6 2 1 1
retangulo lilas: 7 1 1 1
retangulo lilas: 8 0 1 1
```

```conta
Contar as casas cheias
10 + 9 + 9 = 28 | com 10 linhas: a diagonal tem 10, e cada faixa vizinha tem uma a menos
n + 2(n - 1) = 3n - 2 | o mesmo, com $n$ linhas
3 \cdot 1.000 - 2 = 2.998 | com $n = 1.000$
\frac{2.998}{1.000.000} \approx 0,3\% | quase tudo vazio
```

## Guardar

$$
\begin{pmatrix} 0 & 0 & 5 \\ 2 & 0 & 0 \\ 0 & 0 & 7 \end{pmatrix}
$$

vira três fichas: (linha 1, coluna 3, valor 5), (2, 1, 2), (3, 3, 7).

## A conta que impressiona

**Uma rede social com 100 milhões de pessoas, 200 amigos cada.**

### 1. Tabela cheia

$10^8 \cdot 10^8 = 10^{16}$ casas

### 2. Não nulas

$10^8 \cdot 200 = 2 \cdot 10^{10}$

### 3. Economia

**500 mil vezes** menos

A primeira não cabe em nenhum lugar do mundo de forma razoável. A segunda cabe em alguns discos.

## Multiplicar por um vetor

Percorra só as fichas: para cada $(i, j, v)$, some $v \cdot x_j$ na posição $i$. O custo é o número de fichas, e não $n^2$. É por isso que os métodos que **só** multiplicam por vetor são os reis aqui: [método da potência](/conceitos/metodo-da-potencia), [Jacobi](/conceitos/metodos-iterativos-para-sistemas), [gradiente conjugado](/conceitos/gradiente-conjugado).

```conta
As três fichas vezes $\vec{x} = (1, 2, 3)$
(1, 3, 5):\; 5 \cdot x_3 = 5 \cdot 3 = 15 | soma 15 na posição 1
(2, 1, 2):\; 2 \cdot x_1 = 2 \cdot 1 = 2 | soma 2 na posição 2
(3, 3, 7):\; 7 \cdot x_3 = 7 \cdot 3 = 21 | soma 21 na posição 3
A\vec{x} = (15, 2, 21) | três produtos, em vez dos nove da tabela cheia
```

> [!nao] A inversa de uma esparsa é cheia
>
> A matriz da figura, a dos vizinhos, tem inversa **sem nenhum zero**. Faz sentido: cutuque uma ponta da fila de molas e todas se mexem. Nunca inverta uma esparsa.

Com três linhas já se vê:

$$
\begin{pmatrix} 2 & -1 & 0 \\ -1 & 2 & -1 \\ 0 & -1 & 2 \end{pmatrix}^{-1}
$$

$$
= \frac{1}{4}\begin{pmatrix} 3 & 2 & 1 \\ 2 & 4 & 2 \\ 1 & 2 & 3 \end{pmatrix}
$$

Confira a primeira linha vezes a primeira coluna: $\frac{1}{4}(2 \cdot 3 - 1 \cdot 2 + 0) = \frac{4}{4} = 1$ ✓.

## O preenchimento

Escalonar combina linhas e cria números onde havia zeros. A **ordem** das equações muda tudo.

**Uma estrela:** a letra 1 aparece em todas as equações, e as outras só com ela.

- Eliminando a **1** primeiro: todas as linhas se misturam e a matriz enche.
- Eliminando a 1 por **último**: nenhum zero se perde.

```conta
Eliminando a letra 1 primeiro
\begin{pmatrix} 2 & 1 & 1 \\ 1 & 2 & 0 \\ 1 & 0 & 2 \end{pmatrix} | a estrela com três letras: dois zeros
L_2 - \tfrac{1}{2}L_1 = (0;\; 1,5;\; \erro{-0,5}) | o zero da linha 2 foi embora: $0 - 0,5$
L_3 - \tfrac{1}{2}L_1 = (0;\; \erro{-0,5};\; 1,5) | o da linha 3 também
\text{zeros perdidos: } 2 | a parte que falta resolver ficou cheia
```

```conta
Deixando a letra 1 para o fim
\begin{pmatrix} 2 & 0 & 1 \\ 0 & 2 & 1 \\ 1 & 1 & 2 \end{pmatrix} | as mesmas equações, com a letra 1 na última posição
L_3 - \tfrac{1}{2}L_1 = (0;\; 1;\; 1,5) | a linha 2 já tinha zero ali: nem se mexe nela
L_3 - \tfrac{1}{2}L_2 = (0;\; 0;\; 1) | pronto: virou escada
\text{zeros perdidos: } 0 | nenhuma casa vazia foi preenchida
```

Com três letras, perdem-se 2 zeros. Com mil, a primeira ordem enche quase **um milhão** de casas, e a segunda, nenhuma.

Mesma matriz, mesma resposta. Os programas gastam tempo só escolhendo a ordem, e vale a pena.

> [!sim] Por que o mundo é esparso
>
> Cada coisa só fala com poucas. Um quadradinho de metal encosta em quatro vizinhos. Uma página tem uns cinquenta links. Uma pessoa viu trezentos filmes, em cem mil. **Muito** grande quase sempre quer dizer **muito** vazio.

## Zero ou não sei?

Na tabela de notas de filmes, a casa vazia não é nota zero: é **desconhecida**. Tratar como zero diria que todos detestam o que não viram. É o cuidado central dos [sistemas de recomendação](/conceitos/sistemas-de-recomendacao-com-matrizes).

## Treine

**1.** Fichas de $\begin{pmatrix} 0 & 4 \\ 0 & 0 \end{pmatrix}$.

> [!resposta] Ver a resposta
>
> Uma: linha 1, coluna 2, valor 4.

**2.** $n = 10^6$, com 5 não nulos por linha. Contas de $A\vec{x}$?

> [!resposta] Ver a resposta
>
> Cada casa cheia custa um produto: $10^6 \cdot 5 =$ **5 milhões**.
>
> Na tabela cheia seriam $10^6 \cdot 10^6 = 10^{12}$: 200 mil vezes mais.

**3.** A soma de duas esparsas é esparsa? E o produto?

> [!resposta] Ver a resposta
>
> A soma, **sim** em geral: só há casa cheia onde uma das duas tinha.
>
> O produto pode **encher**. Uma coluna cheia vezes uma linha cheia dá tudo cheio: $\begin{pmatrix} 1 & 0 \\ 1 & 0 \end{pmatrix}\begin{pmatrix} 1 & 1 \\ 0 & 0 \end{pmatrix} = \begin{pmatrix} 1 & 1 \\ 1 & 1 \end{pmatrix}$.
