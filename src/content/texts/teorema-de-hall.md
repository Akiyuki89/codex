> [!definicao]
>
> **Teorema de Hall (1935):** em um grafo bipartido com lados $X$ e $Y$, dá para dar um par diferente a **todos** de $X$ se, e somente se, para **todo** grupo $S \subseteq X$, as opções dele, $N(S)$, são ao menos $|S|$. Ou seja, $|N(S)| \ge |S|$.

> [!analogia] Três amigos e duas pizzas
>
> Ana, Beto e Caio só comem marguerita ou calabresa, e só há **uma** de cada. Não adianta conversar, trocar, sortear: três pessoas, duas opções. **Alguém** fica sem. Hall diz algo surpreendente: se não existe nenhum grupo assim, então **todos** conseguem.

```figura
titulo: O grupo apertado
plano: -0.75 5.15 -0.75 4.95
altura: igual
eixos: nenhum
passo: Quatro pessoas, quatro vagas. Dá?
segmento neutro: 0.42 4.2 3.98 4.2
segmento neutro: 0.4 4.07 4 2.93
segmento neutro: 0.4 2.93 4 4.07
segmento neutro: 0.42 2.8 3.98 2.8
segmento neutro: 0.35 1.63 4.05 3.97
segmento neutro: 0.4 1.53 4 2.67
segmento neutro: 0.35 0.23 4.05 2.57
segmento neutro: 0.4 0.13 4 1.27
segmento neutro: 0.42 0 3.98 0
disco neutro: 0 4.2 0.42 | A
disco neutro: 0 2.8 0.42 | B
disco neutro: 0 1.4 0.42 | C
disco neutro: 0 0 0.42 | D
disco neutro: 4.4 4.2 0.42 | x
disco neutro: 4.4 2.8 0.42 | y
disco neutro: 4.4 1.4 0.42 | z
disco neutro: 4.4 0 0.42 | w
passo: A, B e C só querem x ou y. Três para dois: não dá.
segmento ambar: 0.42 4.2 3.98 4.2
segmento ambar: 0.4 4.07 4 2.93
segmento ambar: 0.4 2.93 4 4.07
segmento ambar: 0.42 2.8 3.98 2.8
segmento ambar: 0.35 1.63 4.05 3.97
segmento ambar: 0.4 1.53 4 2.67
segmento neutro: 0.35 0.23 4.05 2.57
segmento neutro: 0.4 0.13 4 1.27
segmento neutro: 0.42 0 3.98 0
disco erro: 0 4.2 0.42 | A
disco erro: 0 2.8 0.42 | B
disco erro: 0 1.4 0.42 | C
disco neutro: 0 0 0.42 | D
disco ambar: 4.4 4.2 0.42 | x
disco ambar: 4.4 2.8 0.42 | y
disco neutro: 4.4 1.4 0.42 | z
disco neutro: 4.4 0 0.42 | w
passo: Se C também topasse z, daria.
segmento verde: 0.42 4.2 3.98 4.2
segmento neutro: 0.4 4.07 4 2.93
segmento neutro: 0.4 2.93 4 4.07
segmento verde: 0.42 2.8 3.98 2.8
segmento neutro: 0.35 1.63 4.05 3.97
segmento neutro: 0.4 1.53 4 2.67
segmento neutro: 0.35 0.23 4.05 2.57
segmento neutro: 0.4 0.13 4 1.27
segmento verde: 0.42 0 3.98 0
segmento lilas: 0.42 1.4 3.98 1.4
disco verde: 0 4.2 0.42 | A
disco verde: 0 2.8 0.42 | B
disco verde: 0 1.4 0.42 | C
disco verde: 0 0 0.42 | D
disco verde: 4.4 4.2 0.42 | x
disco verde: 4.4 2.8 0.42 | y
disco verde: 4.4 1.4 0.42 | z
disco verde: 4.4 0 0.42 | w
```

## Um lado é óbvio

Se um grupo de 3 só tem 2 opções, falta para alguém. É a [casa dos pombos](/conceitos/principio-da-casa-dos-pombos).

## O outro lado é a mágica

**Se nenhum grupo tem esse problema, todos conseguem.** Por que não haveria outro obstáculo, mais escondido? Suponha que o melhor emparelhamento deixou alguém, o $a$, de fora. Ande a partir de $a$ alternando “opção” e “par atual dela”. Se você chega a uma opção livre, é um [caminho aumentante](/conceitos/emparelhamento-em-grafos), e dava para melhorar. Se não chega nunca, junte as pessoas visitadas: todas as opções delas já têm dono **dentro** do grupo, e o $a$ sobra. Então o grupo tem uma opção a menos que gente. Contradição. $\blacksquare$

## O caso que sempre dá

**Se todo mundo, dos dois lados, tem exatamente $k \ge 1$ opções, há emparelhamento perfeito.**

De um grupo $S$ saem $k|S|$ arestas. Elas chegam em $N(S)$, que aguenta no máximo $k|N(S)|$. Então $|N(S)| \ge |S|$.

## Um truque de baralho

Distribua as 52 cartas em **13 montes de 4**. Sempre é possível tirar **uma carta de cada monte** e ter todos os valores: ás, 2, 3… rei. Montes de um lado, valores do outro: cada $k$ montes têm $4k$ cartas, e portanto ao menos $k$ valores diferentes. Hall garante o resto.

> [!atencao] Verificar todos os grupos?
>
> Com 30 pessoas, são um bilhão de grupos. Hall é ótimo para **provar**; para **achar** as duplas, use caminhos aumentantes. Se não der, eles mostram o grupo culpado.

> [!sim] Use para dizer não
>
> Se alguém insiste que dá, mostre o grupo: “estes 4 projetos só podem ser feitos por estas 3 pessoas”. Fim da reunião.

## Treine

**1.** 5 candidatos, cada um apto a exatamente 2 de 5 vagas, e cada vaga com 2 aptos. Dá para empregar todos?

> [!resposta] Ver a resposta
>
> **Sim**: é o caso com $k = 2$.

**2.** A aceita {1, 2}, B aceita {2}, C aceita {1}. Todos conseguem?

> [!resposta] Ver a resposta
>
> Os três só têm {1, 2}: **não**.

**3.** E se A aceitar também 3?

> [!resposta] Ver a resposta
>
> **Sim**: B com 2, C com 1, A com 3.
