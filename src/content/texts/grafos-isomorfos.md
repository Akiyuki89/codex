> [!definicao]
>
> $G$ e $H$ são **isomorfos** ($G \cong H$) quando existe uma **bijeção** entre os vértices que respeita as arestas: $u$ e $v$ são vizinhos em $G$ **se e somente se** os correspondentes são vizinhos em $H$.

> [!analogia] O mesmo elenco, outro teatro
>
> A novela foi refeita em outro país: outros nomes, outra cidade, outras caras. Mas quem ama quem, quem trai quem e quem é filho de quem continua **igualzinho**. É a mesma história. Isomorfismo é achar qual personagem de lá é qual daqui.

```figura
titulo: O mesmo grafo, dois desenhos
plano: 0 12 0 5
altura: 220
eixos: nenhum
passo: Um com cruzamento, outro sem. Todos ligados com todos.
segmento verde: 1.22 4 3.78 4
segmento verde: 4.2 3.58 4.2 1.42
segmento verde: 3.78 1 1.22 1
segmento verde: 0.8 1.42 0.8 3.58
segmento verde: 1.11 3.72 3.89 1.28
segmento verde: 3.89 3.72 1.11 1.28
segmento ambar: 7.82 1 10.78 1
segmento ambar: 10.99 1.36 9.51 3.94
segmento ambar: 9.09 3.94 7.61 1.36
segmento ambar: 7.75 1.24 8.95 2.06
segmento ambar: 10.85 1.24 9.65 2.06
segmento ambar: 9.3 3.88 9.3 2.72
disco neutro: 0.8 4 0.42 | 1
disco neutro: 4.2 4 0.42 | 2
disco neutro: 4.2 1 0.42 | 3
disco neutro: 0.8 1 0.42 | 4
disco neutro: 7.4 1 0.42 | A
disco neutro: 11.2 1 0.42 | B
disco neutro: 9.3 2.3 0.42 | C
disco neutro: 9.3 4.3 0.42 | D
passo: A troca de nomes: 1 vira A, 2 vira B, 3 vira C, 4 vira D.
segmento neutro: 1.22 4 3.78 4
segmento neutro: 4.2 3.58 4.2 1.42
segmento neutro: 3.78 1 1.22 1
segmento neutro: 0.8 1.42 0.8 3.58
segmento neutro: 1.11 3.72 3.89 1.28
segmento neutro: 3.89 3.72 1.11 1.28
segmento neutro: 7.82 1 10.78 1
segmento neutro: 10.99 1.36 9.51 3.94
segmento neutro: 9.09 3.94 7.61 1.36
segmento neutro: 7.75 1.24 8.95 2.06
segmento neutro: 10.85 1.24 9.65 2.06
segmento neutro: 9.3 3.88 9.3 2.72
disco verde: 0.8 4 0.42 | 1
disco ambar: 4.2 4 0.42 | 2
disco lilas: 4.2 1 0.42 | 3
disco erro: 0.8 1 0.42 | 4
disco verde: 7.4 1 0.42 | A
disco ambar: 11.2 1 0.42 | B
disco lilas: 9.3 2.3 0.42 | C
disco erro: 9.3 4.3 0.42 | D
```

São dois desenhos do $K_4$.

## Provar que são

Mostre a **bijeção** e confira aresta por aresta. Uma boa caça começa pelos vértices esquisitos: o único de grau 5 daqui só pode ir para o único de grau 5 de lá.

Um exemplo inteiro: o ciclo $C_4$, com pontos 1, 2, 3, 4, e o $K_{2,2}$, com lados $\{A, B\}$ e $\{X, Y\}$.

```conta
Confira aresta por aresta
1 \to A, \; 2 \to X, \; 3 \to B, \; 4 \to Y | a troca de nomes proposta
12 \to AX | é aresta do $K_{2,2}$: lados diferentes
23 \to XB | também
34 \to BY | também
41 \to YA | também
13 \to AB, \quad 24 \to XY | os **não** vizinhos vão para o mesmo lado: não vizinhos
4 \text{ arestas} = 4 \text{ arestas} | nada sobrou: **são isomorfos**
```

## Provar que não são

Ache algo que a troca de nomes **não muda** (um **invariante**) e que seja diferente:

- número de vértices e de arestas;
- lista dos graus;
- número de triângulos;
- estar ou não em um pedaço só;
- tamanho do menor ciclo.

