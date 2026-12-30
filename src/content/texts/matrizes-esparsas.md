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

São 28 casas cheias em 100. Com 1000 linhas, seriam 2.998 em um milhão.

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

> [!nao] A inversa de uma esparsa é cheia
>
> A matriz da figura, a dos vizinhos, tem inversa **sem nenhum zero**. Faz sentido: cutuque uma ponta da fila de molas e todas se mexem. Nunca inverta uma esparsa.

## O preenchimento

Escalonar combina linhas e cria números onde havia zeros. A **ordem** das equações muda tudo.

**Uma estrela:** a letra 1 aparece em todas as equações, e as outras só com ela.

- Eliminando a **1** primeiro: todas as linhas se misturam e a matriz enche.
- Eliminando a 1 por **último**: nenhum zero se perde.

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
> 5 milhões de produtos, em vez de $10^{12}$.

**3.** A soma de duas esparsas é esparsa? E o produto?

> [!resposta] Ver a resposta
>
> A soma, **sim** em geral. O produto pode **encher**.
