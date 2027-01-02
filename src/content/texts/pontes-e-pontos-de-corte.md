> [!definicao]
>
> Uma **ponte** é uma aresta cuja retirada aumenta o número de componentes. Um **ponto de corte** (ou de articulação) é um vértice com a mesma propriedade.

> [!analogia] A única estrada
>
> A cidadezinha na serra tem uma estrada só. Caiu uma barreira: ninguém entra, ninguém sai. Essa estrada é uma **ponte**. Já no centro da capital, fechou uma rua, você vira na próxima. Ruas do centro estão em **ciclos**: há sempre outro jeito.

```figura
titulo: Onde a rede é frágil
plano: -0.75 7.15 -0.15 4.15
altura: igual
eixos: nenhum
passo: Dois triângulos e uma ligação entre eles.
segmento neutro: 0 3 0 1
segmento neutro: 0.33 0.83 1.67 1.77
segmento neutro: 0.33 3.17 1.67 2.23
segmento neutro: 2.4 2 4 2
segmento neutro: 4.73 2.23 6.07 3.17
segmento neutro: 6.4 3 6.4 1
segmento neutro: 4.73 1.77 6.07 0.83
disco neutro: 0 3.4 0.4 | a
disco neutro: 0 0.6 0.4 | b
disco neutro: 2 2 0.4 | c
disco neutro: 4.4 2 0.4 | d
disco neutro: 6.4 3.4 0.4 | e
disco neutro: 6.4 0.6 0.4 | f
passo: A ponte: sem ela, dois pedaços.
segmento neutro: 0 3 0 1
segmento neutro: 0.33 0.83 1.67 1.77
segmento neutro: 0.33 3.17 1.67 2.23
segmento erro: 2.4 2 4 2
segmento neutro: 4.73 2.23 6.07 3.17
segmento neutro: 6.4 3 6.4 1
segmento neutro: 4.73 1.77 6.07 0.83
disco neutro: 0 3.4 0.4 | a
disco neutro: 0 0.6 0.4 | b
disco neutro: 2 2 0.4 | c
disco neutro: 4.4 2 0.4 | d
disco neutro: 6.4 3.4 0.4 | e
disco neutro: 6.4 0.6 0.4 | f
passo: Os dois pontos de corte.
segmento neutro: 0 3 0 1
segmento neutro: 0.33 0.83 1.67 1.77
segmento neutro: 0.33 3.17 1.67 2.23
segmento neutro: 2.4 2 4 2
segmento neutro: 4.73 2.23 6.07 3.17
segmento neutro: 6.4 3 6.4 1
segmento neutro: 4.73 1.77 6.07 0.83
disco neutro: 0 3.4 0.4 | a
disco neutro: 0 0.6 0.4 | b
disco ambar: 2 2 0.4 | c
disco ambar: 4.4 2 0.4 | d
disco neutro: 6.4 3.4 0.4 | e
disco neutro: 6.4 0.6 0.4 | f
```

```conta
Teste as arestas da figura
\text{tire } cd: \; \{a, b, c\} \text{ e } \{d, e, f\} | 1 pedaço vira 2: é **ponte**
\text{tire } ab: \; a, c, b | ainda se vai de $a$ a $b$ por $c$: não é ponte
\text{tire } de: \; d, f, e | desvio por $f$: não é ponte
7 - 1 = 6 | as outras seis estão em triângulos, e todo triângulo tem desvio
```

## Como reconhecer uma ponte

**Uma aresta é ponte exatamente quando não está em nenhum ciclo.**

Se $uv$ está em um ciclo, o resto do ciclo é um **desvio** de $u$ a $v$: tirar $uv$ não separa ninguém. Se não está, não há desvio, e tirar separa $u$ de $v$. $\blacksquare$

Consequência: em uma [árvore](/conceitos/o-que-e-uma-arvore), **toda** aresta é ponte.

## Pontos de corte

Um vértice é de corte quando é passagem obrigatória entre dois outros. No desenho, para ir do triângulo da esquerda ao da direita, é preciso passar por $c$ e por $d$.

- A ponta de uma ponte é ponto de corte, a menos que seja uma folha.
- Pode haver ponto de corte **sem** ponte: dois triângulos grudados em um vértice, como uma gravata-borboleta.

```conta
Agora tire vértices
\text{tire } c: \; \{a, b\} \text{ e } \{d, e, f\} | dois pedaços: **ponto de corte**
\text{tire } d: \; \{a, b, c\} \text{ e } \{e, f\} | dois pedaços: **ponto de corte**
\text{tire } a: \; \{b, c, d, e, f\} | um pedaço só: não é
```

> [!atencao] Uma coisa não leva à outra
>
> A gravata-borboleta tem ponto de corte e **nenhuma** ponte. Duas pessoas ligadas por uma aresta têm uma ponte e **nenhum** ponto de corte: tire uma, e a outra continua um pedaço só.

## Quão forte é a rede?

A **conectividade** é o menor número de vértices que é preciso tirar para partir o grafo.

| Grafo | Vértices a tirar |
| --- | --- |
| árvore (3 ou mais vértices) | 1 |
| ciclo | 2 |
| cubo | 3 |

Nunca passa do **menor grau**: tire todos os vizinhos do vértice com menos vizinhos, e ele fica cercado. No cubo, cada ponta tem 3 vizinhas: tirando as 3, a ponta fica sozinha de um lado e as outras $8 - 3 - 1 = 4$ do outro.

> [!nao] Teorema de Menger
>
> O menor número de vértices que separa $u$ de $v$ (não vizinhos) é igual ao maior número de caminhos de $u$ a $v$ sem vértices em comum no meio. Quer resistir a duas falhas? Tenha **três** rotas independentes.

> [!sim] No mundo real
>
> Um único servidor de senhas, um único fornecedor, a única pessoa que sabe o processo: são pontos de corte. Desenhe o grafo da sua equipe e procure.

## Treine

**1.** Um ciclo tem pontes?

> [!resposta] Ver a resposta
>
> Tirar uma aresta de um ciclo com $n$ vértices deixa um caminho com $n$ vértices, ainda em um pedaço só.
>
> **Não** tem.

**2.** Quantas pontes tem um caminho com 7 vértices?

> [!resposta] Ver a resposta
>
> São $7 - 1 = 6$ arestas, e nenhuma está em ciclo.
>
> Cortar qualquer uma separa a fila em duas: **6**, todas.

**3.** O centro de uma estrela é ponto de corte?

> [!resposta] Ver a resposta
>
> Tire o centro: com $k$ pontas, sobram $k$ pontos soltos.
>
> De 1 pedaço para $k$: com $k \ge 2$, **sim**.