```figura
titulo: Mesmos graus, grafos diferentes
plano: 0 12 0 4.6
altura: 200
eixos: nenhum
segmento verde: 1 1.62 1 2.78
segmento verde: 1.19 3.11 2.21 3.69
segmento verde: 2.59 3.69 3.61 3.11
segmento verde: 3.8 2.78 3.8 1.62
segmento verde: 3.61 1.29 2.59 0.71
segmento verde: 2.21 0.71 1.19 1.29
segmento ambar: 7.22 1 8.78 1
segmento ambar: 8.89 1.19 8.11 2.61
segmento ambar: 7.89 2.61 7.11 1.19
segmento ambar: 9.82 1.8 11.38 1.8
segmento ambar: 11.49 1.99 10.71 3.41
segmento ambar: 10.49 3.41 9.71 1.99
disco neutro: 1 1.4 0.22
disco neutro: 1 3 0.22
disco neutro: 2.4 3.8 0.22
disco neutro: 3.8 3 0.22
disco neutro: 3.8 1.4 0.22
disco neutro: 2.4 0.6 0.22
disco neutro: 7 1 0.22
disco neutro: 9 1 0.22
disco neutro: 8 2.8 0.22
disco neutro: 9.6 1.8 0.22
disco neutro: 11.6 1.8 0.22
disco neutro: 10.6 3.6 0.22
```

Seis vértices, seis arestas, todos de grau 2. Mas um é inteiro e o outro tem dois pedaços. **Não** são isomorfos.

```conta
Os invariantes, um por um
6 = 6, \quad 6 = 6 | vértices e arestas: empate
(2,2,2,2,2,2) = (2,2,2,2,2,2) | graus: empate
0 \ne 2 | triângulos: o hexágono não tem nenhum, o outro tem dois
1 \ne 2 | pedaços: **diferente**. Um só já prova o “não”
```

> [!atencao] Passar em todos os testes não prova
>
> Se todos os invariantes batem, você ainda não provou nada: só não achou diferença. A prova do “sim” é a bijeção.

## Quantos grafos existem

```conta
Os 11, separados pelo número de arestas
2^6 = 64 | com nome: $\binom{4}{2} = 6$ arestas possíveis, cada uma sim ou não
0 \text{ arestas}: 1, \quad 1 \text{ aresta}: 1 | uma forma só em cada
2 \text{ arestas}: 2 | encostadas em um ponto, ou separadas
3 \text{ arestas}: 3 | triângulo, estrela ou fila
4 \text{ arestas}: 2 | as que **faltam** são 2: as mesmas duas formas de antes
5: 1, \quad 6: 1 | falta uma, ou não falta nenhuma
1 + 1 + 2 + 3 + 2 + 1 + 1 = 11 | sem ligar para os nomes: **11 formas**
```

Contar “a menos de isomorfismo” é contar formas, e não etiquetas. É uma [relação de equivalência](/conceitos/relacao-de-equivalencia).

> [!nao] É difícil?
>
> Para grafos pequenos, testa-se tudo. Para grandes, ninguém sabe se existe um método sempre rápido. O melhor conhecido, de László Babai (2015), é quase rápido. É um dos grandes problemas em aberto.

> [!sim] Na química
>
> Duas moléculas podem ter os mesmos átomos e ligações diferentes: são grafos não isomorfos. O butano e o isobutano são ambos $C_4H_{10}$, um em fila, outro em estrela.

## Treine

**1.** Um grafo com 5 arestas pode ser isomorfo a um com 6?

> [!resposta] Ver a resposta
>
> O número de arestas é um invariante, e $5 \ne 6$: **não**.

**2.** $C_4$ e $K_{2,2}$ são isomorfos?

> [!resposta] Ver a resposta
>
> **Sim**: os dois são o quadrado. A troca $1 \to A$, $2 \to X$, $3 \to B$, $4 \to Y$ leva as 4 arestas de um nas 4 do outro.

**3.** Quantas árvores de 4 vértices há, sem ligar para os nomes?

> [!resposta] Ver a resposta
>
> Uma árvore de 4 vértices tem 3 arestas, e os graus somam 6.
>
> Ou alguém tem grau 3: $3 + 1 + 1 + 1$, a estrela. Ou o maior é 2: $2 + 2 + 1 + 1$, a fila.
>
> **2**
