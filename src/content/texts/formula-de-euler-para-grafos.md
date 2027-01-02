> [!definicao]
>
> **Fórmula de Euler:** em todo grafo planar **conexo**, desenhado sem cruzamentos, $V - A + F = 2$, em que $F$ conta as **faces** (regiões), incluindo a de **fora**.

> [!analogia] Plantações e barragens
>
> Um campo cercado por diques, com lotes entre eles, no meio de um lago. Abra um dique: a água de fora inunda **um** lote. Um dique a menos, um lote seco a menos. A conta não muda. Quando tudo está inundado, sobra uma árvore de diques, e nela a conta é fácil.

```figura
titulo: Contar pontos, linhas e regiões
plano: -0.75 6.95 -0.75 3.75
altura: igual
eixos: nenhum
passo: 5 vértices, 7 arestas.
segmento neutro: 0.35 0 3.65 0
segmento neutro: 4 0.35 4 2.65
segmento neutro: 3.65 3 0.35 3
segmento neutro: 0 0.35 0 2.65
segmento neutro: 0.28 0.21 3.72 2.79
segmento neutro: 4.29 0.2 5.91 1.3
segmento neutro: 4.29 2.8 5.91 1.7
disco neutro: 0 0 0.35 | a
disco neutro: 4 0 0.35 | b
disco neutro: 4 3 0.35 | c
disco neutro: 0 3 0.35 | d
disco neutro: 6.2 1.5 0.35 | e
passo: 4 faces: três dentro e uma fora. 5 − 7 + 4 = 2.
poligono verde: 0 0 4 0 4 3
poligono ambar: 0 0 4 3 0 3
poligono lilas: 4 0 4 3 6.2 1.5
segmento neutro: 0.35 0 3.65 0
segmento neutro: 4 0.35 4 2.65
segmento neutro: 3.65 3 0.35 3
segmento neutro: 0 0.35 0 2.65
segmento neutro: 0.28 0.21 3.72 2.79
segmento neutro: 4.29 0.2 5.91 1.3
segmento neutro: 4.29 2.8 5.91 1.7
disco neutro: 0 0 0.35 | a
disco neutro: 4 0 0.35 | b
disco neutro: 4 3 0.35 | c
disco neutro: 0 3 0.35 | d
disco neutro: 6.2 1.5 0.35 | e
texto verde: 2.8 0.9 | 1
texto ambar: 1.2 2.1 | 2
texto lilas: 4.7 1.5 | 3
texto neutro: 5.9 3.1 | 4: fora
```

## A prova: tire arestas

### 1. Se há um ciclo, tire uma aresta dele

duas faces viram uma: $A$ e $F$ caem 1, e $V - A + F$ não muda

### 2. Repita até não haver ciclos

sobra uma árvore: conexa e sem ciclos

### 3. Conte na árvore

$A = V - 1$ e $F = 1$, então $V - (V - 1) + 1 = 2$ $\blacksquare$

A mesma prova, no desenho de cima:

```conta
Tirando até virar árvore
5 - 7 + 4 = 2 | o começo: $V = 5$, $A = 7$, $F = 4$
5 - 6 + 3 = 2 | tire $ac$: os dois lotes do quadrado viram um
5 - 5 + 2 = 2 | tire $bc$: o quadrado e o triângulo se juntam
5 - 4 + 1 = 2 | tire $ab$: o de dentro se abre para fora. É uma **árvore**
2 = 2 = 2 = 2 | a conta ficou parada o tempo todo
```

## Poliedros

Um cubo de borracha, com uma face furada, pode ser esticado no chão: vira um grafo planar. Por isso a fórmula vale para todo poliedro convexo:

| Poliedro | V | A | F |
| --- | --- | --- | --- |
| Tetraedro | 4 | 6 | 4 |
| Cubo | 8 | 12 | 6 |
| Octaedro | 6 | 12 | 8 |
| Dodecaedro | 20 | 30 | 12 |
| Icosaedro | 12 | 30 | 20 |
| Bola de futebol | 60 | 90 | 32 |

```conta
A bola de futebol, sem contar costuras
12 + 20 = 32 | $F$: 12 pentágonos e 20 hexágonos
12 \cdot 5 + 20 \cdot 6 = 180 | os lados de todas as peças
A = \frac{180}{2} = 90 | cada costura une dois lados
V = \frac{180}{3} = 60 | em cada ponta se encontram três peças
60 - 90 + 32 = 2 | **bateu**
```

## O limite de arestas

Em um grafo simples planar com $V \ge 3$, cada face tem ao menos 3 lados, e cada aresta encosta em 2 faces. Então $3F \le 2A$. Ponha na fórmula:

```conta
Da fórmula ao limite
3F \le 2A | 3 lados ou mais por face; 2 faces por aresta
F \le \frac{2}{3}A | divida por 3
2 \le V - A + \frac{2}{3}A | troque o $F$ por algo maior ou igual
2 \le V - \frac{A}{3} | $-A + \frac{2}{3}A = -\frac{1}{3}A$
\frac{A}{3} \le V - 2 | troque os dois de lado
A \le 3V - 6 | multiplique por 3 $\blacksquare$
```

E uma consequência: **sempre há um vértice de grau 5 ou menos**.

```conta
Suponha que não haja
\deg(v) \ge 6 | todos com 6 ou mais
2A \ge 6V | some os graus: o aperto de mãos
A \ge 3V | divida por 2
A \le 3V - 6 | mas o limite diz isto
3V \le 3V - 6 | absurdo: **existe** um com 5 ou menos
```

> [!atencao] Tem de ser conexo
>
> Com $c$ pedaços, a fórmula vira $V - A + F = 1 + c$. Dois triângulos separados: $6 - 6 + 3 = 3$.

> [!sim] E na rosquinha?
>
> Em uma superfície com um furo, dá **0** em vez de 2. O número conta os furos do mundo em que você desenha. É o começo da **topologia**.

## Treine

**1.** Um grafo planar conexo tem 10 vértices e 15 arestas. Quantas faces?

> [!resposta] Ver a resposta
>
> $V - A + F = 2$: $10 - 15 + F = 2$
>
> $F = 2 - 10 + 15 =$ **7**

**2.** Um poliedro convexo tem 7 faces e 15 arestas. Quantas pontas?

> [!resposta] Ver a resposta
>
> $V - 15 + 7 = 2$
>
> $V = 2 + 15 - 7 =$ **10** (é o prisma pentagonal: dois pentágonos, $5 + 5$ pontas)

**3.** Por que não há poliedro convexo com 7 arestas?

> [!resposta] Ver a resposta
>
> $V + F = 2 + 7 = 9$, e cada um é ao menos 4: dá 4 e 5.
>
> Com 5 pontas, cada uma com 3 arestas ou mais: $A \ge \frac{3 \cdot 5}{2} = 7{,}5$. Com 5 faces, cada uma com 3 lados ou mais: a mesma conta.
>
> $7 < 7{,}5$: **impossível**.
