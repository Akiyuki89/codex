> [!definicao]
>
> **Algoritmo de Kruskal (1956):** percorra as arestas da **mais barata** à **mais cara**; aceite cada uma que **não feche ciclo** com as já aceitas; pare com $n - 1$. O resultado é uma árvore geradora mínima.

> [!analogia] Promoção na loja de cabos
>
> Você olha a prateleira do mais barato ao mais caro. “Este cabo liga duas casas que ainda não se falam?” Se sim, compra. Se elas já se falam por outro caminho, deixa na prateleira, por mais barato que seja. De barato em barato, o bairro inteiro acende.

```figura
titulo: Do mais barato ao mais caro
plano: -0.75 5.95 -0.75 4.75
altura: igual
eixos: nenhum
passo: 2: liga A e C. Aceita.
segmento neutro: 0.34 2.28 2.06 3.72
segmento verde: 0.34 1.72 2.06 0.28
segmento neutro: 2.4 3.56 2.4 0.44
segmento neutro: 2.84 4 4.76 4
segmento neutro: 2.84 0 4.76 0
segmento neutro: 5.2 3.56 5.2 0.44
segmento neutro: 2.65 0.36 4.95 3.64
texto neutro: 0.98 3.26 | 4
texto verde: 1.42 1.26 | 2
texto neutro: 2.74 2 | 3
texto neutro: 3.8 4.34 | 6
texto neutro: 3.8 0.34 | 7
texto neutro: 5.54 2 | 5
texto neutro: 3.52 2.19 | 8
disco verde: 0 2 0.44 | A
disco neutro: 2.4 4 0.44 | B
disco verde: 2.4 0 0.44 | C
disco neutro: 5.2 4 0.44 | D
disco neutro: 5.2 0 0.44 | E
passo: 3: liga B. Aceita.
segmento neutro: 0.34 2.28 2.06 3.72
segmento verde: 0.34 1.72 2.06 0.28
segmento verde: 2.4 3.56 2.4 0.44
segmento neutro: 2.84 4 4.76 4
segmento neutro: 2.84 0 4.76 0
segmento neutro: 5.2 3.56 5.2 0.44
segmento neutro: 2.65 0.36 4.95 3.64
texto neutro: 0.98 3.26 | 4
texto verde: 1.42 1.26 | 2
texto verde: 2.74 2 | 3
texto neutro: 3.8 4.34 | 6
texto neutro: 3.8 0.34 | 7
texto neutro: 5.54 2 | 5
texto neutro: 3.52 2.19 | 8
disco verde: 0 2 0.44 | A
disco verde: 2.4 4 0.44 | B
disco verde: 2.4 0 0.44 | C
disco neutro: 5.2 4 0.44 | D
disco neutro: 5.2 0 0.44 | E
passo: 4: A e B já se falam. Recusa.
segmento erro: 0.34 2.28 2.06 3.72
segmento verde: 0.34 1.72 2.06 0.28
segmento verde: 2.4 3.56 2.4 0.44
segmento neutro: 2.84 4 4.76 4
segmento neutro: 2.84 0 4.76 0
segmento neutro: 5.2 3.56 5.2 0.44
segmento neutro: 2.65 0.36 4.95 3.64
texto erro: 0.98 3.26 | 4
texto verde: 1.42 1.26 | 2
texto verde: 2.74 2 | 3
texto neutro: 3.8 4.34 | 6
texto neutro: 3.8 0.34 | 7
texto neutro: 5.54 2 | 5
texto neutro: 3.52 2.19 | 8
disco verde: 0 2 0.44 | A
disco verde: 2.4 4 0.44 | B
disco verde: 2.4 0 0.44 | C
disco neutro: 5.2 4 0.44 | D
disco neutro: 5.2 0 0.44 | E
passo: 5: liga D e E, um pedaço à parte. Aceita.
segmento neutro: 0.34 2.28 2.06 3.72
segmento verde: 0.34 1.72 2.06 0.28
segmento verde: 2.4 3.56 2.4 0.44
segmento neutro: 2.84 4 4.76 4
segmento neutro: 2.84 0 4.76 0
segmento ambar: 5.2 3.56 5.2 0.44
segmento neutro: 2.65 0.36 4.95 3.64
texto neutro: 0.98 3.26 | 4
texto verde: 1.42 1.26 | 2
texto verde: 2.74 2 | 3
texto neutro: 3.8 4.34 | 6
texto neutro: 3.8 0.34 | 7
texto ambar: 5.54 2 | 5
texto neutro: 3.52 2.19 | 8
disco verde: 0 2 0.44 | A
disco verde: 2.4 4 0.44 | B
disco verde: 2.4 0 0.44 | C
disco ambar: 5.2 4 0.44 | D
disco ambar: 5.2 0 0.44 | E
passo: 6: junta os dois pedaços. São 4: acabou.
segmento neutro: 0.34 2.28 2.06 3.72
segmento verde: 0.34 1.72 2.06 0.28
segmento verde: 2.4 3.56 2.4 0.44
segmento verde: 2.84 4 4.76 4
segmento neutro: 2.84 0 4.76 0
segmento verde: 5.2 3.56 5.2 0.44
segmento neutro: 2.65 0.36 4.95 3.64
texto neutro: 0.98 3.26 | 4
texto verde: 1.42 1.26 | 2
texto verde: 2.74 2 | 3
texto verde: 3.8 4.34 | 6
texto neutro: 3.8 0.34 | 7
texto verde: 5.54 2 | 5
texto neutro: 3.52 2.19 | 8
disco verde: 0 2 0.44 | A
disco verde: 2.4 4 0.44 | B
disco verde: 2.4 0 0.44 | C
disco verde: 5.2 4 0.44 | D
disco verde: 5.2 0 0.44 | E
```

