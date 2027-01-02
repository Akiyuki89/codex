> [!definicao]
>
> **Algoritmo de Prim:** comece com **um** vértice. A cada passo, junte ao grupo a aresta **mais barata** que liga alguém de **dentro** a alguém de **fora**. Em $n - 1$ passos, sai uma árvore geradora mínima.

> [!analogia] A mancha de óleo
>
> Uma mancha começa em um ponto e cresce sempre pelo lado mais fácil. Ela nunca salta: está sempre inteira. A cada momento, olha **toda** a sua borda e avança pelo ponto mais barato.

```figura
titulo: O grupo cresce
plano: -0.75 5.95 -0.75 4.75
altura: igual
eixos: nenhum
passo: Começo em A. Na borda: 4 e 2.
segmento ambar: 0.34 2.28 2.06 3.72
segmento ambar: 0.34 1.72 2.06 0.28
segmento neutro: 2.4 3.56 2.4 0.44
segmento neutro: 2.84 4 4.76 4
segmento neutro: 2.84 0 4.76 0
segmento neutro: 5.2 3.56 5.2 0.44
segmento neutro: 2.65 0.36 4.95 3.64
texto ambar: 0.98 3.26 | 4
texto ambar: 1.42 1.26 | 2
texto neutro: 2.74 2 | 3
texto neutro: 3.8 4.34 | 6
texto neutro: 3.8 0.34 | 7
texto neutro: 5.54 2 | 5
texto neutro: 3.52 2.19 | 8
disco verde: 0 2 0.44 | A
disco neutro: 2.4 4 0.44 | B
disco neutro: 2.4 0 0.44 | C
disco neutro: 5.2 4 0.44 | D
disco neutro: 5.2 0 0.44 | E
passo: Entra C. Na borda: 4, 3, 7, 8.
segmento ambar: 0.34 2.28 2.06 3.72
segmento verde: 0.34 1.72 2.06 0.28
segmento ambar: 2.4 3.56 2.4 0.44
segmento neutro: 2.84 4 4.76 4
segmento ambar: 2.84 0 4.76 0
segmento neutro: 5.2 3.56 5.2 0.44
segmento ambar: 2.65 0.36 4.95 3.64
texto ambar: 0.98 3.26 | 4
texto verde: 1.42 1.26 | 2
texto ambar: 2.74 2 | 3
texto neutro: 3.8 4.34 | 6
texto ambar: 3.8 0.34 | 7
texto neutro: 5.54 2 | 5
texto ambar: 3.52 2.19 | 8
disco verde: 0 2 0.44 | A
disco neutro: 2.4 4 0.44 | B
disco verde: 2.4 0 0.44 | C
disco neutro: 5.2 4 0.44 | D
disco neutro: 5.2 0 0.44 | E
passo: Entra B, por 3. Na borda: 6, 7, 8.
segmento neutro: 0.34 2.28 2.06 3.72
segmento verde: 0.34 1.72 2.06 0.28
segmento verde: 2.4 3.56 2.4 0.44
segmento ambar: 2.84 4 4.76 4
segmento ambar: 2.84 0 4.76 0
segmento neutro: 5.2 3.56 5.2 0.44
segmento ambar: 2.65 0.36 4.95 3.64
texto neutro: 0.98 3.26 | 4
texto verde: 1.42 1.26 | 2
texto verde: 2.74 2 | 3
texto ambar: 3.8 4.34 | 6
texto ambar: 3.8 0.34 | 7
texto neutro: 5.54 2 | 5
texto ambar: 3.52 2.19 | 8
disco verde: 0 2 0.44 | A
disco verde: 2.4 4 0.44 | B
disco verde: 2.4 0 0.44 | C
disco neutro: 5.2 4 0.44 | D
disco neutro: 5.2 0 0.44 | E
passo: Entra D, por 6. Na borda: 5 e 7.
segmento neutro: 0.34 2.28 2.06 3.72
segmento verde: 0.34 1.72 2.06 0.28
segmento verde: 2.4 3.56 2.4 0.44
segmento verde: 2.84 4 4.76 4
segmento ambar: 2.84 0 4.76 0
segmento ambar: 5.2 3.56 5.2 0.44
segmento neutro: 2.65 0.36 4.95 3.64
texto neutro: 0.98 3.26 | 4
texto verde: 1.42 1.26 | 2
texto verde: 2.74 2 | 3
texto verde: 3.8 4.34 | 6
texto ambar: 3.8 0.34 | 7
texto ambar: 5.54 2 | 5
texto neutro: 3.52 2.19 | 8
disco verde: 0 2 0.44 | A
disco verde: 2.4 4 0.44 | B
disco verde: 2.4 0 0.44 | C
disco verde: 5.2 4 0.44 | D
disco neutro: 5.2 0 0.44 | E
passo: Entra E, por 5. Total 16.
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
A borda a cada passo
\{A\}: \; AB = 4, \; AC = 2 | menor: 2. Entra C
\{A, C\}: \; 4, \; BC = 3, \; 7, \; 8 | menor: 3. Entra B
\{A, B, C\}: \; BD = 6, \; 7, \; 8 | o 4 saiu da borda: as duas pontas já estão dentro. Menor: 6. Entra D
\{A, B, C, D\}: \; DE = 5, \; CE = 7 | o 8 saiu da borda. Menor: 5. Entra E
2 + 3 + 6 + 5 = 16 | a **mesma** soma do Kruskal
```

