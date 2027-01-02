> [!definicao]
>
> O **triângulo de Pascal** é a tabela em que a linha $n$, posição $p$ (as duas começando em 0), guarda $\binom{n}{p}$.

> [!analogia] A máquina de bolinhas
>
> Uma bolinha cai em uma parede cheia de pregos. Em cada prego, vai para a esquerda ou para a direita. Quantos caminhos chegam a cada prego? Só dá para chegar vindo dos **dois de cima**. Então some os caminhos deles. O triângulo é o mapa dessa contagem.

```figura
titulo: Cada número soma os dois de cima
plano: -4.6 4.6 -0.5 6.6
altura: 330
eixos: nenhum
passo: As beiradas são sempre 1.
texto verde: 0 6 | 1
texto verde: -0.7 5 | 1
texto verde: 0.7 5 | 1
texto verde: -1.4 4 | 1
texto verde: 1.4 4 | 1
texto verde: -2.1 3 | 1
texto verde: 2.1 3 | 1
texto verde: -2.8 2 | 1
texto verde: 2.8 2 | 1
texto verde: -3.5 1 | 1
texto verde: 3.5 1 | 1
passo: Preencha de cima para baixo, somando vizinhos.
texto neutro: 0 6 | 1
texto neutro: -0.7 5 | 1
texto neutro: 0.7 5 | 1
texto neutro: -1.4 4 | 1
texto neutro: 0 4 | 2
texto neutro: 1.4 4 | 1
texto neutro: -2.1 3 | 1
texto neutro: -0.7 3 | 3
texto neutro: 0.7 3 | 3
texto neutro: 2.1 3 | 1
texto neutro: -2.8 2 | 1
texto neutro: -1.4 2 | 4
texto ambar: 0 2 | 6
texto ambar: 1.4 2 | 4
texto neutro: 2.8 2 | 1
texto neutro: -3.5 1 | 1
texto neutro: -2.1 1 | 5
texto neutro: -0.7 1 | 10
texto lilas: 0.7 1 | 10
texto neutro: 2.1 1 | 5
texto neutro: 3.5 1 | 1
seta ambar: 0.1 1.75 0.45 1.3
seta ambar: 1.3 1.75 0.95 1.3
passo: Some a coluna 1, 3, 6 e saia pela diagonal: 1 + 3 + 6 = 10.
texto neutro: 0 6 | 1
texto neutro: -0.7 5 | 1
texto neutro: 0.7 5 | 1
texto neutro: -1.4 4 | 1
texto neutro: 0 4 | 2
texto verde: 1.4 4 | 1
texto neutro: -2.1 3 | 1
texto neutro: -0.7 3 | 3
texto verde: 0.7 3 | 3
texto neutro: 2.1 3 | 1
texto neutro: -2.8 2 | 1
texto neutro: -1.4 2 | 4
texto verde: 0 2 | 6
texto neutro: 1.4 2 | 4
texto neutro: 2.8 2 | 1
texto neutro: -3.5 1 | 1
texto neutro: -2.1 1 | 5
texto neutro: -0.7 1 | 10
texto ambar: 0.7 1 | 10
texto neutro: 2.1 1 | 5
texto neutro: 3.5 1 | 1
```

## Como ler

A linha 5 é 1, 5, 10, 10, 5, 1. Então $\binom{5}{0} = 1$, $\binom{5}{1} = 5$, $\binom{5}{2} = 10$ e assim por diante. **Contamos a partir do zero**, tanto a linha quanto a posição.

Para escrever a linha seguinte, some os vizinhos e ponha 1 nas pontas. Da linha 5 para a linha 6:

```conta
Montar a linha 6
1 + 5 = 6 | os dois primeiros da linha 5
5 + 10 = 15 | o segundo e o terceiro
10 + 10 = 20 | os dois do meio
10 + 5 = 15 \qquad 5 + 1 = 6 | daqui em diante, o espelho
1,\ 6,\ 15,\ 20,\ 15,\ 6,\ 1 | com 1 nas duas pontas
```

## Os segredos do triângulo

