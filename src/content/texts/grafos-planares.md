> [!definicao]
>
> Um grafo é **planar** se **existe** um desenho dele no plano sem que arestas se cruzem (fora dos vértices). Esse desenho o divide em **faces**, contando a de fora.

> [!analogia] Três casas, três serviços
>
> Ligue três casas à água, à luz e ao gás, sem cruzar canos. Milhões de crianças já tentaram no recreio. Oito linhas saem; a nona, nunca. Não é falta de jeito: é um **teorema**.

```figura
titulo: O mesmo K₄, sem cruzar
plano: 0 12 0 4.6
altura: 210
eixos: nenhum
passo: Este desenho tem um cruzamento…
segmento erro: 1.22 3.8 4.18 3.8
segmento erro: 4.4 3.58 4.4 1.02
segmento erro: 4.18 0.8 1.22 0.8
segmento erro: 1 1.02 1 3.58
segmento erro: 1.16 3.65 4.24 0.95
segmento erro: 4.24 3.65 1.16 0.95
disco neutro: 1 3.8 0.22
disco neutro: 4.4 3.8 0.22
disco neutro: 4.4 0.8 0.22
disco neutro: 1 0.8 0.22
disco neutro: 7.4 0.8 0.22
disco neutro: 11.2 0.8 0.22
disco neutro: 9.3 2 0.22
disco neutro: 9.3 4.1 0.22
passo: …mas o grafo tem outro desenho. É planar.
segmento erro: 1.22 3.8 4.18 3.8
segmento erro: 4.4 3.58 4.4 1.02
segmento erro: 4.18 0.8 1.22 0.8
segmento erro: 1 1.02 1 3.58
segmento erro: 1.16 3.65 4.24 0.95
segmento erro: 4.24 3.65 1.16 0.95
segmento verde: 7.62 0.8 10.98 0.8
segmento verde: 11.09 0.99 9.41 3.91
segmento verde: 7.51 0.99 9.19 3.91
segmento verde: 7.59 0.92 9.11 1.88
segmento verde: 11.01 0.92 9.49 1.88
segmento verde: 9.3 3.88 9.3 2.22
disco neutro: 1 3.8 0.22
disco neutro: 4.4 3.8 0.22
disco neutro: 4.4 0.8 0.22
disco neutro: 1 0.8 0.22
disco neutro: 7.4 0.8 0.22
disco neutro: 11.2 0.8 0.22
disco neutro: 9.3 2 0.22
disco neutro: 9.3 4.1 0.22
```

> [!atencao] Cruzou uma vez, não é não planar
>
> A pergunta é se **existe** um desenho bom. Um desenho ruim só prova que aquele é ruim.

## Os dois vilões

- $K_5$: cinco pontos, todos ligados.
- $K_{3,3}$: as três casas e os três serviços.

**Teorema de Kuratowski (1930):** um grafo é planar **se, e somente se**, não contém $K_5$ nem $K_{3,3}$ escondidos dentro dele (podendo haver pontos extras no meio das arestas).

Só dois culpados para todos os casos do mundo.

## O teste rápido

Em um grafo simples planar com $n \ge 3$ vértices:

$$
m \le 3n - 6
$$

E se não há triângulos: $m \le 2n - 4$. Passou do limite, não é planar. A prova sai da [fórmula de Euler](/conceitos/formula-de-euler-para-grafos).

```conta
Os dois vilões no teste
K_5: \; m = \frac{5 \cdot 4}{2} = 10 | todos com todos
3 \cdot 5 - 6 = 9 | o limite para 5 vértices
10 > 9 | $K_5$ **não é planar**
K_{3,3}: \; m = 3 \cdot 3 = 9 | três casas, três serviços; não há triângulo
2 \cdot 6 - 4 = 8 | o limite sem triângulos, com 6 vértices
9 > 8 | $K_{3,3}$ **não é planar**: a nona linha não cabe
```

De onde vem o limite sem triângulos:

```conta
O teste $m \le 2n - 4$
4F \le 2m | sem triângulos, cada face tem ao menos 4 lados, e cada aresta tem 2 faces
F \le \frac{m}{2} | divida por 4
n - m + F = 2 | a fórmula de Euler
2 \le n - m + \frac{m}{2} | troque o $F$ pelo máximo dele
\frac{m}{2} \le n - 2 | junte os $m$ de um lado
m \le 2n - 4 | dobre $\blacksquare$
```

> [!atencao] O teste só reprova
>
> Passar no limite não garante. $K_{3,3}$ tem $9 \le 12$ e não é planar.

## Outras superfícies

Em uma **rosquinha**, com o furo no meio, o problema das três casas **tem solução**: um cano passa por dentro do furo. Em uma caneca com asa também, pela alça. O plano é que é apertado.

## Onde importa

- **Placas de circuito:** trilhas que se cruzam dão curto. Se o grafo não é planar, a placa precisa de mais camadas.
- **Metrô e viadutos:** cada cruzamento custa um túnel.
- **Mapas:** países vizinhos sempre dão um grafo planar.

> [!sim] Sempre dá com retas
>
> Se um grafo simples é planar, existe um desenho sem cruzamento com todas as arestas em **linha reta** (teorema de Fáry). Curvas não ajudam.

## Treine

**1.** Todo grafo com 4 vértices é planar?

> [!resposta] Ver a resposta
>
> Até o $K_4$, que tem todas as 6 arestas, é planar: está desenhado acima.
>
> Qualquer outro é o $K_4$ com arestas a menos, e tirar não cria cruzamento: **sim**.

**2.** Um grafo simples com 8 vértices e 19 arestas é planar?

> [!resposta] Ver a resposta
>
> Limite: $3 \cdot 8 - 6 = 24 - 6 = 18$.
>
> $19 > 18$: **não**.

**3.** Toda árvore é planar?

> [!resposta] Ver a resposta
>
> Desenhe a raiz e abra os ramos para fora, sem nunca fechar uma volta.
>
> **Sim**. E passa no teste com folga: $m = n - 1 \le 3n - 6$ para $n \ge 3$.
