> [!definicao]
>
> Toda árvore com $n$ vértices tem **$n - 1$ arestas**. Se $n \ge 2$, tem ao menos **duas folhas**. E toda árvore é **bipartida** e **planar**.

> [!analogia] Filhos e pais
>
> Escolha alguém para ser o topo da família. Cada pessoa, menos o topo, tem **uma** linha para o seu responsável. Então o número de linhas é o de pessoas **menos uma**. É só isso.

```figura
titulo: Desmontar, folha por folha
plano: -0.75 6.15 -0.55 4.55
altura: igual
eixos: nenhum
passo: 7 vértices, 6 arestas. Folhas em verde.
segmento neutro: 0.4 2 1.4 2
segmento neutro: 2.2 2 3.2 2
segmento neutro: 4 2 5 2
segmento neutro: 1.8 2.4 1.8 3.4
segmento neutro: 3.6 1.6 3.6 0.6
segmento neutro: 5.4 2.4 5.4 3.4
disco verde: 0 2 0.4 | a
disco neutro: 1.8 2 0.4 | b
disco neutro: 3.6 2 0.4 | c
disco neutro: 5.4 2 0.4 | d
disco verde: 1.8 3.8 0.4 | e
disco verde: 3.6 0.2 0.4 | f
disco verde: 5.4 3.8 0.4 | g
passo: Tire as folhas: sobra b, c, d.
segmento neutro: 2.2 2 3.2 2
segmento neutro: 4 2 5 2
disco verde: 1.8 2 0.4 | b
disco neutro: 3.6 2 0.4 | c
disco verde: 5.4 2 0.4 | d
passo: Tire de novo: sobra o centro.
disco ambar: 3.6 2 0.4 | c
```

## Por que $n - 1$

```conta
Indução no número de vértices
n = 1: \; 0 = 1 - 1 | **base:** um ponto, nenhuma aresta
n - 1 \text{ vértices} \to n - 2 \text{ arestas} | **hipótese:** vale para a árvore menor
n \to n - 1 \text{ vértices} | tire uma folha, com a única aresta dela: continua árvore
(n - 2) + 1 = n - 1 | devolva a folha: volta **uma** aresta $\blacksquare$
```

## Por que ao menos duas folhas

Pegue o **caminho mais longo** da árvore. Olhe uma ponta dele. Se ela tivesse outro vizinho fora do caminho, daria para esticar. Se o vizinho fosse do caminho, haveria um ciclo. Logo, a ponta só tem um vizinho: é folha. São duas pontas. $\blacksquare$

É o [princípio do extremo](/conceitos/principio-do-extremo) em ação.

## Contar folhas pelos graus

A soma dos graus é $2(n - 1)$. Tire 2 de cada um dos $n$ vértices:

```conta
De onde vem o $-2$
\sum_v \deg v = 2(n - 1) | o aperto de mãos, com $n - 1$ arestas
\sum_v (\deg v - 2) = 2(n - 1) - 2n | tirei 2, $n$ vezes
= 2n - 2 - 2n | abra os parênteses
= -2 | os $n$ cancelam: não depende do tamanho
```

Ou seja,

$$
\sum_v (\deg v - 2) = -2
$$

Cada folha contribui com $-1$, e cada grau $d$ com $d - 2$. Logo,

$$
\text{folhas} = 2 + \sum_{\deg v \ge 3} (\deg v - 2)
$$

Cada **bifurcação** a mais cria uma folha a mais. Uma árvore com um vértice de grau 5 e outro de grau 3 (e o resto 1 ou 2) tem $2 + 3 + 1 = 6$ folhas.

```conta
Confira na árvore de grau 5 e grau 3
(5 - 2) + (3 - 2) = 4 | o que os dois vértices grandes contribuem
-1 \cdot f + 4 = -2 | cada folha vale $1 - 2 = -1$; grau 2 vale zero
f = 6 | isole o número de folhas
5 + 3 + 6 = 14 = 2 \cdot 7 | a soma dos graus: 8 vértices e 7 arestas, **certo**
```

## O centro

Tire todas as folhas ao mesmo tempo. Repita. No fim sobra **um** vértice ou **dois vizinhos**: é o **centro**, o melhor lugar para ficar perto de todos, no pior caso.

```conta
O centro na figura
\{a, e, f, g\} | 1ª rodada: as quatro folhas saem juntas
b - c - d | sobrou uma fila de três
\{b, d\} | 2ª rodada: as novas folhas
c | sobrou o **centro**: todos estão a 2 passos ou menos dele
```

Se o caminho mais longo tem comprimento **par**, é um só; se **ímpar**, são dois.

> [!atencao] Tirar todas de uma vez
>
> No método do centro, tire as folhas **da rodada** juntas. Se tirar uma por uma, novas folhas aparecem no meio e a resposta sai torta.

> [!sim] Conferir de cabeça
>
> Contou 12 pessoas e 12 linhas em um organograma? Alguém tem dois chefes, ou há um pedaço solto com um ciclo. O certo seriam 11.

## Treine

**1.** Uma árvore tem 100 vértices. Quantas arestas?

> [!resposta] Ver a resposta
>
> $100 - 1 =$ **99**

**2.** Uma árvore tem 3 vértices de grau 3 e nenhum maior. Quantas folhas?

> [!resposta] Ver a resposta
>
> Cada grau 3 contribui com $3 - 2 = 1$: $2 + 1 + 1 + 1 =$ **5**

**3.** Qual árvore tem exatamente duas folhas?

> [!resposta] Ver a resposta
>
> Pela fórmula, $2 = 2 + \sum(\deg v - 2)$: a soma tem de ser zero.
>
> Então não há vértice de grau 3 ou mais: todos têm grau 1 ou 2. É o **caminho**.
