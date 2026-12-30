> [!definicao]
>
> A **amplitude** é a diferença entre o maior e o menor valor. O **desvio médio** é a média das distâncias até a média:

$$
A = x_{\text{máx}} - x_{\text{mín}} \qquad DM = \frac{1}{n}\sum|x_i - \bar{x}|
$$

> [!analogia] Dois arqueiros
>
> Os dois acertam o centro **na média**. O primeiro crava tudo a um palmo do meio. O segundo espeta uma na borda de cima, outra na de baixo. A média não vê diferença nenhuma. Quem vê é o espalhamento, e o jeito mais simples de medir é perguntar: “a que distância do centro você costuma cair?”.

```figura
titulo: A distância média até o centro
plano: -0.8 12.8 -0.8 5.8
altura: 250
eixos: x
marcas: 1 0
passo: Dados 2, 4, 6, 10. A média é 5,5.
tracejado ambar: 5.5 0 5.5 5.2 | 5,5 @ 5.5 5.5
ponto verde: 2 1
ponto verde: 4 2
ponto verde: 6 3
ponto verde: 10 4
passo: Distâncias: 3,5; 1,5; 0,5; 4,5. A média delas é 2,5.
tracejado ambar: 5.5 0 5.5 5.2 | 5,5 @ 5.5 5.5
segmento lilas: 2 1 5.5 1 | 3,5 @ 3.7 1.4
segmento lilas: 4 2 5.5 2 | 1,5 @ 4.7 2.4
segmento lilas: 5.5 3 6 3 | 0,5 @ 6.7 3.4
segmento lilas: 5.5 4 10 4 | 4,5 @ 7.8 4.4
ponto verde: 2 1
ponto verde: 4 2
ponto verde: 6 3
ponto verde: 10 4
passo: Amplitude: do primeiro ao último, 8.
ponto verde: 2 1
ponto verde: 4 1
ponto verde: 6 1
ponto verde: 10 1
seta ambar: 6 2 10 2
seta ambar: 6 2 2 2 | 8 @ 6 2.6
```

## Passo a passo

**Dados: 2, 4, 6, 10.**

### 1. Amplitude

$10 - 2 = 8$

### 2. Média

$\frac{22}{4} = 5{,}5$

### 3. Distâncias, sem sinal

$3{,}5;\; 1{,}5;\; 0{,}5;\; 4{,}5$

### 4. Média das distâncias

$\frac{10}{4} = 2{,}5$

> [!atencao] Não esqueça o módulo
>
> Sem tirar o sinal, os desvios [somam sempre zero](/conceitos/media-aritmetica).

## O problema da amplitude

Compare: $1, 5, 5, 5, 5, 9$ e $1, 1, 1, 9, 9, 9$. As duas têm amplitude 8. A primeira é quase toda igual, e a segunda é partida ao meio. A amplitude **não vê** o que há entre as pontas.

E ela cresce com a amostra: quanto mais gente você mede, maior a chance de achar um gigante. Comparar amplitudes de amostras de tamanhos diferentes é injusto.

Mesmo assim, ela é útil para uma conferência rápida: idades com amplitude 214 mostram na hora que alguém digitou errado.

## Então por que não se usa o desvio médio?

Ele é fácil de entender e resistente. Mas o módulo tem um **bico**, sem derivada, e isso atrapalha as contas. Além disso, as [variâncias somam](/conceitos/propriedades-da-variancia), e os desvios médios não. Por causa disso, o mundo ficou com o [desvio padrão](/conceitos/desvio-padrao).

Para dados em sino, os dois andam juntos: $DM \approx 0{,}8\,\sigma$.

## O MAD: tudo com medianas

O **desvio absoluto mediano** é a mediana das distâncias até a mediana.

**Dados 1, 2, 4, 6, 100:** mediana 4, distâncias $3, 2, 0, 2, 96$, em ordem $0, 2, 2, 3, 96$: MAD $= 2$. O 100 quase não atrapalhou. O desvio padrão desses dados é 43.

Para comparar com $\sigma$ em dados normais, multiplique o MAD por $1{,}48$.

## Treine

**1.** Amplitude e desvio médio de 3, 5, 10?

> [!resposta] Ver a resposta
>
> $7$ e, com média 6, $\frac{3 + 1 + 4}{3} \approx 2{,}67$.

**2.** Todos os valores são 8. Quanto vale cada medida?

> [!resposta] Ver a resposta
>
> Zero.

**3.** Por que a amplitude das temperaturas do ano é maior que a de um mês?

> [!resposta] Ver a resposta
>
> Mais dias, mais chances de extremos (e as estações mudam).
