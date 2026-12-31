> [!analogia] O carteiro, o turista e o apressado
>
> O carteiro quer passar por toda **rua**. O turista, por toda **praça**. O apressado só quer chegar **logo**. Três pessoas, um mapa, três perguntas. Antes de resolver, descubra quem está falando.

```figura
titulo: O mapa dos exercícios 5, 8, 9 e 13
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
texto neutro: 0.98 3.26 | 4
texto neutro: 1.42 1.26 | 2
texto neutro: 2.74 2 | 1
texto neutro: 3.8 4.34 | 5
texto neutro: 3.8 0.34 | 8
texto neutro: 5.54 2 | 2
texto neutro: 6.62 3.26 | 6
texto neutro: 6.18 1.26 | 3
disco verde: 0 2 0.42 | A
disco neutro: 2.4 4 0.42 | B
disco neutro: 2.4 0 0.42 | C
disco neutro: 5.2 4 0.42 | D
disco neutro: 5.2 0 0.42 | E
disco ambar: 7.6 2 0.42 | F
```

## Fácil

**1.** Os graus de um grafo conexo são 2, 2, 4, 4. Tem circuito de Euler?

> [!resposta] Ver a resolução
>
> **Sim**: todos pares.

**2.** E com graus 3, 3, 2, 2?

> [!resposta] Ver a resolução
>
> Tem trilha aberta, de um ímpar ao outro, e **não** tem circuito.

**3.** Um caminho que passa por 6 vértices tem quantas arestas?

> [!resposta] Ver a resolução
>
> **5**

**4.** Um grafo com 12 vértices e 9 arestas pode ser conexo?

> [!resposta] Ver a resolução
>
> **Não**: precisa de ao menos 11.

**5.** No mapa, quanto custa o caminho A, B, D, F?

> [!resposta] Ver a resolução
>
> $4 + 5 + 6 = 15$

## Médio

**6.** Um triângulo com uma aresta pendurada em um vértice: quais arestas são pontes?

> [!resposta] Ver a resolução
>
> Só a **pendurada**.

**7.** $K_{3,3}$ tem circuito de Euler? E ciclo de Hamilton?

> [!resposta] Ver a resolução
>
> Euler **não**: seis vértices de grau 3. Hamilton **sim**: alterne os lados.

**8.** No mapa, ache a distância de A até B.

> [!resposta] Ver a resolução
>
> Direto, 4; por C, $2 + 1 = 3$. **3**

**9.** No mapa, ache a distância de A até F e a rota.

> [!resposta] Ver a resolução
>
> C 2, B 3, D 8, E: $\min(2 + 8, 8 + 2) = 10$.
>
> F: $\min(8 + 6, 10 + 3) = 13$.
>
> **13**, por A, C, E, F (ou por B e D até E: também 10).

**10.** Um grafo tem 3 componentes, com 4, 5 e 6 vértices. Qual o mínimo e o máximo de arestas?

> [!resposta] Ver a resolução
>
> Mínimo: $3 + 4 + 5 = 12$.
>
> Máximo: $6 + 10 + 15 = 31$.

## Difícil

**11.** Quantas vezes, no mínimo, se levanta o lápis para desenhar um grafo conexo com 6 vértices ímpares?

> [!resposta] Ver a resolução
>
> São 3 traços: levanta-se **2** vezes.

**12.** Prove que um grafo com uma ponte não tem ciclo de Hamilton.

> [!resposta] Ver a resolução
>
> O ciclo passa pelos dois lados da ponte e volta.
>
> Teria de cruzar entre os lados ao menos **duas** vezes, e só há uma aresta. $\blacksquare$

**13.** No mapa, a estrada C–E baixa de 8 para 3. Qual a nova distância até F?

> [!resposta] Ver a resolução
>
> E: $2 + 3 = 5$. F: $5 + 3 = 8$.
>
> E D também melhora: $5 + 2 = 7$.

**14.** Um grafo com 20 vértices, todos de grau 10 ou mais, tem ciclo de Hamilton?

> [!resposta] Ver a resolução
>
> $10 \ge \frac{20}{2}$: **sim**, por Dirac.