## Repare no 5

A aresta D–E, de peso 5, é mais barata que a de 6, mas só foi escolhida **depois**: no começo, ela estava longe do grupo. Prim só enxerga a borda.

## Por que dá certo

A cada passo, o grupo é um lado e o resto é o outro. A mais barata entre os lados é da árvore mínima, pela [regra do corte](/conceitos/arvore-geradora-minima). $\blacksquare$

## Prim, Kruskal e Dijkstra

| Método | Escolhe |
| --- | --- |
| Kruskal | a aresta mais barata do **grafo** |
| Prim | a aresta mais barata da **borda** |
| Dijkstra | o vértice de menor **distância até a origem** |

> [!atencao] Prim não é Dijkstra
>
> Os dois crescem um grupo a partir de um ponto. Mas Prim compara **só a aresta**: 5. Dijkstra compara a **soma desde a origem**: $10 + 5 = 15$. Um minimiza o fio total; o outro, cada caminho. As árvores costumam ser diferentes.

```conta
De onde vem o 10
d(A) = 0, \quad d(C) = 2 | Dijkstra a partir de A
d(B) = \min(4, \; 2 + 3) = 4 | pelo fio direto: o de Prim ia por C
d(D) = \min(4 + 6, \; 2 + 8) = 10 | por B ou por C: empate em 10
d(E) = \min(2 + 7, \; 10 + 5) = 9 | por C, e não por D
AB, \; AC, \; BD, \; CE: \; 4 + 2 + 6 + 7 = 19 | uma árvore de Dijkstra gasta 19 de fio, contra **16**
```

## Qual usar?

- Grafo com **poucas** arestas: Kruskal.
- Grafo **cheio** delas: Prim, com uma tabela de “quanto custa trazer cada um de fora”.
- Na mão, no papel: Kruskal, se a lista já vem em ordem; Prim, se o que se tem é a tabela de distâncias.

> [!sim] Comece onde quiser
>
> Partindo de E, a ordem seria 5, 6, 3, 2. A mesma árvore, outra história.

> [!nao] Três donos
>
> Vojtěch Jarník publicou o método em 1930; Robert Prim, em 1957; Dijkstra, em 1959. Cada um sem saber dos anteriores.

## Treine

**1.** Começando em D, qual a primeira aresta?

> [!resposta] Ver a resposta
>
> Na borda de D: $BD = 6$, $DE = 5$, $CD = 8$.
>
> A menor é D–E, de peso **5**.

**2.** E a segunda?

> [!resposta] Ver a resposta
>
> Grupo $\{D, E\}$. Borda: $BD = 6$, $CE = 7$, $CD = 8$.
>
> Entra B, por **6**.

**3.** Se todos os pesos fossem iguais a 1, o que Prim faria?

> [!resposta] Ver a resposta
>
> Tudo empata, e qualquer escolha serve.
>
> São $n - 1$ arestas de peso 1: soma $n - 1$.
