> [!definicao]
>
> A **matriz de adjacência** de um grafo tem uma linha e uma coluna por ponto, e

$$
a_{ij} = \begin{cases} 1 & \text{se } i \text{ está ligado a } j \\ 0 & \text{se não} \end{cases}
$$

> [!analogia] A tabela de quem conhece quem
>
> Na festa, uma folha com os nomes na lateral e no topo, e um X onde os dois se conhecem. A folha tem **toda** a informação da rede, sem desenho nenhum. E o melhor: folha de números dá para multiplicar.

```figura
titulo: De A até D em dois e em três passos
plano: -0.8 7.4 -1 5
altura: igual
eixos: nenhum
passo: A rede: A-B, A-C, B-C, B-D, C-D.
segmento neutro: 0.6 2 3.4 4
segmento neutro: 0.6 2 3.4 0
segmento neutro: 3.4 0 3.4 4
segmento neutro: 3.4 4 6.2 2
segmento neutro: 3.4 0 6.2 2
disco verde: 0.6 2 0.4 | A
disco neutro: 3.4 4 0.4 | B
disco neutro: 3.4 0 0.4 | C
disco ambar: 6.2 2 0.4 | D
passo: Em 2 passos: por B ou por C. São 2 caminhos.
segmento verde: 0.6 2 3.4 4
segmento lilas: 0.6 2 3.4 0
segmento neutro: 3.4 0 3.4 4
segmento verde: 3.4 4 6.2 2
segmento lilas: 3.4 0 6.2 2
disco verde: 0.6 2 0.4 | A
disco neutro: 3.4 4 0.4 | B
disco neutro: 3.4 0 0.4 | C
disco ambar: 6.2 2 0.4 | D
passo: Em 3 passos: A-B-C-D e A-C-B-D. Mais 2.
segmento neutro: 0.6 2 3.4 0
segmento verde: 0.6 2 3.4 4
segmento verde: 3.4 0 3.4 4
segmento neutro: 3.4 4 6.2 2
segmento verde: 3.4 0 6.2 2
disco verde: 0.6 2 0.4 | A
disco neutro: 3.4 4 0.4 | B
disco neutro: 3.4 0 0.4 | C
disco ambar: 6.2 2 0.4 | D
```

## Montar

$$
A = \begin{pmatrix} 0 & 1 & 1 & 0 \\ 1 & 0 & 1 & 1 \\ 1 & 1 & 0 & 1 \\ 0 & 1 & 1 & 0 \end{pmatrix}
$$

- **Diagonal zero:** ninguém é vizinho de si mesmo.
- **Simétrica:** a amizade vai e volta. Em redes com direção, como quem segue quem, não é.
- **Soma da linha:** o número de vizinhos, o **grau**. B tem 3.

## A potência conta caminhos

Casa $(i, j)$ de $A^2$: $\sum_k a_{ik}a_{kj}$. Cada parcela só vale 1 se existe $i \to k \to j$. A soma **conta** os $k$ que servem.

### 1. Calcule A²

$\begin{pmatrix} 2 & 1 & 1 & 2 \\ 1 & 3 & 2 & 1 \\ 1 & 2 & 3 & 1 \\ 2 & 1 & 1 & 2 \end{pmatrix}$

### 2. Casa (A, D)

$2$ caminhos de 2 passos ✓

### 3. A³, casa (A, D)

$2$ caminhos de 3 passos ✓

---

```conta
Contar os caminhos de 2 passos de A até D
\text{linha de A: } (0, 1, 1, 0) | A está ligado a B e a C
\text{coluna de D: } (0, 1, 1, 0) | quem está ligado a D: B e C
0 \cdot 0 + \verde{1 \cdot 1} + \lilas{1 \cdot 1} + 0 \cdot 0 | uma parcela para cada ponto do meio: A, B, C, D
= 2 | os caminhos \verde{A-B-D} e \lilas{A-C-D}
```

```conta
E os de 3 passos
A^3 = A^2 \cdot A | dois passos, e depois mais um
\text{linha de A em } A^2: \; (2, 1, 1, 2) | quantos caminhos de 2 passos chegam a cada ponto
2 \cdot 0 + 1 \cdot 1 + 1 \cdot 1 + 2 \cdot 0 | o último passo tem de chegar a D: só de B ou de C
= 2 | são A-C-B-D e A-B-C-D
```

- Fora da diagonal, $A^2$ conta **amigos em comum**. É o “pessoas que talvez você conheça”.
- Na diagonal de $A^2$, os graus: ir e voltar.
- Na diagonal de $A^3$, os **triângulos**, cada um contado 6 vezes no total: três pontos de partida, dois sentidos. Aqui, $\operatorname{tr}(A^3) = 12$: **2** triângulos.