```conta
Uma por uma, com os grupos
AC = 2: \; \{A, C\}, \{B\}, \{D\}, \{E\} | grupos diferentes: **aceita**
BC = 3: \; \{A, B, C\}, \{D\}, \{E\} | B era de outro grupo: **aceita**
AB = 4 | A e B já estão juntos: recusa
DE = 5: \; \{A, B, C\}, \{D, E\} | **aceita**, longe do primeiro grupo
BD = 6: \; \{A, B, C, D, E\} | junta os dois grupos: **aceita**
4 = 5 - 1 | quatro aceitas: pare, sem olhar o 7 e o 8
2 + 3 + 5 + 6 = 16 | o total
```

## Como saber se fecha ciclo

Dê a cada vértice uma **cor**: no começo, todas diferentes. Ao aceitar uma aresta, pinte os dois pedaços da mesma cor. Uma aresta fecha ciclo **exatamente** quando as pontas já têm a **mesma cor**.

São [classes de equivalência](/conceitos/classes-de-equivalencia) se juntando. Nos programas, isso se chama **união e busca**, e é tão rápido que o trabalho pesado do método é **ordenar** as arestas.

## Por que dá certo

Quando a aresta $uv$ é aceita, olhe o pedaço que contém $u$ como um lado, e o resto como outro. Ela é a **mais barata** que sai desse lado: qualquer mais barata já teria sido vista e, se saísse do pedaço, aceita. Pela [regra do corte](/conceitos/arvore-geradora-minima), ela é da árvore mínima. $\blacksquare$

> [!atencao] No meio, parece quebrado
>
> Depois do 5, há **dois** pedaços separados. É normal: Kruskal cria uma **floresta** que se junta aos poucos. Quem cresce sempre inteiro é o de Prim.

> [!atencao] Barato não quer dizer aceito
>
> A aresta de 4 é mais barata que a de 5 e a de 6, e ficou de fora. O que manda é não ligar quem já se fala.

## Empates

Dois pesos iguais? Escolha qualquer um primeiro. A árvore pode mudar, mas a **soma** é a mesma.

> [!sim] Parar antes
>
> Pare quando restarem $k$ pedaços em vez de 1, e você tem os $k$ grupos mais bem separados.

## Treine

**1.** Pesos: PQ 1, QR 2, PR 2, RS 4, QS 5. Qual a soma mínima?

> [!resposta] Ver a resposta
>
> PQ (1): aceita. QR (2): aceita. PR (2): P e R já se falam por Q, recusa. RS (4): aceita.
>
> São $4 - 1 = 3$ aceitas: $1 + 2 + 4 =$ **7**

**2.** Em um grafo com 50 vértices, quantas arestas são aceitas?

> [!resposta] Ver a resposta
>
> $n - 1 = 50 - 1 =$ **49**

**3.** O que acontece se o grafo for desconexo?

> [!resposta] Ver a resposta
>
> Entre dois pedaços não há aresta nenhuma para aceitar.
>
> Com $c$ pedaços, param em $n - c$: sai uma **floresta** mínima.
