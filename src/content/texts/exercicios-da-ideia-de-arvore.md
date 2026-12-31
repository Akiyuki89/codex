> [!analogia] A família no almoço
>
> Vovó no topo, os filhos embaixo, os netos, os bisnetos. Cada pessoa, menos a vovó, tem **uma** linha para cima. Vinte pessoas na mesa, dezenove linhas. Se você contar vinte, ou alguém tem duas mães, ou há um penetra.

## Fácil

**1.** Uma árvore tem 15 vértices. Quantas arestas?

> [!resposta] Ver a resolução
>
> **14**

**2.** Qual o menor número de folhas de uma árvore com 2 ou mais vértices?

> [!resposta] Ver a resolução
>
> **2**

**3.** Quantos vértices cabem no nível 4 de uma árvore binária (raiz no nível 0)?

> [!resposta] Ver a resolução
>
> $2^4 = 16$

**4.** Quantos vértices, no máximo, tem uma binária de altura 4?

> [!resposta] Ver a resolução
>
> $2^5 - 1 = 31$

**5.** Raiz M, filho esquerdo E, direito R. Dê a pré-ordem e a pós-ordem.

> [!resposta] Ver a resolução
>
> **M, E, R** e **E, R, M**

## Médio

**6.** Uma floresta tem 30 vértices e 25 arestas. Quantas árvores?

> [!resposta] Ver a resolução
>
> **5**

**7.** Uma binária cheia tem 15 internos. Quantas folhas?

> [!resposta] Ver a resolução
>
> **16**

**8.** Uma árvore tem um vértice de grau 4, um de grau 3 e o resto de grau 1. Quantas folhas?

> [!resposta] Ver a resolução
>
> $2 + 2 + 1 = 5$

**9.** Uma ternária cheia tem 10 internos. Quantas folhas?

> [!resposta] Ver a resolução
>
> $n = 3 \cdot 10 + 1 = 31$; folhas $31 - 10 = 21$

**10.** Calcule em polonesa reversa: $5\;1\;2\;+\;4\;\times\;+\;3\;-$.

> [!resposta] Ver a resolução
>
> $1 + 2 = 3$; $3 \cdot 4 = 12$; $5 + 12 = 17$; $17 - 3 = 14$

## Difícil

**11.** Pré-ordem A, B, D, E, C; em ordem D, B, E, A, C. Desenhe a árvore e dê a pós-ordem.

> [!resposta] Ver a resolução
>
> A é a raiz; à esquerda, D, B, E; à direita, C.
>
> B é filho de A, com D e E.
>
> Pós: **D, E, B, C, A**

**12.** Qual a menor altura de uma binária com 1.000 vértices?

> [!resposta] Ver a resolução
>
> $2^{10} - 1 = 1.023 \ge 1.000$, e $2^9 - 1$ não chega: altura **9**

**13.** Quantas formas de árvore binária há com 4 vértices?

> [!resposta] Ver a resolução
>
> Catalan: **14**

**14.** Prove que toda árvore com 2 ou mais vértices é bipartida.

> [!resposta] Ver a resolução
>
> Escolha uma raiz e pinte pelo nível: par de verde, ímpar de âmbar.
>
> Toda aresta liga níveis vizinhos. $\blacksquare$

**15.** Uma árvore tem 20 vértices, e todos os que não são folhas têm grau 4. Quantas folhas?

> [!resposta] Ver a resolução
>
> Internos $i$: folhas $= 2 + 2i$, e $i + 2 + 2i = 20$.
>
> $i = 6$: **14** folhas.

## Muito difícil

**16.** Dois caminhos **mais longos** de uma árvore sempre passam por um mesmo vértice central. Por quê?

> [!resposta] Ver a resolução
>
> Suponha que não se encontrassem. Ligue os dois pelo caminho que existe na árvore.
>
> Metade maior de um, a ligação, metade maior do outro: mais longo que os dois. Contradição.
>
> E o encontro inclui o centro, que é o mesmo para ambos.

**17.** Prove: um grafo com $n$ vértices, sem ciclos e com $n - 1$ arestas é conexo.

> [!resposta] Ver a resolução
>
> São $c$ pedaços, cada um uma árvore: $n - c$ arestas ao todo.
>
> $n - c = n - 1$: $c = 1$. $\blacksquare$

**18.** Uma árvore binária de altura $h$ tem $f$ folhas. Prove que $h \ge \log_2 f$.

> [!resposta] Ver a resolução
>
> Indução na altura: altura 0 tem $1 = 2^0$ folha.
>
> Com altura $h$, cada filho da raiz tem altura até $h - 1$ e até $2^{h-1}$ folhas: no total, até $2^h$.
>
> $f \le 2^h$. $\blacksquare$

**19.** Prove que, se $T$ é uma árvore com $k$ arestas e $G$ tem grau mínimo ao menos $k$, então $G$ contém uma cópia de $T$.

> [!resposta] Ver a resolução
>
> Indução. Tire uma folha $x$ de $T$, vizinha de $y$. A hipótese dá uma cópia do resto em $G$, com $k$ vértices.
>
> O $y$ da cópia tem ao menos $k$ vizinhos em $G$, e só $k - 1$ podem estar ocupados.
>
> Sobra um: é o $x$. $\blacksquare$

**20.** A soma, sobre todas as folhas de uma árvore binária, de $\frac{1}{2^{\text{nível}}}$ é no máximo 1. Prove. Quando é igual?

> [!resposta] Ver a resolução
>
> Caia da raiz sorteando um lado a cada passo, com chance $\frac12$ (se não há filho ali, você cai fora).
>
> A chance de chegar a uma folha de nível $k$ é $\frac{1}{2^k}$.
>
> Chances de casos separados somam no máximo 1. É igual se você nunca cai fora: quando todo interno tem **dois** filhos. $\blacksquare$

## Errou algum? Volte aqui

- **1, 2, 6, 8, 15 e 16:** [Propriedades das árvores](/conceitos/propriedades-das-arvores)
- **14, 17 e 19:** [O que é uma árvore](/conceitos/o-que-e-uma-arvore)
- **3, 4, 7, 12, 13, 18 e 20:** [Árvores binárias](/conceitos/arvores-binarias)
- **5, 10 e 11:** [Percorrer uma árvore](/conceitos/percorrer-uma-arvore)
- **9:** [Árvore com raiz](/conceitos/arvore-com-raiz)
