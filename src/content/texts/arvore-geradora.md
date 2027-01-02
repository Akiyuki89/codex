> [!definicao]
>
> Uma **árvore geradora** de um grafo conexo $G$ é uma **árvore** que usa **todos** os vértices de $G$ e **só** arestas de $G$. Tem sempre $n - 1$ arestas.

> [!analogia] Neve na cidade
>
> Nevou, e há poucos tratores. Não dá para limpar todas as ruas. Quais limpar para que **todas** as casas continuem ligadas, com o mínimo de trabalho? Basta uma árvore: nenhum desvio, ninguém isolado. O caminho até a padaria pode ficar mais longo, mas existe.

```figura
titulo: Um grafo, vários esqueletos
plano: -0.75 6.15 -0.75 3.75
altura: igual
eixos: nenhum
passo: O grafo: 5 vértices, 7 arestas.
segmento neutro: 0.42 3 2.58 3
segmento neutro: 3 2.58 3 0.42
segmento neutro: 2.58 0 0.42 0
segmento neutro: 0 2.58 0 0.42
segmento neutro: 0.3 2.7 2.7 0.3
segmento neutro: 3.36 2.78 5.04 1.72
segmento neutro: 3.36 0.22 5.04 1.28
disco neutro: 0 3 0.42 | a
disco neutro: 3 3 0.42 | b
disco neutro: 3 0 0.42 | c
disco neutro: 0 0 0.42 | d
disco neutro: 5.4 1.5 0.42 | e
passo: Uma árvore geradora: 4 arestas.
segmento verde: 0.42 3 2.58 3
segmento neutro: 3 2.58 3 0.42
segmento neutro: 2.58 0 0.42 0
segmento verde: 0 2.58 0 0.42
segmento verde: 0.3 2.7 2.7 0.3
segmento neutro: 3.36 2.78 5.04 1.72
segmento verde: 3.36 0.22 5.04 1.28
disco verde: 0 3 0.42 | a
disco verde: 3 3 0.42 | b
disco verde: 3 0 0.42 | c
disco verde: 0 0 0.42 | d
disco verde: 5.4 1.5 0.42 | e
passo: Outra.
segmento ambar: 0.42 3 2.58 3
segmento ambar: 3 2.58 3 0.42
segmento ambar: 2.58 0 0.42 0
segmento neutro: 0 2.58 0 0.42
segmento neutro: 0.3 2.7 2.7 0.3
segmento ambar: 3.36 2.78 5.04 1.72
segmento neutro: 3.36 0.22 5.04 1.28
disco ambar: 0 3 0.42 | a
disco ambar: 3 3 0.42 | b
disco ambar: 3 0 0.42 | c
disco ambar: 0 0 0.42 | d
disco ambar: 5.4 1.5 0.42 | e
```

## Achar uma

**Tirando:** enquanto houver ciclo, apague uma aresta dele. Nunca desliga ninguém, porque sobra o outro lado do ciclo.

**Pondo:** comece sem arestas; vá acrescentando as que **não** fecham ciclo. Pare com $n - 1$.

**Andando:** saia de um vértice e guarde a aresta sempre que ela levar a alguém **novo**. É o que fazem as buscas em largura e em profundidade.

Logo, todo grafo **conexo** tem uma. E, se tem uma, é conexo.

## Quantas arestas sobram

Um grafo conexo com $n$ vértices e $m$ arestas tem

$$
m - (n - 1) = m - n + 1
$$

arestas **fora** da árvore. Cada uma, devolvida, fecha exatamente **um** ciclo: são os **ciclos fundamentais**. No desenho, $7 - 4 = 3$. São também as faces de dentro.

```conta
Os três ciclos do desenho
\{ab, \; ac, \; ad, \; ce\} | uma árvore geradora: $5 - 1 = 4$ arestas
+ \, bc: \; a, b, c | a 1ª que ficou de fora fecha este ciclo
+ \, cd: \; a, c, d | a 2ª
+ \, be: \; a, b, e, c | a 3ª
7 - 5 + 1 = 3 | pela fórmula: **três** ciclos
```

## Trocar uma por outra

Ponha uma aresta nova: nasce um ciclo. Tire **outra** aresta desse ciclo: voltou a ser árvore geradora. De troca em troca, chega-se de qualquer uma a qualquer outra. Esse é o motor da [árvore geradora mínima](/conceitos/arvore-geradora-minima).

```conta
Uma troca, na mesma árvore
\{ab, \; ac, \; ad, \; ce\} | o começo
+ \, bc | fecha o ciclo $a, b, c$
- \, ac | tire outra do **mesmo** ciclo
\{ab, \; bc, \; ad, \; ce\} | 4 arestas, tudo ligado: $d, a, b, c, e$ em fila
```

## Quantas há

| Grafo | Árvores geradoras |
| --- | --- |
| Árvore | 1 |
| Ciclo $C_n$ | $n$ |
| Completo $K_n$ | $n^{n-2}$ |
| O do desenho | 21 |

```conta
De onde vem o 21
\binom{7}{4} = 35 | os jeitos de escolher 4 das 7 arestas
3 \cdot 4 = 12 | as que têm um triângulo: 3 triângulos, e a 4ª aresta é uma das outras 4
2 | as que são um ciclo de 4: $a, b, c, d$ e $a, b, e, c$
35 - 12 - 2 = 21 | sem ciclo e com $n - 1$ arestas: é **árvore**
```

Para um grafo qualquer, o **teorema de Kirchhoff** dá a resposta: monte a [laplaciana](/conceitos/laplaciana-de-um-grafo), apague uma linha e uma coluna, e calcule o determinante.

```conta
Kirchhoff no triângulo
L = \begin{pmatrix} 2 & -1 & -1 \\ -1 & 2 & -1 \\ -1 & -1 & 2 \end{pmatrix} | graus na diagonal, $-1$ em cada aresta
\begin{pmatrix} 2 & -1 \\ -1 & 2 \end{pmatrix} | apague a última linha e a última coluna
2 \cdot 2 - (-1)(-1) = 3 | o determinante
C_3 \text{ tem } 3, \quad 3^{3-2} = 3 | bate com as duas linhas da tabela
```

> [!atencao] Não preserva distâncias
>
> A árvore garante que há caminho, e não que ele seja curto. Se as distâncias importam, use a árvore dos **menores caminhos** a partir de um ponto, que é outra.

> [!sim] Redes de computadores
>
> Cabos em ciclo fazem uma mensagem dar voltas para sempre. Os aparelhos combinam entre si uma árvore geradora e **desligam** as outras portas. Se um cabo cai, religam uma.

## Treine

**1.** Quantas arestas tem uma árvore geradora de um grafo com 30 vértices e 70 arestas?

> [!resposta] Ver a resposta
>
> $n - 1 = 30 - 1 =$ **29**. O 70 não entra: ele diz quantas sobram, $70 - 29 = 41$.

**2.** Quantas árvores geradoras tem $C_8$?

> [!resposta] Ver a resposta
>
> São 8 arestas, e a árvore tem 7: tire uma qualquer.
>
> 8 escolhas: **8**

**3.** Um grafo desconexo tem árvore geradora?

> [!resposta] Ver a resposta
>
> A árvore teria de ligar todos usando só arestas do grafo, e entre os pedaços não há nenhuma.
>
> **Não**, só uma floresta geradora.
