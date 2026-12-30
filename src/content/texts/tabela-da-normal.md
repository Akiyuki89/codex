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

$$
\Phi(-z) = 1 - \Phi(z)
$$

## Os três pedidos

**Consumo de um carro: média 12 km/L, desvio 2.**

**À esquerda: menos de 14?** $z = 1$: $\Phi(1) = 84{,}1\%$.

**À direita: mais de 15?** $z = 1{,}5$: $1 - 0{,}933 = 6{,}7\%$.

**Entre: de 11 a 15?** $z$ de $-0{,}5$ a $1{,}5$:

$$
\Phi(1{,}5) - \Phi(-0{,}5) = 0{,}933 - (1 - 0{,}691) = 62{,}4\%
$$

## Ao contrário: do percentual para o valor

**Que consumo só 5% dos carros superam?**

### 1. Área à esquerda

$95\%$

### 2. Procure no miolo da tabela

$z = 1{,}645$

### 3. Volte

$12 + 1{,}645 \cdot 2 \approx 15{,}3$ km/L

## Os z que valem decorar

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
> $1 - 0{,}894 = 10{,}6\%$.

**2.** $P(-1 < Z < 1)$ pela tabela.

> [!resposta] Ver a resposta
>
> $0{,}841 - 0{,}159 = 68{,}2\%$.

**3.** Média 70, desvio 10. Que valor deixa 90% abaixo?

> [!resposta] Ver a resposta
>
> $70 + 12{,}8 = 82{,}8$.
