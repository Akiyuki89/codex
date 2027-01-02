> [!definicao]
>
> Em uma **rede social**, pessoas são vértices e amizades são arestas. **Mundo pequeno:** apesar de bilhões de vértices, a **distância** típica entre duas pessoas é de poucas arestas.

> [!analogia] O amigo do amigo do primo
>
> Você conhece alguém que conhece alguém que conhece o presidente. Parece exagero. Mas conte: 100 conhecidos, cada um com outros 100, já são 10 mil. Mais um passo, um milhão. Em cinco, dez bilhões: acabou a humanidade.

```figura
titulo: Um atalho encolhe a roda
plano: -4 4 -3.6 3.6
altura: igual
eixos: nenhum
passo: Cada um só conhece os vizinhos. De 0 até 5: cinco passos.
segmento neutro: 0.4 2.87 1.36 2.56
segmento neutro: 2.01 2.09 2.6 1.27
segmento neutro: 2.85 0.51 2.85 -0.51
segmento neutro: 2.6 -1.27 2.01 -2.09
segmento neutro: 1.36 -2.56 0.4 -2.87
segmento neutro: -0.4 -2.87 -1.36 -2.56
segmento neutro: -2.01 -2.09 -2.6 -1.27
segmento neutro: -2.85 -0.51 -2.85 0.51
segmento neutro: -2.6 1.27 -2.01 2.09
segmento neutro: -0.4 2.87 -1.36 2.56
disco ambar: 0 3 0.42 | 0
disco neutro: 1.76 2.43 0.42 | 1
disco neutro: 2.85 0.93 0.42 | 2
disco neutro: 2.85 -0.93 0.42 | 3
disco neutro: 1.76 -2.43 0.42 | 4
disco ambar: 0 -3 0.42 | 5
disco neutro: -1.76 -2.43 0.42 | 4
disco neutro: -2.85 -0.93 0.42 | 3
disco neutro: -2.85 0.93 0.42 | 2
disco neutro: -1.76 2.43 0.42 | 1
passo: Um atalho, e quem estava a 5 fica a 1.
segmento neutro: 0.4 2.87 1.36 2.56
segmento neutro: 2.01 2.09 2.6 1.27
segmento neutro: 2.85 0.51 2.85 -0.51
segmento neutro: 2.6 -1.27 2.01 -2.09
segmento neutro: 1.36 -2.56 0.4 -2.87
segmento neutro: -0.4 -2.87 -1.36 -2.56
segmento neutro: -2.01 -2.09 -2.6 -1.27
segmento neutro: -2.85 -0.51 -2.85 0.51
segmento neutro: -2.6 1.27 -2.01 2.09
segmento neutro: -0.4 2.87 -1.36 2.56
segmento verde: 0 2.58 0 -2.58
disco ambar: 0 3 0.42 | 0
disco neutro: 1.76 2.43 0.42 | 1
disco neutro: 2.85 0.93 0.42 | 2
disco neutro: 2.85 -0.93 0.42 | 3
disco neutro: 1.76 -2.43 0.42 | 2
disco verde: 0 -3 0.42 | 1
disco neutro: -1.76 -2.43 0.42 | 2
disco neutro: -2.85 -0.93 0.42 | 3
disco neutro: -2.85 0.93 0.42 | 2
disco neutro: -1.76 2.43 0.42 | 1
```

## A conta

Se cada pessoa traz $k$ novas, em $d$ passos você alcança $k^d$. Para cobrir $N$ pessoas:

$$
d \approx \frac{\log N}{\log k}
$$

```conta
De onde vem a fórmula
k^d = N | em $d$ passos, quantas pessoas
d \cdot \log k = \log N | tire o logaritmo: o expoente desce
d = \frac{\log N}{\log k} | divida
\log_{10} 100 = 2 | com $k = 100$
\log_{10}(8 \times 10^9) \approx 0{,}9 + 9 = 9{,}9 | com 8 bilhões
d \approx \frac{9{,}9}{2} \approx 5 | **cinco** passos
```

