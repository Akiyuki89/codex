> [!analogia] O condomínio econômico
>
> Seis casas querem internet. O técnico cobra por metro de cabo e o síndico conta moedas. “E se a minha casa ligar na sua, em vez de na torre?” Pronto: alguém acabou de inventar a árvore mínima no meio de uma reunião chata.

```figura
titulo: A rede dos exercícios 5, 6, 8 e 13
plano: -0.75 8.35 -0.75 4.75
altura: igual
eixos: nenhum
segmento neutro: 0.32 2.27 2.08 3.73
segmento neutro: 0.32 1.73 2.08 0.27
segmento neutro: 2.4 3.58 2.4 0.42
segmento neutro: 2.82 4 4.78 4
segmento neutro: 2.82 0 4.78 0
segmento neutro: 5.2 3.58 5.2 0.42
segmento neutro: 5.52 3.73 7.28 2.27
segmento neutro: 5.52 0.27 7.28 1.73
texto neutro: 0.98 3.26 | 3
texto neutro: 1.42 1.26 | 5
texto neutro: 2.74 2 | 4
texto neutro: 3.8 4.34 | 7
texto neutro: 3.8 0.34 | 6
texto neutro: 5.54 2 | 1
texto neutro: 6.62 3.26 | 8
texto neutro: 6.18 1.26 | 2
disco neutro: 0 2 0.42 | A
disco neutro: 2.4 4 0.42 | B
disco neutro: 2.4 0 0.42 | C
disco neutro: 5.2 4 0.42 | D
disco neutro: 5.2 0 0.42 | E
disco neutro: 7.6 2 0.42 | F
```

## Fácil

**1.** Quantas arestas tem uma árvore geradora de um grafo com 25 vértices?

> [!resposta] Ver a resolução
>
> **24**

**2.** Quantas árvores geradoras tem $C_{10}$?

> [!resposta] Ver a resolução
>
> **10**

**3.** Quantas árvores há com 5 vértices nomeados?

> [!resposta] Ver a resolução
>
> $5^3 = 125$

**4.** Em um ciclo com pesos 2, 9, 4, qual aresta fica fora da mínima?

> [!resposta] Ver a resolução
>
> A de peso **9**.

**5.** Na rede, qual a primeira aresta que Kruskal aceita?

> [!resposta] Ver a resolução
>
> D–E, de peso **1**.

## Médio

**6.** Na rede, ache a soma da árvore mínima.

> [!resposta] Ver a resolução
>
> 1 (D–E), 2 (E–F), 3 (A–B), 4 (B–C), 5 recusa, 6 (C–E).
>
> $1 + 2 + 3 + 4 + 6 = 16$

**7.** Quantas arestas sobram fora de uma árvore geradora de um grafo conexo com 10 vértices e 17 arestas?

> [!resposta] Ver a resolução
>
> $17 - 9 = 8$

**8.** Na rede, rode Prim a partir de A. Em que ordem entram os vértices?

> [!resposta] Ver a resolução
>
> B (3), C (4), E (6), D (1), F (2): **A, B, C, E, D, F**

**9.** Somar 10 a todos os pesos muda a árvore mínima?

> [!resposta] Ver a resolução
>
> **Não**: toda árvore geradora tem o mesmo número de arestas.

**10.** Ache o código de Prüfer do caminho 1–2–3–4.

> [!resposta] Ver a resolução
>
> Sai 1, anote 2. Sai 2, anote 3. Sobram dois.
>
> **2, 3**

## Difícil

**11.** Que árvore tem código 4, 4, 1 (com 5 vértices)?

> [!resposta] Ver a resolução
>
> Fora do código: 2, 3, 5.
>
> 2–4, 3–4; agora o 4 está livre: 4–1; e sobra 1–5.

**12.** Quantas árvores com 6 vértices nomeados têm o 1 como **folha**?

> [!resposta] Ver a resolução
>
> O 1 não aparece no código: $5^4 = 625$

