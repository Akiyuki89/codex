> [!definicao]
>
> Um grafo é **bipartido** se dá para dividir os vértices em **dois lados** de modo que toda aresta ligue um lado ao **outro**. Isso acontece se, e somente se, ele **não tem ciclo de comprimento ímpar**.

> [!analogia] Pessoas e filmes
>
> De um lado, pessoas; do outro, filmes. Uma linha quer dizer “assistiu”. Pessoa não assiste a pessoa, filme não assiste a filme: nenhuma linha fica do mesmo lado. O grafo já nasce com dois times.

```figura
titulo: Um hexágono em dois times
plano: -0.75 5.15 -0.55 4.55
altura: igual
eixos: nenhum
passo: Pinte um de verde e os vizinhos de âmbar.
segmento verde: 0.23 2.35 0.97 3.45
segmento neutro: 1.62 3.8 2.78 3.8
segmento neutro: 3.43 3.45 4.17 2.35
segmento neutro: 4.17 1.65 3.43 0.55
segmento neutro: 2.78 0.2 1.62 0.2
segmento verde: 0.23 1.65 0.97 0.55
disco verde: 0 2 0.42 | a
disco ambar: 1.2 3.8 0.42 | b
disco neutro: 3.2 3.8 0.42 | c
disco neutro: 4.4 2 0.42 | d
disco neutro: 3.2 0.2 0.42 | e
disco ambar: 1.2 0.2 0.42 | f
passo: Continue alternando. Deu certo!
segmento neutro: 0.23 2.35 0.97 3.45
segmento neutro: 1.62 3.8 2.78 3.8
segmento neutro: 3.43 3.45 4.17 2.35
segmento neutro: 4.17 1.65 3.43 0.55
segmento neutro: 2.78 0.2 1.62 0.2
segmento neutro: 0.23 1.65 0.97 0.55
disco verde: 0 2 0.42 | a
disco ambar: 1.2 3.8 0.42 | b
disco verde: 3.2 3.8 0.42 | c
disco ambar: 4.4 2 0.42 | d
disco verde: 3.2 0.2 0.42 | e
disco ambar: 1.2 0.2 0.42 | f
passo: Separando os times: toda linha atravessa.
segmento neutro: 1.02 3.8 3.38 3.8
segmento neutro: 3.43 3.59 0.97 2.21
segmento neutro: 1.02 2 3.38 2
segmento neutro: 3.43 1.79 0.97 0.41
segmento neutro: 1.02 0.2 3.38 0.2
segmento neutro: 0.88 3.49 3.52 0.51
disco verde: 0.6 3.8 0.42 | a
disco ambar: 3.8 3.8 0.42 | b
disco verde: 0.6 2 0.42 | c
disco ambar: 3.8 2 0.42 | d
disco verde: 0.6 0.2 0.42 | e
disco ambar: 3.8 0.2 0.42 | f
```

## O teste das duas cores

### 1. Pinte um vértice de verde

qualquer um

### 2. Pinte os vizinhos da outra cor

e os vizinhos deles, da primeira

### 3. Alguém quer as duas cores?

então não é bipartido; se ninguém, é

Faça em cada componente.

## Por que o ciclo ímpar atrapalha

```conta
Pinte um ciclo de 5
1: \text{verde}, \quad 2: \text{âmbar} | comece e alterne
3: \text{verde}, \quad 4: \text{âmbar} | os ímpares saem verdes
5: \text{verde} | o último é ímpar
5 \text{ e } 1 \text{ são vizinhos} | os dois verdes: **não dá**
6: \text{âmbar} | em um ciclo de 6, o último sai diferente do primeiro: **dá**
```

E o contrário? Se não há ciclo ímpar, pinte de verde quem está a distância **par** de um vértice $s$, e de âmbar quem está a distância **ímpar**. Se dois verdes fossem vizinhos, os caminhos até $s$ com essa aresta formariam um passeio fechado ímpar, e dentro dele haveria um ciclo ímpar. Contradição. $\blacksquare$

## Exemplos e não exemplos

| Bipartido | Não bipartido |
| --- | --- |
| Toda árvore | Triângulo |
| Ciclos pares | Ciclos ímpares |
| Hipercubos | $K_n$ com $n \ge 3$ |
| Tabuleiro (casas vizinhas) | Petersen |

## Quantas arestas cabem

Com $n$ vértices, o melhor é dividir ao meio: $\frac{n^2}{4}$ (arredondado para baixo).

```conta
Por que ao meio
a = \frac{n}{2} + x, \quad b = \frac{n}{2} - x | os dois lados somam $n$; $x$ é o desequilíbrio
a \cdot b | todas as ligações de um lado para o outro
= \left(\frac{n}{2}\right)^2 - x^2 | soma vezes diferença
\le \frac{n^2}{4} | o $x^2$ só tira: o máximo é com $x = 0$
n = 10: \; 5 \cdot 5 = 25 | contra $4 \cdot 6 = 24$ e $3 \cdot 7 = 21$
```

E mais: esse é o máximo de arestas de **qualquer** grafo sem triângulos. É o **teorema de Mantel**, de 1907.

```conta
A prova de Mantel
\deg(u) + \deg(v) \le n | se $u$ e $v$ são vizinhos, um vizinho em comum faria um triângulo
\text{soma} \le m \cdot n | some isso nas $m$ arestas
\text{soma} = \sum \deg(v)^2 | cada vértice entra uma vez por aresta dele: $\deg$ vezes $\deg$
\sum \deg(v)^2 \ge \frac{(2m)^2}{n} | a soma dos quadrados é mínima com todos iguais a $\frac{2m}{n}$
\frac{4m^2}{n} \le m \cdot n | junte as duas pontas
m \le \frac{n^2}{4} | multiplique por $n$ e divida por $4m$ $\blacksquare$
```

> [!atencao] Bipartido não é bipartido completo
>
> $K_{3,4}$ tem **todas** as ligações entre os lados. Um bipartido qualquer pode ter só algumas.

> [!sim] Onde aparece
>
> Alunos e cursos, vagas e candidatos, palavras e documentos, clientes e produtos. Sempre que há dois **tipos**.

## Treine

**1.** $C_{10}$ é bipartido? E $C_9$?

> [!resposta] Ver a resposta
>
> Em $C_{10}$, a posição 10 é par, âmbar, e a 1 é verde: **sim**.
>
> Em $C_9$, a 9 é ímpar, verde como a 1, e as duas são vizinhas: **não**.

**2.** Qual o máximo de arestas sem triângulo com 10 vértices?

> [!resposta] Ver a resposta
>
> $\frac{10^2}{4} = \frac{100}{4} =$ **25**, com 5 de cada lado.

**3.** O movimento do cavalo no xadrez dá um grafo bipartido?

> [!resposta] Ver a resposta
>
> Ele anda 2 em uma direção e 1 na outra: $2 + 1 = 3$ casas, e cada casa troca a cor.
>
> Três trocas são uma troca: **sim**, claras de um lado, escuras do outro.
