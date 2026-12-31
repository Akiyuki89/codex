> [!definicao]
>
> Uma **coloração** (própria) dá uma **cor** a cada vértice de modo que **vizinhos tenham cores diferentes**. Se usa no máximo $k$ cores, é uma **$k$-coloração**.

> [!analogia] Mesas do casamento
>
> Tia Lu não fala com tio Zé, que não fala com a prima Bel. Ligue quem **não pode** ficar junto. Cada cor é uma mesa. Pintar sem conflito é montar as mesas sem barraco. E quanto menos cores, menos mesas para pagar.

```figura
titulo: Aresta é briga, cor é mesa
plano: -0.75 5.95 -0.35 4.75
altura: igual
eixos: nenhum
passo: Quem não pode ficar com quem.
segmento neutro: 0.42 3.16 2.18 3.84
segmento neutro: 0.4 2.79 2.2 1.81
segmento neutro: 2.6 3.55 2.6 2.05
segmento neutro: 3.02 3.84 4.78 3.16
segmento neutro: 3 1.81 4.8 2.79
segmento neutro: 3.01 1.41 4.79 0.59
segmento neutro: 5.2 2.55 5.2 0.85
segmento neutro: 0 2.55 0 0.85
segmento neutro: 2.19 1.41 0.41 0.59
disco neutro: 0 3 0.45 | a
disco neutro: 2.6 4 0.45 | b
disco neutro: 2.6 1.6 0.45 | c
disco neutro: 5.2 3 0.45 | d
disco neutro: 5.2 0.4 0.45 | e
disco neutro: 0 0.4 0.45 | f
passo: O do meio briga com todos: mesa só dele.
segmento neutro: 0.42 3.16 2.18 3.84
segmento neutro: 0.4 2.79 2.2 1.81
segmento neutro: 2.6 3.55 2.6 2.05
segmento neutro: 3.02 3.84 4.78 3.16
segmento neutro: 3 1.81 4.8 2.79
segmento neutro: 3.01 1.41 4.79 0.59
segmento neutro: 5.2 2.55 5.2 0.85
segmento neutro: 0 2.55 0 0.85
segmento neutro: 2.19 1.41 0.41 0.59
disco neutro: 0 3 0.45 | a
disco neutro: 2.6 4 0.45 | b
disco ambar: 2.6 1.6 0.45 | c
disco neutro: 5.2 3 0.45 | d
disco neutro: 5.2 0.4 0.45 | e
disco neutro: 0 0.4 0.45 | f
passo: Os outros se dividem em duas. Três mesas.
segmento neutro: 0.42 3.16 2.18 3.84
segmento neutro: 0.4 2.79 2.2 1.81
segmento neutro: 2.6 3.55 2.6 2.05
segmento neutro: 3.02 3.84 4.78 3.16
segmento neutro: 3 1.81 4.8 2.79
segmento neutro: 3.01 1.41 4.79 0.59
segmento neutro: 5.2 2.55 5.2 0.85
segmento neutro: 0 2.55 0 0.85
segmento neutro: 2.19 1.41 0.41 0.59
disco verde: 0 3 0.45 | a
disco lilas: 2.6 4 0.45 | b
disco ambar: 2.6 1.6 0.45 | c
disco verde: 5.2 3 0.45 | d
disco lilas: 5.2 0.4 0.45 | e
disco lilas: 0 0.4 0.45 | f
```

## O método guloso

### 1. Ponha os vértices em uma ordem

qualquer uma

### 2. Vá um por um

dê a cada um a **menor** cor que nenhum vizinho já usou

Ele nunca trava. Um vértice com grau $d$ tem no máximo $d$ cores proibidas, então uma das $d + 1$ primeiras está livre. Logo, bastam

$$
\Delta + 1
$$

cores, em que $\Delta$ é o **maior grau**.

> [!atencao] A ordem importa muito
>
> O mesmo grafo pode sair com 2 cores em uma ordem e com 10 em outra. Um truque que ajuda: comece pelos vértices de **maior grau**.

## Quando se precisa mesmo de $\Delta + 1$?

**Teorema de Brooks:** em um grafo conexo, só em dois casos: o **completo** $K_n$ e o **ciclo ímpar**. Em todos os outros, $\Delta$ cores bastam.

## O que é aresta, o que é cor

| Problema | Aresta | Cor |
| --- | --- | --- |
| Provas | aluno em comum | horário |
| Rádios | sinal que se mistura | frequência |
| Mapas | fronteira | tinta |
| Voos | mesmo momento | portão |
| Produtos químicos | reação perigosa | armário |

O padrão: **aresta = não podem ficar juntos; cor = grupo**.

## Colorir arestas

Também dá para pintar as **arestas**, sem repetir cor no mesmo vértice. É como montar as rodadas de um torneio: cada cor é uma rodada, e ninguém joga duas vezes na mesma. O **teorema de Vizing** diz que bastam $\Delta$ ou $\Delta + 1$ cores.

> [!nao] O nome da cor não importa
>
> Trocar verde por âmbar no desenho inteiro dá outra coloração, mas a mesma divisão em grupos. As cores são só etiquetas: 1, 2, 3.

## Treine

**1.** Quantas cores para uma estrela com 9 pontas?

> [!resposta] Ver a resposta
>
> **2**: o centro e as pontas.

**2.** O maior grau é 6. Quantas cores bastam com certeza?

> [!resposta] Ver a resposta
>
> **7**

**3.** Um torneio com 6 times, todos contra todos. Quantas rodadas?

> [!resposta] Ver a resposta
>
> 15 jogos, 3 por rodada: **5**
