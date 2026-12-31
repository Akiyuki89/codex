> [!analogia] O livro de colorir
>
> Regra um: vizinhos não podem ter a mesma cor. Regra dois: gaste **poucos** lápis. A criança resolve no olho. O matemático, ao lado, quer saber por que ela nunca pediu o quinto lápis. Demorou 124 anos para responder.

## Fácil

**1.** Quantas cores pede $K_4$?

> [!resposta] Ver a resolução
>
> **4**

**2.** E $C_7$?

> [!resposta] Ver a resolução
>
> Ímpar: **3**

**3.** E uma árvore com 50 vértices?

> [!resposta] Ver a resolução
>
> **2**

**4.** Um grafo planar conexo tem 6 vértices e 9 arestas. Quantas faces?

> [!resposta] Ver a resolução
>
> $2 - 6 + 9 = 5$

**5.** $C_8$ é bipartido?

> [!resposta] Ver a resolução
>
> **Sim**: é um ciclo par.

## Médio

**6.** Um grafo simples com 7 vértices e 16 arestas pode ser planar?

> [!resposta] Ver a resolução
>
> Limite $3 \cdot 7 - 6 = 15$: **não**.

**7.** O maior grau de um grafo é 4. Quantas cores bastam com certeza?

> [!resposta] Ver a resolução
>
> **5**

**8.** Um poliedro convexo tem 12 faces e 20 pontas. Quantas arestas?

> [!resposta] Ver a resolução
>
> $20 + 12 - 2 = 30$: o dodecaedro.

**9.** Qual o número cromático de $K_{5,7}$?

> [!resposta] Ver a resolução
>
> **2**

**10.** Uma roda: um centro ligado a um ciclo de 6. Quantas cores?

> [!resposta] Ver a resolução
>
> O ciclo par usa 2, e o centro outra: **3**

## Difícil

**11.** De quantos jeitos se colore um caminho de 4 vértices com 3 cores?

> [!resposta] Ver a resolução
>
> $3 \cdot 2 \cdot 2 \cdot 2 = 24$

**12.** E um ciclo de 4, com 3 cores?

> [!resposta] Ver a resolução
>
> Pinte $a$ e $c$ (opostos). Iguais: 3 jeitos, e $b$ e $d$ têm 2 cada: 12.
>
> Diferentes: 6 jeitos, e $b$ e $d$ têm 1 cada: 6.
>
> **18**

**13.** Um grafo planar conexo tem todas as faces com 4 lados e 10 vértices. Quantas arestas?

> [!resposta] Ver a resolução
>
> $4F = 2A$, então $F = \frac A2$.
>
> $10 - A + \frac A2 = 2$: $A = 16$

**14.** Tirando **uma** aresta de $K_5$, ele fica planar?

> [!resposta] Ver a resolução
>
> **Sim**: 9 arestas, no limite de $3 \cdot 5 - 6$.
>
> Desenhe um triângulo, um ponto dentro e um fora, cada um ligado aos três vértices do triângulo. Só falta a aresta entre o de dentro e o de fora.

**15.** Prove que um poliedro convexo não pode ter só faces **hexagonais**.

> [!resposta] Ver a resolução
>
> Se fosse, $6F = 2A$, e cada ponta tem ao menos 3 arestas: $3V \le 2A$.
>
> $V - A + F \le \frac{2A}{3} - A + \frac A3 = 0$, e teria de ser 2. $\blacksquare$

## Muito difícil

**16.** Uma bola tem só pentágonos e hexágonos, com 3 costuras em cada ponta. Quantos pentágonos?

> [!resposta] Ver a resolução
>
> $5p + 6h = 2A = 3V$ e $V - A + (p + h) = 2$.
>
> Multiplique por 6: $6V - 6A + 6p + 6h = 12$, com $6V = 4A$: $6p + 6h - 2A = 12$.
>
> $6p + 6h - 5p - 6h = p = 12$.
>
> **Sempre 12**, na bola de futebol e em qualquer outra assim.

**17.** Prove que, se todo grau é no máximo $k$, o grafo sai com $k + 1$ cores. Quando $k$ não basta?

> [!resposta] Ver a resolução
>
> Pinte um por um: cada vértice tem no máximo $k$ vizinhos já pintados, e sobra uma cor.
>
> $K_{k+1}$ precisa de $k + 1$; e, para $k = 2$, os ciclos ímpares precisam de 3. (Brooks: em grafos conexos, só esses.) $\blacksquare$

**18.** Retas são desenhadas no papel, quantas quiser. Prove que o mapa formado sai com **2 cores**.

> [!resposta] Ver a resolução
>
> Indução. Sem retas, uma cor.
>
> Ao pôr uma reta nova, **inverta** as cores de um dos lados dela.
>
> Regiões vizinhas do mesmo lado continuam diferentes; as separadas pela reta nova, que eram a mesma, agora diferem. $\blacksquare$

**19.** Prove que, em um grafo com $m$ arestas, dá para separar os vértices em dois lados com ao menos $\frac m2$ arestas **atravessando**.

> [!resposta] Ver a resolução
>
> Escolha a divisão com **mais** arestas atravessando.
>
> Se algum vértice tivesse mais vizinhos do próprio lado que do outro, mudá-lo de lado aumentaria. Contradição.
>
> Então, em cada vértice, ao menos metade do grau atravessa. Some: ao menos $\frac m2$. $\blacksquare$

**20.** Prove que um grafo sem triângulos com $n$ vértices tem no máximo $\frac{n^2}{4}$ arestas.

> [!resposta] Ver a resolução
>
> Se $uv$ é aresta, $u$ e $v$ não têm vizinho em comum: $\deg u + \deg v \le n$.
>
> Some por todas as arestas: $\sum_v \deg(v)^2 \le mn$.
>
> Por Cauchy e Schwarz, $\sum \deg^2 \ge \frac{(2m)^2}{n}$.
>
> $\frac{4m^2}{n} \le mn$: $m \le \frac{n^2}{4}$. $\blacksquare$

## Errou algum? Volte aqui

- **1, 2, 9, 10, 11 e 12:** [Número cromático](/conceitos/numero-cromatico)
- **3, 5, 19 e 20:** [Grafos bipartidos](/conceitos/grafos-bipartidos)
- **4, 8, 13, 15 e 16:** [Fórmula de Euler: V − A + F = 2](/conceitos/formula-de-euler-para-grafos)
- **6 e 14:** [Grafos planares](/conceitos/grafos-planares)
- **7 e 17:** [Coloração de grafos](/conceitos/coloracao-de-grafos)
- **18:** [Teorema das quatro cores](/conceitos/teorema-das-quatro-cores)
