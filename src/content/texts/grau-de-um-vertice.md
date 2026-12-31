> [!definicao]
>
> O **grau** de um vértice $v$, escrito $\deg(v)$, é o número de arestas que tocam $v$. Em um grafo simples, é o número de **vizinhos**.

> [!analogia] Contatos na agenda
>
> O grau é quantos contatos cada pessoa tem. A tia que organiza tudo tem grau 200. O vizinho que mudou ontem tem grau 0. Você não sabe nada sobre **quem** são os contatos, e mesmo assim já sabe com quem falar para espalhar uma notícia.

```figura
titulo: O número de ligações de cada um
plano: -0.75 7.15 -0.15 4.75
altura: igual
eixos: nenhum
segmento neutro: 0.34 2.65 1.86 3.75
segmento neutro: 0.34 2.15 1.86 1.05
segmento neutro: 2.2 3.58 2.2 1.22
segmento neutro: 2.54 3.75 4.06 2.65
segmento neutro: 2.54 1.05 4.06 2.15
segmento neutro: 4.82 2.4 5.98 2.4
disco verde: 0 2.4 0.42 | 2
disco verde: 2.2 4 0.42 | 3
disco verde: 2.2 0.8 0.42 | 3
disco ambar: 4.4 2.4 0.42 | 3
disco lilas: 6.4 2.4 0.42 | 1
disco erro: 6.4 0.6 0.42 | 0
```

O de grau **0** é **isolado**. O de grau **1** é uma **folha**.

## Os extremos

O maior grau se escreve $\Delta$ (delta), e o menor, $\delta$. Em um grafo simples com $n$ vértices:

$$
0 \le \delta \le \Delta \le n - 1
$$

Ninguém tem mais vizinhos do que gente disponível.

## Regular

Se todos têm grau $k$, o grafo é **$k$-regular**. Um ciclo é 2-regular. O cubo, com 8 pontas, é 3-regular: de cada ponta saem três quinas.

## Sempre há um empate

**Em qualquer grafo simples com 2 ou mais vértices, dois deles têm o mesmo grau.**

Os graus possíveis são $0, 1, \dots, n - 1$: são $n$ opções. Mas 0 e $n - 1$ não aparecem **juntos**: se alguém conhece todo mundo, ninguém é isolado. Sobram $n - 1$ opções para $n$ vértices. [Casa dos pombos](/conceitos/principio-da-casa-dos-pombos): alguém repete. $\blacksquare$

Em toda festa, há duas pessoas com o mesmo número de conhecidos na festa.

## Sequência de graus

Liste os graus em ordem: no desenho, $(3, 3, 3, 2, 1, 0)$. A soma é 12, e há 6 arestas. Coincidência? Veja o [teorema do aperto de mãos](/conceitos/teorema-do-aperto-de-maos).

> [!atencao] Mesma sequência, grafos diferentes
>
> Um ciclo de 6 e dois triângulos separados têm a mesma sequência, $(2, 2, 2, 2, 2, 2)$. A lista de graus é uma pista, não uma identidade.

> [!sim] Com setas
>
> Em grafos dirigidos, há dois graus: o de **entrada** (quantas setas chegam) e o de **saída** (quantas partem). Seguidores e seguidos.

## Treine

**1.** Qual o grau de cada vértice de um octógono?

> [!resposta] Ver a resposta
>
> **2**

**2.** Um grafo simples de 7 vértices pode ter um vértice de grau 7?

> [!resposta] Ver a resposta
>
> **Não**: o máximo é 6.

**3.** Pode haver graus $(3, 2, 1, 0)$ em um grafo simples de 4 vértices?

> [!resposta] Ver a resposta
>
> **Não**: quem tem grau 3 se liga a todos, inclusive ao de grau 0.
