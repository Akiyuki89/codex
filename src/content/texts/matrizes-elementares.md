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

```conta
O carimbo em ação
E = \begin{pmatrix} 1 & 0 \\ -3 & 1 \end{pmatrix} | a identidade depois de $L_2 - 3L_1$
\begin{pmatrix} 1 & 0 \\ -3 & 1 \end{pmatrix} \begin{pmatrix} 2 & 1 \\ 6 & 5 \end{pmatrix} | o carimbo encosta na tabela, pela esquerda
1\,(2, 1) + 0\,(6, 5) = (2, 1) | linha 1 do carimbo: a linha 1 fica como estava
-3\,(2, 1) + 1\,(6, 5) = (0, 2) | linha 2 do carimbo: menos três vezes a linha 1, mais a linha 2
EA = \begin{pmatrix} 2 & 1 \\ 0 & 2 \end{pmatrix} | a jogada foi feita por uma multiplicação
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

```conta
Por que trocar o sinal desfaz
\begin{pmatrix} 1 & 0 \\ -k & 1 \end{pmatrix} \begin{pmatrix} 1 & 0 \\ k & 1 \end{pmatrix} | o carimbo da volta, depois do carimbo da ida
= \begin{pmatrix} 1 & 0 \\ -k+k & 1 \end{pmatrix} | na casa de baixo: $-k \cdot 1 + 1 \cdot k$
= \begin{pmatrix} 1 & 0 \\ 0 & 1 \end{pmatrix} | $-k + k = 0$: voltou a folha em branco
```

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

É por isso que o [método com a identidade ao lado](/conceitos/calcular-a-matriz-inversa) funciona: a direita vai guardando $E_k \cdots E_1 I$. Veja com $A = \begin{pmatrix} 1 & 2 \\ 3 & 7 \end{pmatrix}$:

```conta
Dois carimbos levam à identidade
E_1 A = \begin{pmatrix} 1 & 0 \\ -3 & 1 \end{pmatrix} \begin{pmatrix} 1 & 2 \\ 3 & 7 \end{pmatrix} = \begin{pmatrix} 1 & 2 \\ 0 & 1 \end{pmatrix} | $L_2 - 3L_1$: $3 - 3$ e $7 - 6$
\begin{pmatrix} 1 & -2 \\ 0 & 1 \end{pmatrix} \begin{pmatrix} 1 & 2 \\ 0 & 1 \end{pmatrix} = \begin{pmatrix} 1 & 0 \\ 0 & 1 \end{pmatrix} | o segundo carimbo, $E_2$: $L_1 - 2L_2$: $2 - 2$. Chegou na identidade
E_2E_1 = \begin{pmatrix} 1 & -2 \\ 0 & 1 \end{pmatrix} \begin{pmatrix} 1 & 0 \\ -3 & 1 \end{pmatrix} | junte os dois carimbos, o primeiro à direita
= \begin{pmatrix} 1+6 & -2 \\ -3 & 1 \end{pmatrix} = \begin{pmatrix} 7 & -2 \\ -3 & 1 \end{pmatrix} | este produto é a inversa de $A$
\begin{pmatrix} 7 & -2 \\ -3 & 1 \end{pmatrix} \begin{pmatrix} 1 & 2 \\ 3 & 7 \end{pmatrix} = \begin{pmatrix} 1 & 0 \\ 0 & 1 \end{pmatrix} | confira: $7 - 6$, $14 - 14$, $-3 + 3$ e $-6 + 7$
```

E desfazendo: **toda matriz inversível é um produto de elementares**. Qualquer transformação reversível do espaço, por complicada que seja, é uma sequência de trocas, esticadas e [cisalhamentos](/conceitos/cisalhamento).

## Embaralhar: permutação

Várias trocas seguidas dão uma matriz de **permutação**: um único 1 em cada linha e em cada coluna.

$$
\begin{pmatrix} 0 & 1 & 0 \\ 0 & 0 & 1 \\ 1 & 0 & 0 \end{pmatrix}\begin{pmatrix} a \\ b \\ c \end{pmatrix} = \begin{pmatrix} b \\ c \\ a \end{pmatrix}
$$

A inversa dela é a **transposta**: leia a troca ao contrário.

```conta
Embaralhar e desembaralhar
\begin{pmatrix} 0 & 1 & 0 \\ 0 & 0 & 1 \\ 1 & 0 & 0 \end{pmatrix} \begin{pmatrix} 7 \\ 8 \\ 9 \end{pmatrix} = \begin{pmatrix} 8 \\ 9 \\ 7 \end{pmatrix} | a linha 1 pega o segundo, a 2 o terceiro, a 3 o primeiro
\begin{pmatrix} 0 & 0 & 1 \\ 1 & 0 & 0 \\ 0 & 1 & 0 \end{pmatrix} \begin{pmatrix} 8 \\ 9 \\ 7 \end{pmatrix} | agora a transposta, no que saiu
= \begin{pmatrix} 7 \\ 8 \\ 9 \end{pmatrix} | tudo voltou ao lugar
```

## Treine

**1.** Matriz $2 \times 2$ de $L_1 \to L_1 + 4L_2$.

> [!resposta] Ver a resposta
>
> Faça a jogada na identidade. A linha 1, $(1, 0)$, vira $(1, 0) + 4\,(0, 1) = (1, 4)$.
>
> $$
> \begin{pmatrix} 1 & 4 \\ 0 & 1 \end{pmatrix}
> $$

**2.** O que faz $\begin{pmatrix} 1 & 0 & 0 \\ 0 & 0 & 1 \\ 0 & 1 & 0 \end{pmatrix}$ pela esquerda?

> [!resposta] Ver a resposta
>
> Compare com a identidade: a linha 2 é $(0, 0, 1)$, que era a 3, e a linha 3 é $(0, 1, 0)$, que era a 2.
>
> Ela **troca as linhas 2 e 3**. Em $(a, b, c)$, devolve $(a, c, b)$.

**3.** Quantas permutações $3 \times 3$ existem?

> [!resposta] Ver a resposta
>
> Para a primeira linha há 3 escolhas; para a segunda, sobram 2; para a última, 1.
>
> $3 \cdot 2 \cdot 1 = 3! = 6$.
