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

- Fora da diagonal, $A^2$ conta **amigos em comum**. É o “pessoas que talvez você conheça”.
- Na diagonal de $A^2$, os graus: ir e voltar.
- Na diagonal de $A^3$, os **triângulos**, cada um contado 6 vezes no total: três pontos de partida, dois sentidos. Aqui, $\operatorname{tr}(A^3) = 12$: **2** triângulos.

> [!nao] Caminho pode repetir
>
> A conta inclui A-B-A-B. São **passeios**: podem voltar atrás. Para caminhos que não repetem ponto não há fórmula simples, e contar todos é um problema difícil de verdade.

## Dá para chegar?

A menor potência com casa $(i, j)$ diferente de zero é a **distância** entre $i$ e $j$. Se nunca aparece, não há ligação. Em rede com $n$ pontos, basta olhar até $n - 1$.

## Com pesos

No lugar do 1, ponha a distância da estrada, o preço da passagem, a força do vínculo. E, trocando a conta “multiplica e soma” por “**soma e pega o menor**”, a mesma multiplicação de matrizes passa a dar o caminho mais curto.

## A outra matriz: incidência

Uma linha por **ligação**, com $-1$ de onde sai e $+1$ aonde chega. Chamando-a de $B$, vale $B^TB = L$, a [laplaciana](/conceitos/laplaciana-de-um-grafo). E as leis dos [circuitos](/conceitos/circuitos-e-redes-de-fluxo) se escrevem com ela.

> [!sim] O autovetor principal dá a fama
>
> Seja importante quem tem amigos importantes: $A\vec{x} = \lambda\vec{x}$. É a ideia do [PageRank](/conceitos/pagerank-como-autovetor), já em 1987 na sociologia.

## Treine

**1.** Matriz de um triângulo.

> [!resposta] Ver a resposta
>
> Zeros na diagonal, uns no resto.

**2.** Nele, quantos passeios de 2 passos de um ponto a **ele mesmo**?

> [!resposta] Ver a resposta
>
> $2$: um por vizinho.

**3.** A soma de todas as casas de $A$ é 14, sem direção. Quantas ligações?

> [!resposta] Ver a resposta
>
> $7$: cada uma conta duas vezes.
