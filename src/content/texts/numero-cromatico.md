> [!definicao]
>
> O **número cromático** $\chi(G)$ (lê-se “qui de G”) é o **menor** número de cores de uma coloração própria de $G$.

> [!analogia] Quantos armários comprar?
>
> Alguns produtos explodem se ficam juntos. Um armário para cada produto resolve, e custa caro. Um armário para todos sai barato, e explode. O número cromático é o orçamento **mínimo** sem explosão.

```figura
titulo: Ciclo de 5: duas cores não bastam
plano: -3.6 3.6 -3.18 3.75
altura: igual
eixos: nenhum
passo: Com duas cores, o último trava.
segmento neutro: 0.49 2.65 2.36 1.28
segmento neutro: 2.66 0.36 1.95 -1.86
segmento neutro: 1.16 -2.43 -1.16 -2.43
segmento neutro: -1.95 -1.86 -2.66 0.36
segmento neutro: -0.49 2.65 -2.36 1.28
disco verde: 0 3 0.6 | a
disco ambar: 2.85 0.93 0.6 | b
disco verde: 1.76 -2.43 0.6 | c
disco ambar: -1.76 -2.43 0.6 | d
disco erro: -2.85 0.93 0.6 | ?
passo: Com três, sai. Então são exatamente 3.
segmento neutro: 0.49 2.65 2.36 1.28
segmento neutro: 2.66 0.36 1.95 -1.86
segmento neutro: 1.16 -2.43 -1.16 -2.43
segmento neutro: -1.95 -1.86 -2.66 0.36
segmento neutro: -0.49 2.65 -2.36 1.28
disco verde: 0 3 0.6 | a
disco ambar: 2.85 0.93 0.6 | b
disco verde: 1.76 -2.43 0.6 | c
disco ambar: -1.76 -2.43 0.6 | d
disco lilas: -2.85 0.93 0.6 | e
```

## Uma prova de dois lados

Para afirmar $\chi(G) = 3$, são precisas **duas** coisas:

1. **Mostrar** uma coloração com 3 cores. Isso dá $\chi \le 3$.
2. **Provar** que 2 não bastam. Isso dá $\chi \ge 3$.

Muita gente faz só a primeira.

## Encurralar

- **Por baixo:** se há um **clique** de tamanho $k$ (um grupo em que todos se ligam), são necessárias ao menos $k$ cores.
- **Por cima:** $\chi \le \Delta + 1$, pelo método guloso.

## A tabela

| Grafo | $\chi$ |
| --- | --- |
| sem arestas | 1 |
| bipartido (com arestas) | 2 |
| ciclo ímpar | 3 |
| $K_n$ | $n$ |
| Petersen | 3 |
| roda com aro ímpar | 4 |

> [!atencao] Sem clique grande não quer dizer poucas cores
>
> $C_5$ não tem triângulo e pede 3 cores. Existem grafos **sem nenhum triângulo** que pedem 100 cores, ou quantas você quiser (Mycielski, 1955). O conflito pode estar espalhado, sem se ver de perto.

## De quantos jeitos?

O **polinômio cromático** $P(G, k)$ conta as colorações com $k$ cores disponíveis. Em um caminho com 3 vértices: o primeiro tem $k$ opções, cada seguinte tem $k - 1$:

$$
P = k(k - 1)^2
$$

Em $K_3$: $k(k-1)(k-2)$. Com $k = 2$, dá **zero**: duas cores não bastam para o triângulo. O número cromático é o primeiro $k$ em que $P$ deixa de ser zero.

> [!nao] Difícil de verdade
>
> Saber se dá com **2** cores é rápido. Com **3**, já não se conhece método rápido que sempre funcione. De 2 para 3, o problema muda de mundo.

> [!sim] Na prática
>
> Programas acham uma coloração boa com o guloso, um clique grande para o limite de baixo, e só brigam pelo meio quando os dois não se encontram.

## Treine

**1.** Qual o $\chi$ de uma árvore com 20 vértices?

> [!resposta] Ver a resposta
>
> **2**

**2.** Um grafo tem um clique de 5 e maior grau 7. O que se sabe de $\chi$?

> [!resposta] Ver a resposta
>
> $5 \le \chi \le 8$ (por Brooks, no máximo **7**, se for conexo).

**3.** Quantas colorações de $K_3$ com 5 cores?

> [!resposta] Ver a resposta
>
> $5 \cdot 4 \cdot 3 = 60$