**Linhas somam potências de 2.** Linha 4: $1 + 4 + 6 + 4 + 1 = 16 = 2^4$. Cada número da linha 4 desce para **dois** números da linha 5:

```conta
Por que a soma dobra a cada linha
1 + (1+4) + (4+6) + (6+4) + (4+1) + 1 | a linha 5, escrita com os números da linha 4
= 2 \cdot (1 + 4 + 6 + 4 + 1) | cada número da linha 4 aparece duas vezes
= 2 \cdot 16 = 32 | a soma da linha 5 é o dobro da soma da linha 4
```

**É simétrico.** Ler da esquerda ou da direita dá no mesmo.

**Soma com sinais trocados dá zero.** Linha 4: $1 - 4 + 6 - 4 + 1 = 0$.

**Teorema das colunas.** Some uma coluna a partir do topo dela e a resposta está uma linha abaixo, uma posição à direita:

$$
\binom{p}{p} + \binom{p+1}{p} + \cdots + \binom{n}{p} = \binom{n+1}{p+1}
$$

```conta
Por que a coluna soma assim
\binom{2}{2} + \binom{3}{2} + \binom{4}{2} | a coluna 2, da linha 2 até a linha 4
= \verde{\binom{3}{3} + \binom{3}{2}} + \binom{4}{2} | troque $\binom{2}{2}$ por $\binom{3}{3}$: os dois valem 1
= \verde{\binom{4}{3}} + \binom{4}{2} | dois vizinhos da linha 3 somam o de baixo (Stifel)
= \binom{5}{3} | de novo Stifel, agora na linha 4
1 + 3 + 6 = 10 | com números: e $\binom{5}{3}$ é mesmo 10
```

**Diagonais inclinadas dão Fibonacci:** 1, 1, 2, 3, 5, 8...

## Usar para somar sequências

**Quanto é $1 + 2 + 3 + \cdots + 100$?** É a coluna 1:

$$
\binom{1}{1} + \binom{2}{1} + \cdots + \binom{100}{1} = \binom{101}{2} = 5050
$$

```conta
Ler a soma na coluna 1
\binom{k}{1} = k | escolher 1 entre $k$: por isso a coluna 1 é 1, 2, 3, 4...
\binom{1}{1} + \binom{2}{1} + \cdots + \binom{100}{1} = \binom{101}{2} | teorema das colunas, com $p = 1$ e $n = 100$
\binom{101}{2} = \frac{101 \cdot 100}{2} = 101 \cdot 50 = 5\,050 | abra a combinação
```

> [!sim] Abrir potências
>
> A linha 3 dá $(a + b)^3 = 1a^3 + 3a^2b + 3ab^2 + 1b^3$. É o [binômio de Newton](/conceitos/binomio-de-newton).

> [!atencao] Contar a linha errada
>
> A linha que começa com 1, 4 é a linha **4**, e não a quinta. A segunda posição mostra o número da linha.

## Treine

**1.** Escreva a linha 6.

> [!resposta] Ver a resposta
>
> Some os vizinhos da linha 5 (1, 5, 10, 10, 5, 1):
>
> $1+5 = 6$, $5+10 = 15$, $10+10 = 20$, $10+5 = 15$, $5+1 = 6$.
>
> Com as pontas: **1, 6, 15, 20, 15, 6, 1**.

**2.** Some $\binom{2}{2} + \binom{3}{2} + \binom{4}{2} + \binom{5}{2} + \binom{6}{2}$.

> [!resposta] Ver a resposta
>
> É a coluna 2, da linha 2 até a 6. A resposta fica uma linha abaixo, uma posição à direita.
>
> $$
> \binom{7}{3} = \frac{7 \cdot 6 \cdot 5}{6} = 35
> $$
>
> Somando na mão: $1 + 3 + 6 + 10 + 15 = 35$.

**3.** Quanto soma a linha 10?

> [!resposta] Ver a resposta
>
> A linha 0 soma 1, e cada linha dobra a anterior: 1, 2, 4, 8, 16, 32, 64, 128, 256, 512, 1 024.
>
> $$
> 2^{10} = 1\,024
> $$
