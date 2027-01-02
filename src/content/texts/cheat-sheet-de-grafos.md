> [!definicao]
>
> Quase todo problema de grafos é uma de cinco perguntas: **ligar**, **andar**, **pintar**, **emparelhar** ou **fluir**.

> [!analogia] A caixa de ferramentas
>
> Martelo, chave, serra, trena. O bom marceneiro não tem mais força: ele olha a peça e sabe qual pegar.

```figura
titulo: Qual é a sua pergunta?
plano: 0 10 0 6.6
altura: 270
eixos: nenhum
retangulo verde: 0.3 5.3 4.4 1.05 | rota mais curta
retangulo ambar: 0.3 4.05 4.4 1.05 | ligar tudo barato
retangulo lilas: 0.3 2.8 4.4 1.05 | evitar conflitos
retangulo erro: 0.3 1.55 4.4 1.05 | formar duplas
retangulo neutro: 0.3 0.3 4.4 1.05 | passar o máximo
texto verde: 7.3 5.82 | Dijkstra
texto ambar: 7.3 4.57 | árvore mínima
texto lilas: 7.3 3.32 | coloração
texto erro: 7.3 2.07 | emparelhamento
texto neutro: 7.3 0.82 | fluxo
```

## Números que valem sempre

| Fato | Fórmula |
| --- | --- |
| Soma dos graus | $2m$ |
| Máximo de arestas | $\frac{n(n-1)}{2}$ |
| Conexo | $m \ge n - 1$ |
| Árvore | conexo e $m = n - 1$ |
| Planar conexo | $n - m + F = 2$ |
| Planar simples ($n \ge 3$) | $m \le 3n - 6$ |
| Sem triângulos | $m \le \frac{n^2}{4}$ |

($n$ vértices, $m$ arestas, $F$ faces.)

## Andar

| Nome | Regra |
| --- | --- |
| Passeio | vale tudo |
| Trilha | não repete aresta |
| Caminho | não repete vértice |
| Euler | todas as arestas, uma vez |
| Hamilton | todos os vértices, uma vez |

**Euler existe** (conexo): 0 ímpares para voltar, 2 ímpares para não voltar.

## Pintar

- Bipartido $\iff$ 2 cores $\iff$ sem ciclo ímpar.
- Clique $\le \chi \le \Delta + 1$.
- Planar: $\chi \le 4$.

## Emparelhar e fluir

- Máximo $\iff$ sem caminho aumentante (Berge).
- Todos com par $\iff$ $|N(S)| \ge |S|$ (Hall).
- Fluxo máximo $=$ corte mínimo.
- Com preferências: Gale e Shapley.

## Fácil ou difícil?

| Fácil | Difícil |
| --- | --- |
| Euler | Hamilton |
| menor caminho | maior caminho |
| 2 cores | 3 cores |
| emparelhamento | maior clique |
| árvore mínima | caixeiro-viajante |

> [!atencao] Os três tropeços
>
> Achar que cruzamento é vértice. Usar Dijkstra com peso negativo. Dizer “não é planar” porque **um** desenho cruzou.

## Treine

**1.** Distribuir frequências de rádio sem interferência é qual problema?

> [!resposta] Ver a resposta
>
> Antenas são vértices, interferência é aresta, frequência é cor.
>
> **Coloração**.

**2.** Varrer todas as ruas uma vez é qual?

> [!resposta] Ver a resposta
>
> Ruas são arestas, e a pergunta é passar por **todas as arestas** uma vez.
>
> **Euler**.

**3.** 8 vértices, 13 arestas, planar e conexo. Quantas faces?

> [!resposta] Ver a resposta
>
> $n - m + F = 2$: $8 - 13 + F = 2$
>
> $F = 2 - 8 + 13 =$ **7**
