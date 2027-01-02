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

## Um exercício feito do começo ao fim

Um mapa que não está na lista: **K–M custa 3, K–L custa 1, L–M custa 1, M–N custa 4 e L–N custa 6. Ache a distância de K a N.**

```conta
Fixar sempre o mais perto
K = 0 | o começo; os outros ainda não têm caminho
L = 1,\quad M = 3 | vizinhos de K; o mais perto é L: **fixe L em 1**
M = \min(3,\ 1 + 1) = 2 | passando por L, M ficou mais perto
N = 1 + 6 = 7 | por L também se chega a N; o mais perto agora é M: **fixe M em 2**
N = \min(7,\ 2 + 4) = 6 | por M é melhor
K \to L \to M \to N | a rota, lida de trás para a frente: N veio de M, que veio de L
1 + 1 + 4 = 6 | prova real: a soma da rota é a distância
```

## Fácil

**1.** Os graus de um grafo conexo são 2, 2, 4, 4. Tem circuito de Euler?

> [!resposta] Ver a resolução
>
> Circuito de Euler pede que o grafo seja conexo e que todos os graus sejam **pares**: cada vez que se entra em um vértice, tem de haver por onde sair.
>
> 2, 2, 4, 4: todos pares. **Sim**.

**2.** E com graus 3, 3, 2, 2?

> [!resposta] Ver a resolução
>
> Há dois ímpares. Um vértice ímpar só pode ser começo ou fim: há uma entrada sem saída, ou o contrário.
>
> Dois ímpares: um é o começo e o outro é o fim. Tem **trilha aberta**, e **não** tem circuito.

**3.** Um caminho que passa por 6 vértices tem quantas arestas?

> [!resposta] Ver a resolução
>
> De um vértice ao seguinte há uma aresta. Entre 6 em fila há $6 - 1 = 5$ intervalos: **5**.
>
> Como dedos da mão: 5 dedos, 4 vãos.

**4.** Um grafo com 12 vértices e 9 arestas pode ser conexo?

> [!resposta] Ver a resolução
>
> Comece com 12 pontos soltos: 12 pedaços. Cada aresta junta no máximo dois pedaços em um, e tira 1 da contagem.
>
> Para chegar a 1 pedaço, são precisas pelo menos $12 - 1 = 11$.
>
> Com 9, sobram no mínimo 3 pedaços: **não**.

**5.** No mapa, quanto custa o caminho A, B, D, F?

> [!resposta] Ver a resolução
>
> Some os custos das estradas da rota:
>
> $$
> 4 + 5 + 6 = 15
> $$
>
> Não é o melhor caminho até F, como se vê no exercício 9.

## Médio

**6.** Um triângulo com uma aresta pendurada em um vértice: quais arestas são pontes?

> [!resposta] Ver a resolução
>
> Ponte é a aresta que, tirada, parte o grafo.
>
> **No triângulo**, tirando uma aresta, as outras duas ainda ligam tudo: não são pontes.
>
> **A pendurada** é a única ligação do vértice da ponta. Sem ela, ele fica isolado. Só ela é ponte.

**7.** $K_{3,3}$ tem circuito de Euler? E ciclo de Hamilton?

> [!resposta] Ver a resolução
>
> **Euler:** cada vértice se liga aos 3 do outro lado: grau 3, ímpar, nos seis. **Não**.
>
> **Hamilton:** passe uma vez por vértice e volte. Alterne os lados:
>
> $$
> a_1 \to b_1 \to a_2 \to b_2 \to a_3 \to b_3 \to a_1
> $$
>
> Todas essas arestas existem. **Sim**.

**8.** No mapa, ache a distância de A até B.

> [!resposta] Ver a resolução
>
> Compare os caminhos. Direto: 4. Por C: $2 + 1 = 3$.
>
> A distância é a do menor: **3**. O caminho com mais estradas saiu mais barato.

**9.** No mapa, ache a distância de A até F e a rota.

> [!resposta] Ver a resolução
>
> Fixe sempre o mais perto que ainda não foi fixado.
>
> **A** em 0. Vizinhos: C em 2, B em 4. Fixe **C em 2**.
>
> Por C: B em $\min(4, 2 + 1) = 3$; E em $2 + 8 = 10$. Fixe **B em 3**.
>
> Por B: D em $3 + 5 = 8$. Fixe **D em 8**.
>
> Por D: E em $\min(10, 8 + 2) = 10$, empate; F em $8 + 6 = 14$. Fixe **E em 10**.
>
> Por E: F em $\min(14, 10 + 3) = 13$.
>
> $$
> d(A, F) = 13
> $$
>
> Rota: **A, C, E, F**, com $2 + 8 + 3 = 13$. Ou por A, C, B, D, E, F: $2 + 1 + 5 + 2 + 3 = 13$.

