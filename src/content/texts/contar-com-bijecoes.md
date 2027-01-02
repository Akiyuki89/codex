> [!definicao]
>
> Se existe uma **bijeção** entre $A$ e $B$, então $|A| = |B|$. Para contar $A$, basta achar um $B$ **mais fácil** que case com ele.

> [!analogia] O salão de baile
>
> Quantos homens e quantas mulheres há no salão? Você não quer contar. Mas a música toca, todos formam pares de um com uma, e ninguém sobra. Pronto: são **iguais**. Você soube disso sem saber quantos são.

```figura
titulo: Um caminho é uma palavra
plano: -0.4 6.4 -0.8 3.6
altura: igual
eixos: nenhum
segmento neutro: 0 0 4 0
segmento neutro: 0 1 4 1
segmento neutro: 0 2 4 2
segmento neutro: 0 3 4 3
segmento neutro: 0 0 0 3
segmento neutro: 1 0 1 3
segmento neutro: 2 0 2 3
segmento neutro: 3 0 3 3
segmento neutro: 4 0 4 3
seta verde: 0 0 1 0
seta ambar: 1 0 1 1
seta verde: 1 1 2 1
seta verde: 2 1 3 1
seta ambar: 3 1 3 2
seta ambar: 3 2 3 3
seta verde: 3 3 4 3
texto neutro: 5.4 1.5 | DCDDCCD
```

## Exemplo 1: caminhos na grade

Da esquina de baixo à de cima, andando só para a **D**ireita ou para **C**ima, em uma grade de 4 por 3. Cada caminho vira uma palavra com 4 D e 3 C, e cada palavra vira um caminho. Então basta contar palavras:

$$
\binom{7}{3} = 35
$$

```conta
De onde vem o 35
\text{DDCDCCD} | um caminho, escrito como palavra de 7 letras
\binom{7}{3} | escolha em quais 3 das 7 posições ficam os C; o resto é D
= \frac{7 \cdot 6 \cdot 5}{3 \cdot 2 \cdot 1} | 7, 6 e 5 opções; divida pelas ordens das três, que não importam
= \frac{210}{6} = 35 | caminhos
```

## Exemplo 2: o torneio

**Um torneio de mata-mata tem 64 times. Quantos jogos?**

Dá para somar as rodadas: $32 + 16 + 8 + 4 + 2 + 1$. Ou casar: **cada jogo elimina exatamente um time**, e cada time eliminado perdeu exatamente um jogo. São 63 eliminados, logo **63 jogos**.

Com 1.000 times? 999. Sem somar rodada nenhuma.

## Exemplo 3: tantos pares quanto ímpares

Em um conjunto com ao menos um elemento, há tantas partes de tamanho **par** quanto de tamanho **ímpar**. Escolha um elemento especial, a **Ana**. Case cada parte sem Ana com a mesma parte **mais** a Ana. O tamanho muda de 1: um é par, o outro é ímpar. Pares perfeitos.

Com Ana, Beto e Caio, os pares são:

```conta
Casar as oito partes
\varnothing \leftrightarrow \{A\} | tamanhos 0 e 1
\{B\} \leftrightarrow \{A, B\} | tamanhos 1 e 2
\{C\} \leftrightarrow \{A, C\} | tamanhos 1 e 2
\{B, C\} \leftrightarrow \{A, B, C\} | tamanhos 2 e 3
4 \text{ pares}, \quad 4 \text{ ímpares} | em cada casal há um de cada
1 - 3 + 3 - 1 = 0 | o mesmo, contado por tamanho: linha 3 de Pascal
```

$$
\binom{n}{0} - \binom{n}{1} + \binom{n}{2} - \cdots = 0
$$

## Conferir a bijeção

Duas perguntas:

1. De cada objeto de $A$ sai **um** de $B$?
2. De cada objeto de $B$ consigo **voltar** para um, e só um, de $A$?

Se você sabe ir e sabe voltar, acabou.

> [!atencao] Casar pela metade
>
> “Cada mão de cartas dá uma soma” não é bijeção: mãos diferentes dão a mesma soma. Sem o caminho de volta, a contagem sai errada.

> [!sim] Quando $k$ para 1
>
> Se cada $b$ recebe exatamente **$k$** elementos de $A$, então $|A| = k|B|$. Conte as patas e divida por 4: eis os cachorros.

## Treine

**1.** Quantos jogos tem um mata-mata com 23 times?

> [!resposta] Ver a resposta
>
> Cada jogo elimina um time. Com 23 times, sobra 1 campeão.
>
> $23 - 1 =$ **$22$** jogos.

**2.** Quantas diagonais tem um octógono? Case com pares de vértices.

> [!resposta] Ver a resposta
>
> Cada segmento entre dois vértices é um par: $\binom{8}{2} = \frac{8 \cdot 7}{2} = 28$.
>
> 8 deles são os lados.
>
> $28 - 8 =$ **$20$** diagonais.

**3.** Quantos caminhos em uma grade 5 por 5?

> [!resposta] Ver a resposta
>
> São palavras com 5 D e 5 C: $$\binom{10}{5} = \frac{10 \cdot 9 \cdot 8 \cdot 7 \cdot 6}{5 \cdot 4 \cdot 3 \cdot 2 \cdot 1}$$
>
> $$
> = \frac{30.240}{120} = 252
> $$
