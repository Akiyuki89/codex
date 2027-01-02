> [!definicao]
>
> Árvore é o grafo **mais econômico** que ainda liga todos. Daí saem as contas ($n - 1$), os métodos (cortar ciclos) e os usos (decidir, buscar, comprimir).

> [!analogia] O canivete
>
> Uma só ideia, muitas lâminas: organizar pastas, ligar cidades, comprimir fotos, vencer no palito. É sempre a mesma coisa sem voltas.

```figura
titulo: O pedido e a árvore
plano: 0 10 0 5.4
altura: 230
eixos: nenhum
retangulo verde: 0.3 4.05 4.4 1.05 | ligar tudo barato
retangulo ambar: 0.3 2.8 4.4 1.05 | encurtar textos
retangulo lilas: 0.3 1.55 4.4 1.05 | perguntar pouco
retangulo erro: 0.3 0.3 4.4 1.05 | ganhar o jogo
texto verde: 7.3 4.57 | Kruskal ou Prim
texto ambar: 7.3 3.32 | Huffman
texto lilas: 7.3 2.07 | decisão
texto erro: 7.3 0.82 | minimax
```

## Contas

| Árvore | Fato |
| --- | --- |
| Qualquer, $n$ vértices | $n - 1$ arestas |
| Floresta com $c$ pedaços | $n - c$ arestas |
| Folhas ($n \ge 2$) | ao menos 2 |
| $m$-ária cheia, $i$ internos | $n = mi + 1$ |
| Binária cheia | folhas $= i + 1$ |
| Binária, altura $h$ | $n \le 2^{h+1} - 1$ |
| Nível $k$ da binária | até $2^k$ |

## Contar árvores

| O quê | Quantas |
| --- | --- |
| Com $n$ nomes | $n^{n-2}$ |
| Formas binárias com $n$ vértices | Catalan: 1, 2, 5, 14, 42 |
| Geradoras de um ciclo $C_n$ | $n$ |

## Percorrer

| Ordem | Regra |
| --- | --- |
| Pré | pai, esquerda, direita |
| Em ordem | esquerda, pai, direita |
| Pós | esquerda, direita, pai |
| Níveis | andar por andar |

## Árvore mínima

- **Corte:** a mais barata entre dois lados **entra**.
- **Ciclo:** a mais cara de um ciclo **sai**.
- **Kruskal:** a mais barata do grafo, sem fechar ciclo.
- **Prim:** a mais barata que sai do grupo.

## Decidir

Com $k$ perguntas de $r$ respostas, separam-se até $r^k$ casos:

$$
k \ge \log_r N
$$

> [!atencao] Os três tropeços
>
> Confundir a árvore **mínima** com a dos **menores caminhos**. Achar que altura baixa vem de graça (precisa de equilíbrio). Contar árvores com nomes e sem nomes como se fosse a mesma coisa.

## Treine

**1.** Uma floresta tem 20 vértices e 16 arestas. Quantos pedaços?

> [!resposta] Ver a resposta
>
> Floresta: arestas $= n - c$.
>
> $16 = 20 - c$, então $c =$ **4**

**2.** Quantas perguntas de sim ou não separam 500 casos?

> [!resposta] Ver a resposta
>
> $2^8 = 256 < 500 \le 512 = 2^9$: **9**

**3.** Quantas árvores com 4 vértices nomeados?

> [!resposta] Ver a resposta
>
> Cayley: $n^{n-2} = 4^{4-2} = 4^2 =$ **16**