**10.** Um grafo tem 3 componentes, com 4, 5 e 6 vértices. Qual o mínimo e o máximo de arestas?

> [!resposta] Ver a resolução
>
> Cada pedaço é tratado sozinho.
>
> **Mínimo:** para ligar $k$ vértices, $k - 1$ arestas. $3 + 4 + 5 = 12$.
>
> **Máximo:** cada pedaço completo, $\frac{k(k - 1)}{2}$:
>
> $$
> 6 + 10 + 15 = 31
> $$

## Difícil

**11.** Quantas vezes, no mínimo, se levanta o lápis para desenhar um grafo conexo com 6 vértices ímpares?

> [!resposta] Ver a resolução
>
> Um traço sem levantar o lápis é uma trilha: resolve no máximo 2 vértices ímpares, o começo e o fim.
>
> Com 6 ímpares, são $\frac{6}{2} = 3$ traços.
>
> Entre três traços, levanta-se o lápis **2** vezes.

**12.** Prove que um grafo com uma ponte não tem ciclo de Hamilton.

> [!resposta] Ver a resolução
>
> A ponte liga dois lados, $X$ e $Y$, e é a **única** aresta entre eles.
>
> Um ciclo de Hamilton passa por todos, e tem de visitar os dois lados. Ele começa em $X$, vai a $Y$ e **volta** a $X$.
>
> São pelo menos duas travessias, por arestas diferentes, porque um ciclo não repete vértices.
>
> $$
> \text{precisa de } 2, \quad \text{há } 1
> $$
>
> Impossível. $\blacksquare$

**13.** No mapa, a estrada C–E baixa de 8 para 3. Qual a nova distância até F?

> [!resposta] Ver a resolução
>
> Refaça só o que muda. C continua em 2.
>
> **E:** por C, $2 + 3 = 5$. Antes era 10.
>
> **F:** por E, $5 + 3 = 8$. Antes era 13.
>
> **D também melhora:** por E, $5 + 2 = 7$, no lugar de 8.
>
> Nova distância até F: **8**. Uma estrada boa mexe em mais de um destino.

**14.** Um grafo com 20 vértices, todos de grau 10 ou mais, tem ciclo de Hamilton?

> [!resposta] Ver a resolução
>
> O teorema de Dirac: se todo vértice tem grau pelo menos $\frac{n}{2}$, com $n \ge 3$, há ciclo de Hamilton.
>
> $$
> \frac{20}{2} = 10 \le 10
> $$
>
> **Sim**. O teorema garante que existe, sem mostrar qual é. Com grau menor, pode haver ou não.

**15.** Um tabuleiro 3 por 3: o rei anda para os lados e para cima ou baixo (sem diagonal). Há como visitar as 9 casas e **voltar**?

> [!resposta] Ver a resolução
>
> Pinte as casas como no xadrez: os cantos e o centro são **5** claras, e as outras, **4** escuras.
>
> Sem diagonal, cada passo troca a cor.
>
> **Voltando ao começo**, o passeio alterna clara, escura, clara, escura… e fecha. Tem de haver o mesmo número de cada cor. 5 e 4: **não há**.
>
> **Sem voltar**, pode sobrar uma clara: comece e termine em clara. Em zigue-zague, a partir de um canto:
>
> $$
> 1, 2, 3, 6, 5, 4, 7, 8, 9
> $$

## Muito difícil

**16.** Prove que, em um grafo conexo, dois caminhos de **maior comprimento** sempre têm um vértice em comum.

> [!resposta] Ver a resolução
>
> **Suponha** dois caminhos $P$ e $Q$, os dois com o maior comprimento, $L$, e **sem** vértice em comum.
>
> O grafo é conexo: há uma ligação entre eles. Pegue a mais curta, que sai de $p$ em $P$, chega a $q$ em $Q$ e não toca neles no meio. Ela tem pelo menos 1 aresta.
>
> **O ponto $p$** parte $P$ em dois pedaços. O maior tem pelo menos $\frac{L}{2}$. O mesmo com $q$ em $Q$.
>
> **Junte:** pedaço maior de $P$, ligação, pedaço maior de $Q$:
>
> $$
> \frac{L}{2} + 1 + \frac{L}{2} = L + 1
> $$
>
> É um caminho maior que o maior. Absurdo. $\blacksquare$

**17.** Prove que, se um grafo não é conexo, o **complemento** é.

> [!resposta] Ver a resolução
>
> Pegue dois vértices quaisquer, $u$ e $v$, e ache um caminho entre eles no complemento.
>
> **Em pedaços diferentes de $G$:** não são vizinhos em $G$. Então são vizinhos no complemento. Ligados.
>
> **No mesmo pedaço:** como $G$ não é conexo, há um $w$ em **outro** pedaço. Ele não é vizinho nem de $u$ nem de $v$ em $G$. No complemento, é dos dois:
>
> $$
> u - w - v
> $$
>
> Ligados, com dois passos.
>
> Quaisquer dois estão ligados: o complemento é conexo. $\blacksquare$