**15.** Um tabuleiro 3 por 3: o rei anda para os lados e para cima ou baixo (sem diagonal). Há como visitar as 9 casas e **voltar**?

> [!resposta] Ver a resolução
>
> Pinte de xadrez: 5 claras e 4 escuras. Cada passo troca a cor.
>
> Um ciclo precisa de quantidades iguais: **não há**.
>
> Sem voltar, há: comece em um canto.

## Muito difícil

**16.** Prove que, em um grafo conexo, dois caminhos de **maior comprimento** sempre têm um vértice em comum.

> [!resposta] Ver a resolução
>
> Suponha que não: $P$ e $Q$, ambos de comprimento $L$, sem nada em comum.
>
> Há um caminho ligando $P$ a $Q$, com ao menos 1 aresta.
>
> Pegue a metade maior de $P$ (ao menos $\frac L2$), a ligação e a metade maior de $Q$: passa de $L$. Contradição. $\blacksquare$

**17.** Prove que, se um grafo não é conexo, o **complemento** é.

> [!resposta] Ver a resolução
>
> Pegue $u$ e $v$. Se estão em pedaços diferentes, não são vizinhos em $G$: são vizinhos no complemento.
>
> Se estão no mesmo pedaço, escolha $w$ de **outro**: $u$–$w$ e $w$–$v$ estão no complemento. $\blacksquare$

**18.** Prove que o grafo de Petersen não tem trilha de Euler. Quantas arestas é preciso **repetir** para um carteiro percorrer tudo e voltar?

> [!resposta] Ver a resolução
>
> Os 10 vértices têm grau 3: dez ímpares.
>
> Emparelhe os ímpares: 5 pares, cada um repetindo ao menos uma aresta.
>
> Os 5 raios já formam esse emparelhamento: **5** repetições, 20 passos no total.

**19.** Uma sequência circular de zeros e uns contém **todas** as palavras de 3 bits, uma vez cada. Ache uma e diga o que ela tem com Euler.

> [!resposta] Ver a resolução
>
> $00010111$, lida em roda: 000, 001, 010, 101, 011, 111, 110, 100.
>
> Vértices: palavras de 2 bits; setas: palavras de 3. Todo vértice tem 2 entradas e 2 saídas: há circuito de Euler, e ele **é** a sequência (de De Bruijn).

**20.** Prove que todo torneio (todos contra todos, sem empate) em que cada um é alcançado por todos os outros tem um ciclo com todos. Comece mostrando que há um ciclo de 3.

> [!resposta] Ver a resolução
>
> Seja $v$; $A$ são os que $v$ venceu, e $B$ os que o venceram. Como todos se alcançam, há uma seta de alguém de $A$ para alguém de $B$: $v \to a \to b \to v$.
>
> Tome agora um ciclo com $k < n$ jogadores. Se alguém de fora vence um do ciclo e perde de outro, em algum ponto há vizinhos $x \to y$ do ciclo com $x \to w \to y$: encaixe $w$.
>
> Se não, os de fora se dividem nos que vencem todo o ciclo ($V$) e nos que perdem de todo ele ($D$). Há uma seta de $D$ para $V$: troque um vértice do ciclo por esses dois.
>
> Em todo caso, o ciclo **cresce** até ter todos. $\blacksquare$ (Teorema de Camion)

## Errou algum? Volte aqui

- **1, 2, 11, 18 e 19:** [Caminho e circuito de Euler](/conceitos/caminho-de-euler)
- **3 e 16:** [Passeio, trilha, caminho e ciclo](/conceitos/passeio-trilha-caminho-e-ciclo)
- **4, 10 e 17:** [Grafos conexos](/conceitos/grafos-conexos)
- **5:** [Grafos com pesos](/conceitos/grafos-com-pesos)
- **6:** [Pontes e pontos de corte](/conceitos/pontes-e-pontos-de-corte)
- **7, 12, 14, 15 e 20:** [Ciclo de Hamilton](/conceitos/ciclo-de-hamilton)
- **8 e 13:** [Menor caminho](/conceitos/menor-caminho)
- **9:** [Algoritmo de Dijkstra](/conceitos/algoritmo-de-dijkstra)
