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

```conta
Por que são $n - 2$ triângulos
n \to n - 1 | cada orelha cortada tira **um** vértice e dá **um** triângulo
n \to n - 1 \to \cdots \to 3 | pare quando sobrar um triângulo
n - 3 \text{ cortes} | para descer de $n$ a 3
(n - 3) + 1 = n - 2 | os cortados, mais o que sobrou
n = 7: \quad 4 + 1 = 5 | um heptágono dá cinco triângulos
```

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

```conta
Com um L de seis lados
(6 - 2) \cdot 180° = 720° | a soma prevista
5 \cdot 90° = 450° | os cinco cantos comuns do L
1 \cdot 270° = 270° | o canto que entra, medido por dentro
450° + 270° = 720° | **igual**
```

## Vigiar o museu

**Quantas câmeras fixas, que enxergam em todas as direções, bastam para ver um salão de $n$ paredes?** A resposta: $\left\lfloor \frac{n}{3} \right\rfloor$.

A prova é uma joia. Triangule. Pinte os cantos com **três cores**, de modo que cada triângulo tenha as três (sempre dá). Escolha a cor que apareceu **menos**: no máximo um terço dos cantos. Câmeras neles veem todos os triângulos. Fim.

```conta
A conta da cor mais rara
a + b + c = n | quantos cantos de cada cor
\text{se as três fossem maiores que } \tfrac{n}{3} | suponha o contrário
a + b + c > \tfrac{n}{3} + \tfrac{n}{3} + \tfrac{n}{3} = n | passaria do total: impossível
\text{a menor} \leq \tfrac{n}{3} | e, como é número inteiro, $\left\lfloor \frac{n}{3} \right\rfloor$
n = 12: \quad \tfrac{12}{3} = 4 | quatro câmeras
```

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
> $n - 2 = 15 - 2 = 13$.
>
> São 12 orelhas cortadas e o triângulo que sobra.

**2.** Soma dos ângulos internos de um heptágono qualquer.

> [!resposta] Ver a resposta
>
> Heptágono: $n = 7$, que dá $7 - 2 = 5$ triângulos.
>
> $5 \cdot 180° = 900°$.

**3.** Câmeras para uma sala de 20 paredes, no pior caso?

> [!resposta] Ver a resposta
>
> $\frac{20}{3} \approx 6,67$.
>
> Arredonde para **baixo**: $6$.