**18.** Prove que o grafo de Petersen não tem trilha de Euler. Quantas arestas é preciso **repetir** para um carteiro percorrer tudo e voltar?

> [!resposta] Ver a resolução
>
> **Sem trilha de Euler.** Trilha pede no máximo 2 vértices de grau ímpar. No Petersen os 10 têm grau 3: dez ímpares. Não há.
>
> **O carteiro** precisa que todos os graus virem pares. Repetir uma aresta soma 1 no grau das duas pontas. Cada ímpar precisa de pelo menos uma repetição tocando nele:
>
> $$
> \frac{10}{2} = 5
> $$
>
> Pelo menos 5 repetições.
>
> **E 5 bastam?** O desenho tem um pentágono por fora, uma estrela por dentro e 5 raios que ligam um ao outro. Os raios tocam cada vértice exatamente uma vez. Repita os 5.
>
> São $15 + 5 = 20$ passos, e agora há circuito.

**19.** Uma sequência circular de zeros e uns contém **todas** as palavras de 3 bits, uma vez cada. Ache uma e diga o que ela tem com Euler.

> [!resposta] Ver a resolução
>
> **Uma sequência:** $00010111$, em roda. Leia de 3 em 3, andando 1:
>
> 000, 001, 010, 101, 011, 111, 110, 100. As oito palavras, uma vez cada.
>
> **O grafo.** Ponha como vértices as palavras de **2** bits: 00, 01, 10, 11. Cada palavra de 3 é uma **seta**: dos dois primeiros bits para os dois últimos. 011 vai de 01 para 11.
>
> **Cada vértice** tem 2 saídas (acrescentar 0 ou 1 no fim) e 2 entradas (0 ou 1 no começo). Entradas iguais a saídas: há circuito de Euler.
>
> Um circuito passa por toda seta uma vez, isto é, por toda palavra de 3 bits uma vez. Lendo os bits no caminho, sai a sequência.
>
> É uma sequência de De Bruijn. O problema pedia todas as palavras, e isso virou “todas as ruas”.

**20.** Prove que todo torneio (todos contra todos, sem empate) em que cada um é alcançado por todos os outros tem um ciclo com todos. Comece mostrando que há um ciclo de 3.

> [!resposta] Ver a resolução
>
> Escreva $x \to y$ para “$x$ venceu $y$”.
>
> **Um ciclo de 3.** Tome $v$. $A$ são os que ele venceu, $B$ os que o venceram. Nenhum é vazio, porque de $v$ se sai e a $v$ se chega. Para ir de $A$ até $v$ é preciso passar por $B$: há $a \to b$. Logo $v \to a \to b \to v$.
>
> **Faça o ciclo crescer.** Tome um com $k < n$ jogadores, e alguém de fora, $w$.
>
> **Caso 1:** $w$ perde de alguém do ciclo e vence outro. Andando pela roda, em algum ponto há vizinhos $x \to y$ com $x \to w$ e $w \to y$. Encaixe: $x \to w \to y$. Cresceu 1.
>
> **Caso 2:** ninguém de fora é assim. Então cada um de fora vence o ciclo todo ($V$) ou perde de todo ele ($D$). Do ciclo só se sai para $D$, e a ele só se chega de $V$. Como todos se alcançam, há uma seta $d \to e$, com $d$ em $D$ e $e$ em $V$.
>
> Troque um vértice $z$ do ciclo por esses dois: o anterior a $z$ vence $d$, $d \to e$, e $e$ vence o seguinte. Cresceu 1.
>
> Repita até ter todos os $n$. $\blacksquare$ É o teorema de Camion.

## Errou algum? Volte aqui

- **1, 2, 11, 18 e 19:** [Caminho e circuito de Euler](/conceitos/caminho-de-euler)
- **3 e 16:** [Passeio, trilha, caminho e ciclo](/conceitos/passeio-trilha-caminho-e-ciclo)
- **4, 10 e 17:** [Grafos conexos](/conceitos/grafos-conexos)
- **5:** [Grafos com pesos](/conceitos/grafos-com-pesos)
- **6:** [Pontes e pontos de corte](/conceitos/pontes-e-pontos-de-corte)
- **7, 12, 14, 15 e 20:** [Ciclo de Hamilton](/conceitos/ciclo-de-hamilton)
- **8 e 13:** [Menor caminho](/conceitos/menor-caminho)
- **9:** [Algoritmo de Dijkstra](/conceitos/algoritmo-de-dijkstra)
