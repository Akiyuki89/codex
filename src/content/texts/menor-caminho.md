> [!definicao]
>
> O **menor caminho** de $s$ a $t$ é o caminho de **menor soma de pesos**. Essa soma é a **distância** $d(s, t)$. Se não há caminho, a distância é $\infty$.

> [!analogia] Perguntar aos vizinhos
>
> Quer saber a que distância está da praia? Pergunte a cada cidade vizinha a distância **dela**, some o trecho até lá e fique com o menor total. Foi exatamente isso que ela fez com as vizinhas dela.

```figura
titulo: Quanto falta até a praia (P)?
plano: -0.75 6.55 -0.55 4.55
altura: igual
eixos: nenhum
passo: B está a 5 da praia. C, a 7, passando por B.
segmento neutro: 0.38 2.24 2.42 3.56
segmento neutro: 0.38 1.76 2.42 0.44
segmento neutro: 3.19 3.57 5.41 2.23
segmento neutro: 3.19 0.43 5.41 1.77
segmento neutro: 2.8 3.35 2.8 0.65
texto neutro: 1.22 3.19 | 4
texto neutro: 1.58 1.39 | 3
texto neutro: 4.47 3.19 | 5
texto neutro: 4.13 1.39 | 8
texto neutro: 3.14 2 | 2
disco neutro: 0 2 0.45 | A
disco verde: 2.8 3.8 0.45 | 5
disco verde: 2.8 0.2 0.45 | 7
disco ambar: 5.8 2 0.45 | 0
passo: A escolhe: 4 + 5 = 9 ou 3 + 7 = 10. Fica com 9.
segmento verde: 0.38 2.24 2.42 3.56
segmento neutro: 0.38 1.76 2.42 0.44
segmento verde: 3.19 3.57 5.41 2.23
segmento neutro: 3.19 0.43 5.41 1.77
segmento neutro: 2.8 3.35 2.8 0.65
texto verde: 1.22 3.19 | 4
texto neutro: 1.58 1.39 | 3
texto verde: 4.47 3.19 | 5
texto neutro: 4.13 1.39 | 8
texto neutro: 3.14 2 | 2
disco ambar: 0 2 0.45 | 9
disco verde: 2.8 3.8 0.45 | 5
disco neutro: 2.8 0.2 0.45 | 7
disco ambar: 5.8 2 0.45 | 0
```

## A ideia central

**Todo pedaço de um menor caminho é um menor caminho.** Se a melhor rota de São Paulo a Recife passa por Salvador, então o trecho até Salvador é o melhor até lá. Se houvesse um mais curto, você trocaria, e a rota inteira melhoraria. Contradição. $\blacksquare$

Em fórmula, sobre todos os vizinhos $u$ de $v$:

$$
d(v) = \min_{u} \big( d(u) + w(u, v) \big), \quad d(s) = 0
$$

Na rede da praia, comece de P, que vale 0:

```conta
A fórmula, cidade por cidade
d(B) = \min(0 + 5, \; d(C) + 2) | os vizinhos de B do lado da praia: P e C
d(C) = \min(0 + 8, \; d(B) + 2) | os de C: P e B
d(B) = 5 | $d(C)$ é ao menos 2, e por C seriam $8 + 2 = 10$: ganha o direto
d(C) = \min(8, \; 5 + 2) = 7 | por B sai mais barato que o direto
d(A) = \min(4 + 5, \; 3 + 7) | por B ou por C
d(A) = \min(9, 10) = 9 | a rota é $A, B, P$
```

## Sem pesos: ondas

Se toda aresta vale 1, comece em $s$. Os vizinhos estão a 1. Os vizinhos deles ainda sem número, a 2. E assim por diante, como a onda de uma pedra na água. É a **busca em largura**.

## Qual método?

| Situação | Método |
| --- | --- |
| Sem pesos | ondas |
| Pesos $\ge 0$ | [Dijkstra](/conceitos/algoritmo-de-dijkstra) |
| Há pesos negativos | Bellman-Ford |
| Todos com todos | Floyd-Warshall |
| Sem ciclos (DAG) | uma passada, em ordem |

**Bellman-Ford:** repita $n - 1$ vezes “para toda aresta, veja se ela melhora alguém”. Se na $n$-ésima ainda melhorar, há um **ciclo negativo**.

Um exemplo com 4 vértices e um peso negativo. As setas, na ordem em que serão olhadas: $A \to C$ (1), $B \to A$ ($-3$), $S \to A$ (4), $S \to B$ (5).

```conta
Três rodadas
S = 0, \quad A = B = C = \infty | o começo
A = 4, \quad B = 5 | 1ª rodada: só as setas que saem de S ajudam
C = 4 + 1 = 5 | 2ª rodada: $A \to C$
A = 5 - 3 = 2 | ainda na 2ª: por B, o A melhorou
C = 2 + 1 = 3 | 3ª rodada: o C aproveita o A novo
A = 2, \; B = 5, \; C = 3 | uma 4ª rodada não muda nada: não há ciclo negativo
```

> [!atencao] Ciclo negativo
>
> Um ciclo que soma $-2$ baixa o custo a cada volta. Dando voltas para sempre, vai a $-\infty$. “O menor” não existe.

> [!atencao] Trecho mais curto não é caminho mais curto
>
> Sair pela aresta mais barata pode levar a uma estrada cara. No desenho, a saída por C custa 3 e a por B custa 4; mesmo assim, B ganha.

> [!sim] O maior caminho
>
> Achar o **maior** caminho sem repetir vértices parece o mesmo problema ao contrário, mas é dificílimo: inclui o [caminho de Hamilton](/conceitos/ciclo-de-hamilton).

## Treine

**1.** Trocando o peso de A–C para 1, quanto fica $d(A, P)$?

> [!resposta] Ver a resposta
>
> C continua a 7 de P.
>
> Por B: $4 + 5 = 9$. Por C: $1 + 7 = 8$.
>
> $\min(9, 8) =$ **8**

**2.** Em um tabuleiro, o cavalo vai de uma casa a outra no mínimo de lances. Que método?

> [!resposta] Ver a resposta
>
> **Ondas**: cada lance vale 1.
>
> Casas a 1 lance, depois as novas a 2, depois a 3, até chegar à desejada.

**3.** A melhor rota de X a Z passa por Y e custa 20. O trecho X–Y dela custa 12. Pode haver rota de X a Y por 11?

> [!resposta] Ver a resposta
>
> Se houvesse, trocando o trecho, a rota até Z cairia para $20 - 12 + 11 = 19$.
>
> Mas 20 era o mínimo. **Não**.