```conta
Os triângulos, pela diagonal de $A^3$
\text{A: } (2, 1, 1, 2) \cdot (0, 1, 1, 0) = 2 | linha de A em $A^2$ com a coluna de A
\text{B: } (1, 3, 2, 1) \cdot (1, 0, 1, 1) = 4 | $1 + 0 + 2 + 1$
\text{C: } (1, 2, 3, 1) \cdot (1, 1, 0, 1) = 4 | $1 + 2 + 0 + 1$
\text{D: } (2, 1, 1, 2) \cdot (0, 1, 1, 0) = 2 | igual ao A
\frac{2 + 4 + 4 + 2}{6} = \frac{12}{6} = 2 | os triângulos A-B-C e B-C-D
```

> [!nao] Caminho pode repetir
>
> A conta inclui A-B-A-B. São **passeios**: podem voltar atrás. Para caminhos que não repetem ponto não há fórmula simples, e contar todos é um problema difícil de verdade.

## Dá para chegar?

A menor potência com casa $(i, j)$ diferente de zero é a **distância** entre $i$ e $j$. Se nunca aparece, não há ligação. Em rede com $n$ pontos, basta olhar até $n - 1$.

## Com pesos

No lugar do 1, ponha a distância da estrada, o preço da passagem, a força do vínculo. E, trocando a conta “multiplica e soma” por “**soma e pega o menor**”, a mesma multiplicação de matrizes passa a dar o caminho mais curto.

```conta
O caminho mais curto, com uma parada
\text{A até B: } 3 \quad \text{B até D: } 4 | distâncias em km
\text{A até C: } 5 \quad \text{C até D: } 1 | a outra opção
3 + 4 = 7 \quad 5 + 1 = 6 | em vez de multiplicar, **some** cada parada
\min(7, 6) = 6 | em vez de somar tudo, pegue o **menor**: passe por C
```

## A outra matriz: incidência

Uma linha por **ligação**, com $-1$ de onde sai e $+1$ aonde chega. Chamando-a de $B$, vale $B^TB = L$, a [laplaciana](/conceitos/laplaciana-de-um-grafo). E as leis dos [circuitos](/conceitos/circuitos-e-redes-de-fluxo) se escrevem com ela.

```conta
Três pontos em fila: 1 — 2 — 3
B = \begin{pmatrix} -1 & 1 & 0 \\ 0 & -1 & 1 \end{pmatrix} | duas ligações: de 1 para 2, e de 2 para 3
B^TB = \begin{pmatrix} -1 & 0 \\ 1 & -1 \\ 0 & 1 \end{pmatrix} \begin{pmatrix} -1 & 1 & 0 \\ 0 & -1 & 1 \end{pmatrix} | a transposta pela esquerda
= \begin{pmatrix} 1 & -1 & 0 \\ -1 & 2 & -1 \\ 0 & -1 & 1 \end{pmatrix} | casa $(2, 2)$: $1 \cdot 1 + (-1)(-1) = 2$
\text{diagonal: } 1, 2, 1 | os graus: o ponto do meio tem dois vizinhos
\text{fora: } -1 \text{ ou } 0 | $-1$ onde há ligação: é a laplaciana
```

> [!sim] O autovetor principal dá a fama
>
> Seja importante quem tem amigos importantes: $A\vec{x} = \lambda\vec{x}$. É a ideia do [PageRank](/conceitos/pagerank-como-autovetor), já em 1987 na sociologia.

## Treine

**1.** Matriz de um triângulo.

> [!resposta] Ver a resposta
>
> Cada ponto está ligado aos outros dois, e não a si mesmo:
>
> $$
> \begin{pmatrix} 0 & 1 & 1 \\ 1 & 0 & 1 \\ 1 & 1 & 0 \end{pmatrix}
> $$

**2.** Nele, quantos passeios de 2 passos de um ponto a **ele mesmo**?

> [!resposta] Ver a resposta
>
> É a diagonal de $A^2$: linha $(0, 1, 1)$ com coluna $(0, 1, 1)$.
>
> $0 + 1 + 1 =$ **2**: ir ao primeiro vizinho e voltar, ou ir ao segundo e voltar.

**3.** A soma de todas as casas de $A$ é 14, sem direção. Quantas ligações?

> [!resposta] Ver a resposta
>
> Cada ligação aparece duas vezes: na casa $(i, j)$ e na casa $(j, i)$.
>
> $14 \div 2 =$ **7** ligações.
