> [!definicao]
>
> **Triangular** um polígono é cortá-lo em triângulos usando só **diagonais** entre os vértices. Todo polígono simples (sem cruzamentos nem buracos) de $n$ lados tem triangulação, sempre com

$$
n - 2 \text{ triângulos}
$$

> [!analogia] Cortar orelhas
>
> Pegue um polígono de papel todo torto. Procure uma **ponta** que dê para cortar com uma tesourada reta entre os vizinhos, sem estragar o resto. Corte. O que sobrou tem uma ponta a menos. Repita. No fim, resta um triângulo na mão, e os outros estão na mesa.

```figura
titulo: Uma tesourada de cada vez
plano: -0.6 8.6 -0.6 6.6
altura: igual
eixos: nenhum
passo: Seis lados. Procure uma orelha.
poligono neutro: 0 0 8 0.5 7 5 4 2.5 3 6 0.5 5
passo: Primeira orelha.
poligono neutro: 0 0 8 0.5 7 5 4 2.5 3 6 0.5 5
poligono verde: 8 0.5 7 5 4 2.5
passo: Segunda.
poligono neutro: 0 0 8 0.5 7 5 4 2.5 3 6 0.5 5
poligono verde: 8 0.5 7 5 4 2.5
poligono lilas: 0 0 8 0.5 4 2.5
passo: Terceira. O que sobra já é triângulo: 6 − 2 = 4.
poligono neutro: 0 0 8 0.5 7 5 4 2.5 3 6 0.5 5
poligono verde: 8 0.5 7 5 4 2.5
poligono lilas: 0 0 8 0.5 4 2.5
poligono ambar: 4 2.5 3 6 0.5 5
poligono erro: 0 0 4 2.5 0.5 5
```

## O que é uma orelha

Três vértices seguidos $A, B, C$ formam uma orelha se

### 1. B é ponta, não reentrância

$\operatorname{ori}(A, B, C) > 0$, com a borda no sentido anti-horário

### 2. Ninguém está dentro

nenhum outro vértice no triângulo $ABC$

Está provado que todo polígono com mais de 3 lados tem **pelo menos duas** orelhas. O método nunca trava.

> [!nao] Só a primeira condição não basta
>
> Em uma forma de ferradura, a ponta pode “cortar” por cima de outro pedaço do polígono. O segundo teste é o que evita.

## Convexo, é um leque

Sem reentrâncias, escolha um vértice e ligue-o a todos: $n - 2$ triângulos na hora. É o que se faz com o quadrado: uma diagonal, dois triângulos.

## Os ângulos

Cada triângulo tem 180°. Então a soma dos ângulos internos de **qualquer** polígono simples de $n$ lados é

$$
(n - 2) \cdot 180°
$$

mesmo torto. A fórmula da escola só vale porque todo polígono se triangula.

## Vigiar o museu

**Quantas câmeras fixas, que enxergam em todas as direções, bastam para ver um salão de $n$ paredes?** A resposta: $\left\lfloor \frac{n}{3} \right\rfloor$.

A prova é uma joia. Triangule. Pinte os cantos com **três cores**, de modo que cada triângulo tenha as três (sempre dá). Escolha a cor que apareceu **menos**: no máximo um terço dos cantos. Câmeras neles veem todos os triângulos. Fim.

**Salão de 12 paredes:** 4 câmeras bastam. Alguns salões em forma de pente precisam mesmo das 4.

## Por que tudo é triângulo

Três pontos estão **sempre** em um plano. Quatro, nem sempre. Um triângulo não tem como ser torto, nem côncavo, e as [baricêntricas](/conceitos/coordenadas-baricentricas) espalham a cor por ele sem ambiguidade. Por isso a placa de vídeo só faz isso, e o programa entrega tudo já cortado.

> [!sim] A qualidade importa
>
> Há muitas maneiras de cortar, e as que dão triângulos fininhos e compridos estragam sombras e simulações. Quando se quer os mais “gordinhos” possíveis, usa-se [Delaunay](/conceitos/triangulacao-de-delaunay).

> [!atencao] Quantas maneiras?
>
> Um polígono convexo de $n + 2$ lados tem um número de **Catalan** de triangulações: 1, 2, 5, 14, 42… O hexágono, 14. O de 20 lados, 477 milhões.

## Treine

**1.** Quantos triângulos em um polígono de 15 lados?

> [!resposta] Ver a resposta
>
> $13$.

**2.** Soma dos ângulos internos de um heptágono qualquer.

> [!resposta] Ver a resposta
>
> $5 \cdot 180° = 900°$.

**3.** Câmeras para uma sala de 20 paredes, no pior caso?

> [!resposta] Ver a resposta
>
> $6$.
