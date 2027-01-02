> [!definicao]
>
> A **tabela da normal padrão** traz $\Phi(z) = P(Z \le z)$, a área à **esquerda** de $z$. Com ela, a simetria e uma subtração, sai qualquer chance.

> [!analogia] O taxímetro
>
> O taxímetro só mostra o total **desde o começo** da corrida. Quer saber quanto custou o trecho do meio? Subtraia a leitura do início do trecho da leitura do fim. A tabela também só sabe contar desde lá da esquerda. O resto é com você.

```figura
titulo: Que área você quer?
plano: -3.8 3.8 -0.05 0.45
altura: 260
eixos: x
marcas: 1 0
controle: a -3 1 -1 0.25
controle: b -1 3 1.5 0.25
leitura: Φ({b}) − Φ({a}) = {normal(b)} − ({normal(a)}) = {normal(b)-normal(a)}
area verde: 0.3989*exp(-x^2/2) a b
curva lilas: 0.3989*exp(-x^2/2)
```

## A tabela, resumida

| $z$ | $\Phi(z)$ | $z$ | $\Phi(z)$ |
| --- | --- | --- | --- |
| 0,00 | 0,500 | 1,50 | 0,933 |
| 0,25 | 0,599 | 1,645 | 0,950 |
| 0,50 | 0,691 | 1,75 | 0,960 |
| 0,75 | 0,773 | 1,96 | 0,975 |
| 1,00 | 0,841 | 2,00 | 0,977 |
| 1,25 | 0,894 | 2,33 | 0,990 |
| 1,28 | 0,900 | 2,50 | 0,994 |

Só há $z$ positivos porque a curva é simétrica:

```conta
Por que a metade positiva serve para tudo
\Phi(-z) = P(Z \le -z) | a área à esquerda de $-z$
= P(Z \ge z) | dobre a curva no zero: a cauda da esquerda cobre a da direita
= 1 - P(Z \le z) | à direita é o total menos a esquerda
\Phi(-z) = 1 - \Phi(z) | a regra
\Phi(-0,5) = 1 - 0,691 = 0,309 | com números
```

## Os três pedidos

**Consumo de um carro: média 12 km/L, desvio 2.**

**À esquerda: menos de 14?** $z = \frac{14 - 12}{2} = 1$: $\Phi(1) = 84{,}1\%$.

**À direita: mais de 15?** $z = \frac{15 - 12}{2} = 1{,}5$: $1 - \Phi(1{,}5) = 1 - 0{,}933 = 6{,}7\%$.

**Entre: de 11 a 15?** $z$ de $-0{,}5$ a $1{,}5$:

```conta
Entre dois valores, do começo ao fim
z_1 = \frac{11 - 12}{2} = -0,5 \qquad z_2 = \frac{15 - 12}{2} = 1,5 | passe os dois limites para desvios
P = \Phi(1,5) - \Phi(-0,5) | área até o maior menos área até o menor
\Phi(1,5) = 0,933 | direto da tabela
\Phi(-0,5) = 1 - 0,691 = 0,309 | pela simetria
P = 0,933 - 0,309 = 0,624 | 62,4% dos carros
```

## Ao contrário: do percentual para o valor

**Que consumo só 5% dos carros superam?**

### 1. Área à esquerda

$95\%$

### 2. Procure no miolo da tabela

$z = 1{,}645$

### 3. Volte

$12 + 1{,}645 \cdot 2 \approx 15{,}3$ km/L

## Os z que valem decorar

```conta
Por que 95% no meio pede 1,96
1 - 0,95 = 0,05 | o que fica fora
0,05 \div 2 = 0,025 | metade em cada ponta
1 - 0,025 = 0,975 | a área à **esquerda** do limite de cima
\Phi(z) = 0,975 \Rightarrow z = 1,96 | procure 0,975 no miolo da tabela
```

| Confiança no meio | $z$ |
| --- | --- |
| 90% | $1{,}645$ |
| 95% | $1{,}96$ |
| 99% | $2{,}576$ |

Eles voltam em todo [intervalo de confiança](/conceitos/intervalo-de-confianca).

> [!atencao] Que tabela é a sua?
>
> Há tabelas que dão a área **de 0 até z** (o valor em $z = 1$ é 0,341, e não 0,841). Teste antes: se $z = 0$ dá 0,5, é a da esquerda. Se dá 0, some 0,5 para os positivos.

> [!sim] Desenhe sempre
>
> Dez segundos de desenho evitam o erro mais comum, que é responder a área do lado errado. Se a área pintada é maior que a metade, a resposta tem de passar de 50%.

## Treine

**1.** $P(Z > 1{,}25)$.

> [!resposta] Ver a resposta
>
> A tabela dá a esquerda: $\Phi(1{,}25) = 0{,}894$. Queremos a direita:
>
> $$
> 1 - 0{,}894 = 0{,}106 = 10{,}6\%
> $$

**2.** $P(-1 < Z < 1)$ pela tabela.

> [!resposta] Ver a resposta
>
> $\Phi(1) = 0{,}841$ e $\Phi(-1) = 1 - 0{,}841 = 0{,}159$.
>
> $$
> 0{,}841 - 0{,}159 = 0{,}682 = 68{,}2\%
> $$

**3.** Média 70, desvio 10. Que valor deixa 90% abaixo?

> [!resposta] Ver a resposta
>
> Procure 0,900 no miolo da tabela: $z = 1{,}28$.
>
> $$
> x = 70 + 1{,}28 \cdot 10 = 70 + 12{,}8 = 82{,}8
> $$