> [!atencao] Seus amigos se conhecem
>
> A conta supõe 100 pessoas **novas** a cada passo. Na vida real, os amigos dos seus amigos são, em boa parte, **os mesmos**. O que salva são os **atalhos**: o primo que mora fora, a colega que mudou de área.

## Mundo pequeno, a receita

Watts e Strogatz (1998) mostraram: pegue uma roda em que cada um conhece os vizinhos (muita panelinha, distâncias enormes). Troque **pouquíssimas** ligações por outras ao acaso. As panelinhas continuam, e as distâncias **despencam**. Um pouquinho de bagunça basta.

## As medições

- **1967:** Stanley Milgram mandou cartas de mão em mão nos Estados Unidos. As que chegaram fizeram, em média, uns **seis** passos. (A maioria não chegou.)
- **2011:** no Facebook, com 721 milhões de pessoas, a distância média foi **4,7**.

## O paradoxo da amizade

**Em média, os seus amigos têm mais amigos do que você.**

Quem tem muitos amigos aparece em **muitas** listas; quem tem poucos, em poucas. Ao olhar “um amigo”, você tem mais chance de cair em alguém popular.

Em uma estrela com 4 pontas: a média de amigos é $\frac{4 + 1 + 1 + 1 + 1}{5} = 1{,}6$. Mas o amigo de cada ponta é o centro, que tem 4. Quatro das cinco pessoas se acham impopulares.

```conta
E em uma rede qualquer?
\bar{d} = \frac{\sum \deg(v)}{n} | a média de amigos por pessoa
\sum \deg(v) \cdot \deg(v) | em todas as listas de amigos, $v$ aparece $\deg(v)$ vezes, e leva $\deg(v)$
\frac{\sum \deg(v)^2}{\sum \deg(v)} | a média de amigos **dos amigos**
\sum \deg(v)^2 \ge n \, \bar{d}^{\,2} | média dos quadrados é ao menos o quadrado da média
\frac{n\,\bar{d}^{\,2}}{n\,\bar{d}} = \bar{d} | logo, ela é **ao menos** a média comum
\frac{16 + 1 + 1 + 1 + 1}{8} = 2{,}5 | na estrela: $2{,}5$ contra $1{,}6$
```

> [!sim] Usar a favor
>
> Para vacinar com poucas doses, sorteie pessoas e vacine **um amigo** de cada. Você acerta os mais conectados sem precisar do mapa da rede.

## Os famosos

Em muitas redes, quase todos têm poucos vizinhos e **uns poucos** têm milhares. Quem chega se liga a quem já é conhecido, e o rico fica mais rico. Essas redes aguentam bem falhas ao **acaso**, mas caem se atacam os **famosos**.

> [!nao] Erdős e Bacon
>
> Matemáticos contam a distância até Paul Erdős, que escreveu artigos com mais de 500 colegas. Atores contam a distância até Kevin Bacon, por filmes em comum. É o mesmo grafo com outra roupa.

## Treine

**1.** Com 1.000 contatos novos por pessoa, quantos passos para 1 bilhão?

> [!resposta] Ver a resposta
>
> $1.000^d = 10^9$: $d = \frac{\log 10^9}{\log 10^3} = \frac{9}{3} =$ **3**

**2.** Em um grupo em que todos se conhecem, qual a distância máxima?

> [!resposta] Ver a resposta
>
> Todo par tem uma aresta direta: **1**

**3.** O paradoxo da amizade vale em uma roda, em que todos têm 2 amigos?

> [!resposta] Ver a resposta
>
> Média de amigos: 2. Média dos amigos dos amigos: $\frac{n \cdot 2^2}{n \cdot 2} = 2$.
>
> Dá **empate**: ele precisa de graus diferentes.
