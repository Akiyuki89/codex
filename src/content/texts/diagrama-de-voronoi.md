> [!definicao]
>
> Dado um conjunto de pontos (os **sítios**), a **célula de Voronoi** de um sítio é o conjunto dos lugares que estão **mais perto dele** do que de qualquer outro.

> [!analogia] As padarias do bairro
>
> Cada um vai à padaria mais próxima. Pinte cada casa com a cor da sua padaria. O mapa se divide em manchas de borda reta: na borda, você está à **mesma** distância de duas. Abriu uma nova? Ela rouba um pedaço das vizinhas, e só delas.

```figura
titulo: O território de cada um
plano: -0.4 10.4 -0.4 6.8
altura: igual
eixos: nenhum
passo: Seis padarias.
ponto neutro: 1.6 1.3
ponto neutro: 5 1.1
ponto neutro: 8.6 1.9
ponto neutro: 2.4 4.9
ponto neutro: 5.6 3.9
ponto neutro: 8.3 5.3
passo: Entre duas, a fronteira é a mediatriz.
ponto neutro: 1.6 1.3
ponto neutro: 5 1.1
ponto neutro: 8.6 1.9
ponto neutro: 2.4 4.9
ponto neutro: 5.6 3.9
ponto neutro: 8.3 5.3
segmento neutro: 1.6 1.3 5 1.1
segmento ambar: 3.229 0 3.606 6.4
passo: Todas juntas: o diagrama.
poligono verde: 0 0 3.229 0 3.394 2.79 0 3.544
poligono lilas: 3.229 0 7.133 0 6.642 2.212 3.525 2.88 3.394 2.79
poligono ambar: 7.133 0 10 0 10 3.737 7.511 3.517 6.642 2.212
poligono ambar: 4.625 6.4 0 6.4 0 3.544 3.394 2.79 3.525 2.88
poligono verde: 6.017 6.4 4.625 6.4 3.525 2.88 6.642 2.212 7.511 3.517
poligono lilas: 10 3.737 10 6.4 6.017 6.4 7.511 3.517
ponto neutro: 1.6 1.3
ponto neutro: 5 1.1
ponto neutro: 8.6 1.9
ponto neutro: 2.4 4.9
ponto neutro: 5.6 3.9
ponto neutro: 8.3 5.3
```

## Montar na mão

### 1. Dois sítios

a [mediatriz](/conceitos/mediatriz-e-bissetriz) entre eles

### 2. Três

três mediatrizes, que se encontram no **circuncentro**

### 3. Cada célula

é a interseção dos [semiplanos](/conceitos/semiplanos) “mais perto de mim que de você”, um para cada vizinho

Interseção de semiplanos: por isso toda célula é **convexa**. As dos sítios de fora, os do [fecho convexo](/conceitos/fecho-convexo), não têm fim.

**Sítios $(0, 0)$, $(6, 0)$, $(0, 4)$.** Mediatrizes $x = 3$ e $y = 2$. Vértice em $(3, 2)$, a $\sqrt{13}$ dos três ✓.

## Propriedades úteis

- Em um **vértice** do diagrama, há um círculo que passa por três sítios e não tem **nenhum** dentro.
- O lugar mais **longe** de todas as padarias está sempre em um vértice (ou na borda do mapa): é onde abrir a próxima.
- Com $n$ sítios, há no máximo $3n - 6$ fronteiras: o desenho nunca fica complicado demais.

## Londres, 1854

A cólera matava, e se acreditava que vinha do ar. O médico John Snow marcou as mortes em um mapa e traçou a linha dos lugares **mais perto da bomba de água da rua Broad** do que de qualquer outra. Quase todas as mortes estavam dentro. Tiraram a alavanca da bomba. É um diagrama de Voronoi, 50 anos antes do nome.

## Onde mais

- Torres de celular: a que atende você.
- Chuva: cada medidor vale pela área da sua célula (polígonos de Thiessen).
- Robôs que andam pelas **fronteiras** ficam o mais longe possível de todos os obstáculos.
- As manchas da girafa, a casca da tartaruga, a espuma e o barro rachado têm essa cara, porque algo cresce a partir de centros até encontrar o vizinho.

> [!nao] Distância em linha reta
>
> O diagrama comum ignora rios e ruas. O hospital mais próximo no mapa pode estar do outro lado de um rio sem ponte. Aí se usa a distância pela rede, e as fronteiras deixam de ser retas.

> [!sim] Como o computador faz
>
> Uma linha varre o plano de cima para baixo. Atrás dela avança uma “praia” feita de **parábolas**, uma por sítio, com a linha de diretriz. Os encontros das parábolas desenham as fronteiras. É o algoritmo de Fortune, e dá conta de um milhão de pontos em segundos.

## O irmão gêmeo

Ligue os sítios cujas células são vizinhas. Aparece a [triangulação de Delaunay](/conceitos/triangulacao-de-delaunay). Quem tem um tem o outro.

## Treine

**1.** Fronteira entre $(1, 1)$ e $(5, 1)$.

> [!resposta] Ver a resposta
>
> $x = 3$.

**2.** Sítios em uma grade de quadrados. Que forma têm as células?

> [!resposta] Ver a resposta
>
> **Quadrados**.

**3.** $(2, 2)$ está mais perto de $(0, 0)$, $(5, 2)$ ou $(2, 6)$?

> [!resposta] Ver a resposta
>
> Distâncias $2,83$, $3$, $4$: de $(0, 0)$.