**13.** Na rede, a prefeitura **obriga** o cabo B–D (peso 7). Qual a melhor soma agora?

> [!resposta] Ver a resolução
>
> Ponha B–D na árvore mínima: fecha o ciclo B, C, E, D.
>
> Tire a mais cara das outras do ciclo: C–E, de 6.
>
> $16 + 7 - 6 = 17$

**14.** Quantas árvores com 5 vértices nomeados são **caminhos**?

> [!resposta] Ver a resolução
>
> Ordene os 5 e divida por 2 (ida e volta): $\frac{5!}{2} = 60$

**15.** Quantas árvores com 6 vértices nomeados têm exatamente **2 folhas**? E 5 folhas?

> [!resposta] Ver a resolução
>
> Caminhos: $\frac{6!}{2} = 360$.
>
> Estrelas: **6**.

## Muito difícil

**16.** Prove que, com pesos todos diferentes, a árvore mínima é única.

> [!resposta] Ver a resolução
>
> Suponha duas, $T$ e $S$. Seja $e$ a aresta **mais barata** entre as que estão só em uma delas; digamos, em $T$.
>
> Ponha $e$ em $S$: nasce um ciclo, que tem alguma aresta $f$ fora de $T$. $f$ é mais cara que $e$.
>
> Troque $f$ por $e$: $S$ ficaria mais barata. Contradição. $\blacksquare$

**17.** Uma árvore mínima também minimiza a aresta **mais cara** usada? Prove.

> [!resposta] Ver a resolução
>
> Seja $e$ a mais cara da mínima. Tire-a: sobram dois lados.
>
> Pela regra do corte, $e$ é a mais barata entre eles.
>
> Toda árvore geradora cruza esses lados e usa uma aresta de peso ao menos o de $e$. $\blacksquare$ **Sim**.

**18.** Quantas árvores geradoras tem $K_{2,3}$?

> [!resposta] Ver a resolução
>
> Lados $\{x, y\}$ e $\{1, 2, 3\}$. A árvore tem 4 arestas e 5 vértices.
>
> Exatamente **um** dos três se liga a $x$ e a $y$ (3 opções); cada um dos outros escolhe um deles ($2 \cdot 2$).
>
> **12**, de acordo com $m^{n-1}n^{m-1} = 2^2 \cdot 3$.

**19.** Quantas árvores geradoras de $K_n$ usam uma aresta **escolhida**?

> [!resposta] Ver a resolução
>
> São $n^{n-2}$ árvores, com $n - 1$ arestas cada: $(n - 1)n^{n-2}$ usos no total.
>
> Por simetria, repartidos igualmente entre $\frac{n(n-1)}{2}$ arestas.
>
> $2n^{n-3}$. Com $n = 4$: 8 das 16.

**20.** Cidades no plano: prove que a árvore mínima nunca tem duas estradas que saem da mesma cidade com ângulo **menor que 60°**.

> [!resposta] Ver a resolução
>
> Suponha $AB$ e $AC$ na árvore, com ângulo menor que 60° em $A$.
>
> No triângulo, o lado oposto ao menor que 60° não é o maior: $BC$ é menor que o maior dos outros dois.
>
> Troque esse maior por $BC$: continua ligando tudo, e gasta menos. Contradição. $\blacksquare$
>
> Logo, nenhuma cidade tem mais que 6 estradas.

## Errou algum? Volte aqui

- **1, 2, 7 e 18:** [Árvore geradora](/conceitos/arvore-geradora)
- **3, 10, 11, 12, 14, 15 e 19:** [Fórmula de Cayley](/conceitos/formula-de-cayley)
- **4, 9, 13, 16, 17 e 20:** [Árvore geradora mínima](/conceitos/arvore-geradora-minima)
- **5 e 6:** [Algoritmo de Kruskal](/conceitos/algoritmo-de-kruskal)
- **8:** [Algoritmo de Prim](/conceitos/algoritmo-de-prim)
