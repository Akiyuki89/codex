> [!definicao]
>
> Uma **matriz elementar** é a identidade depois de **uma** [operação de linha](/conceitos/operacoes-elementares). Multiplicar $A$ por ela, **pela esquerda**, faz a mesma operação em $A$.

> [!analogia] O carimbo
>
> Em vez de explicar toda vez “some duas vezes a primeira linha na segunda”, você manda fazer um **carimbo**. Encostou o carimbo em qualquer tabela, a jogada está feita. E como se faz o carimbo? Fazendo a jogada, uma vez, na folha em branco. A folha em branco das matrizes é a identidade.

```figura
titulo: O carimbo de L2 − 3·L1
plano: -0.4 10.4 -0.4 3.4
altura: igual
eixos: nenhum
passo: O carimbo: a identidade com um −3.
retangulo neutro: 0 1.4 1.2 1.2 | 1
retangulo neutro: 1.2 1.4 1.2 1.2 | 0
retangulo ambar: 0 0.2 1.2 1.2 | −3
retangulo neutro: 1.2 0.2 1.2 1.2 | 1
passo: Encoste em uma matriz qualquer.
retangulo neutro: 0 1.4 1.2 1.2 | 1
retangulo neutro: 1.2 1.4 1.2 1.2 | 0
retangulo ambar: 0 0.2 1.2 1.2 | −3
retangulo neutro: 1.2 0.2 1.2 1.2 | 1
texto neutro: 3 1.4 | ×
retangulo verde: 3.6 1.4 1.2 1.2 | 2
retangulo verde: 4.8 1.4 1.2 1.2 | 1
retangulo verde: 3.6 0.2 1.2 1.2 | 6
retangulo verde: 4.8 0.2 1.2 1.2 | 5
passo: A linha 1 ficou, e a linha 2 perdeu 3 vezes a primeira.
retangulo neutro: 0 1.4 1.2 1.2 | 1
retangulo neutro: 1.2 1.4 1.2 1.2 | 0
retangulo ambar: 0 0.2 1.2 1.2 | −3
retangulo neutro: 1.2 0.2 1.2 1.2 | 1
texto neutro: 3 1.4 | ×
retangulo verde: 3.6 1.4 1.2 1.2 | 2
retangulo verde: 4.8 1.4 1.2 1.2 | 1
retangulo verde: 3.6 0.2 1.2 1.2 | 6
retangulo verde: 4.8 0.2 1.2 1.2 | 5
texto neutro: 6.8 1.4 | =
retangulo verde: 7.6 1.4 1.2 1.2 | 2
retangulo verde: 8.8 1.4 1.2 1.2 | 1
retangulo lilas: 7.6 0.2 1.2 1.2 | 0
retangulo lilas: 8.8 0.2 1.2 1.2 | 2
```

## Os três carimbos

| Jogada | Matriz |
| --- | --- |
| trocar $L_1$ e $L_2$ | $\begin{pmatrix} 0 & 1 \\ 1 & 0 \end{pmatrix}$ |
| $L_2 \to 5L_2$ | $\begin{pmatrix} 1 & 0 \\ 0 & 5 \end{pmatrix}$ |
| $L_2 \to L_2 + kL_1$ | $\begin{pmatrix} 1 & 0 \\ k & 1 \end{pmatrix}$ |

> [!sim] Como lembrar onde vai o k
>
> A linha que **muda** é a linha do $k$. A linha que é **consultada** dá a coluna. Mudou a 2 olhando a 1: $k$ na casa $(2, 1)$.

## A volta

Cada jogada se desfaz com outra do mesmo tipo:

- trocar: trocar de novo;
- multiplicar por 5: multiplicar por $\frac{1}{5}$;
- somar $k$ vezes: somar $-k$ vezes.

$$
\begin{pmatrix} 1 & 0 \\ -3 & 1 \end{pmatrix}^{-1} = \begin{pmatrix} 1 & 0 \\ 3 & 1 \end{pmatrix}
$$

Só troca o sinal do $k$. Nenhuma conta.

> [!nao] Pela esquerda, linhas; pela direita, colunas
>
> $EA$ mexe nas **linhas** de $A$. $AE$ mexe nas **colunas**. Trocar o lado muda a operação toda.

## Escalonar é multiplicar

Uma sequência de jogadas vira uma fila de carimbos:

$$
E_3E_2E_1A = U
$$

O primeiro a agir fica **mais perto** de $A$. Se a escada chega à identidade, $E_k \cdots E_1 A = I$. Quem multiplicado por $A$ dá $I$? A inversa! Logo,

$$
A^{-1} = E_k \cdots E_2E_1
$$

É por isso que o [método com a identidade ao lado](/conceitos/calcular-a-matriz-inversa) funciona: a direita vai guardando $E_k \cdots E_1 I$.

E desfazendo: **toda matriz inversível é um produto de elementares**. Qualquer transformação reversível do espaço, por complicada que seja, é uma sequência de trocas, esticadas e [cisalhamentos](/conceitos/cisalhamento).

## Embaralhar: permutação

Várias trocas seguidas dão uma matriz de **permutação**: um único 1 em cada linha e em cada coluna.

$$
\begin{pmatrix} 0 & 1 & 0 \\ 0 & 0 & 1 \\ 1 & 0 & 0 \end{pmatrix}\begin{pmatrix} a \\ b \\ c \end{pmatrix} = \begin{pmatrix} b \\ c \\ a \end{pmatrix}
$$

A inversa dela é a **transposta**: é só ler a troca ao contrário.

## Treine

**1.** Matriz $2 \times 2$ de $L_1 \to L_1 + 4L_2$.

> [!resposta] Ver a resposta
>
> $\begin{pmatrix} 1 & 4 \\ 0 & 1 \end{pmatrix}$.

**2.** O que faz $\begin{pmatrix} 1 & 0 & 0 \\ 0 & 0 & 1 \\ 0 & 1 & 0 \end{pmatrix}$ pela esquerda?

> [!resposta] Ver a resposta
>
> Troca as linhas 2 e 3.

**3.** Quantas permutações $3 \times 3$ existem?

> [!resposta] Ver a resposta
>
> $3! = 6$, uma para cada jeito de ordenar três linhas.
