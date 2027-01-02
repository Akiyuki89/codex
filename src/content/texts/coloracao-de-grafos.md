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

Ele nunca trava. Veja no grafo das mesas, começando pelo $c$, o de maior grau:

```conta
Cores 1, 2, 3, na ordem $c, a, b, d, e, f$
c = 1 | o primeiro pega a menor cor
a = 2 | vizinho de $c$: o 1 está proibido
b = 3 | vizinho de $a$ (2) e $c$ (1)
d = 2 | vizinho de $b$ (3) e $c$ (1): o 2 está livre
e = 3 | vizinho de $c$ (1) e $d$ (2)
f = 3 | vizinho de $a$ (2) e $c$ (1)
\{c\}, \; \{a, d\}, \; \{b, e, f\} | **três mesas**, sem barraco
```

E não dá com duas: $a$, $b$ e $c$ brigam entre si, e precisam de três mesas.

Um vértice com grau $d$ tem no máximo $d$ cores proibidas, então uma das $d + 1$ primeiras está livre. Logo, bastam

$$
\Delta + 1
$$

cores, em que $\Delta$ é o **maior grau**.

Na figura, $\Delta = 5$, e a garantia era de 6 cores. Saiu com 3: o limite é um teto, não uma previsão.

> [!atencao] A ordem importa muito
>
> O mesmo grafo pode sair com 2 cores em uma ordem e com 10 em outra. Um truque que ajuda: comece pelos vértices de **maior grau**.

```conta
Uma fila de 4: $a, b, c, d$
a = 1, \; b = 2, \; c = 1, \; d = 2 | na ordem da fila: **2 cores**
a = 1, \; d = 1 | agora comece pelas duas pontas: não são vizinhas
b = 2 | vizinho de $a$ (1)
c = 3 | vizinho de $b$ (2) e de $d$ (1): **3 cores**, no mesmo grafo
```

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
> O centro fica com a cor 1.
>
> As 9 pontas não se ligam entre si: todas com a cor 2. Total: **2**

**2.** O maior grau é 6. Quantas cores bastam com certeza?

> [!resposta] Ver a resposta
>
> No pior caso, os 6 vizinhos têm 6 cores diferentes.
>
> Sobra a sétima: $6 + 1 =$ **7**

**3.** Um torneio com 6 times, todos contra todos. Quantas rodadas?

> [!resposta] Ver a resposta
>
> São $\frac{6 \cdot 5}{2} = 15$ jogos, e cabem $\frac{6}{2} = 3$ por rodada: pelo menos $\frac{15}{3} = 5$.
>
> E 5 bastam: 12, 34, 56
>
> 13, 25, 46
>
> 14, 26, 35
>
> 15, 24, 36
>
> 16, 23, 45.
>
> **5**
