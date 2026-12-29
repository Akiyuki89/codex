> [!definicao]
>
> **`histogram_quantile`** calcula percentis a partir de um histograma. O **p95** é o tempo que **95% dos pedidos** não ultrapassaram. Dito de outro jeito: 1 em cada 20 clientes esperou **mais** do que isso.

> [!analogia] A fila do parque
>
> O parque não anota a espera de cada pessoa. Ele conta quantas passaram em **menos de 10 minutos, menos de 20, menos de 40**. Com essas três contagens já dá para dizer: “95 de cada 100 esperaram menos de uns 35 minutos”. É uma **estimativa**, e a precisão depende de onde estão as placas.

```animacao
fila-do-parque
```

## A receita

```promql
histogram_quantile(0.95,
  sum by (le) (
    rate(http_request_duration_seconds_bucket[5m])))
```

```text resposta
{} => 0.772
```

Em segundos. De dentro para fora:

1. **`rate(..._bucket[5m])`**: quantos pedidos por segundo caíram em cada faixa.
2. **`sum by (le)`**: junta as lojas e rotas, faixa por faixa.
3. **`histogram_quantile(0.95, …)`**: acha onde estão os 95%.

## Separado por rota

```promql
histogram_quantile(0.95,
  sum by (le, rota) (
    rate(http_request_duration_seconds_bucket[5m])))
```

```text resposta
{rota="/cardapio"} => 0.245
{rota="/pedidos"} => 2.611
{rota="/pedidos/:id"} => 0.279
{rota="/promocoes"} => 0.260
```

O número geral parecia razoável. Separando, aparece o culpado: **fazer um pedido** está lento. O resto da casa vai bem e puxava o total para baixo.

## O le é sagrado

O rótulo `le` diz o limite de cada faixa. Se ele não estiver no `by`:

```promql
histogram_quantile(0.95, sum by (rota) (rate(http_request_duration_seconds_bucket[5m])))
```

```text resposta
(vazio)
```

Sem faixas, não há percentil. É o erro número um desta função.

## A conta, à mão

As faixas de “fazer um pedido”, na loja 1, nos últimos cinco minutos:

```promql
increase(http_request_duration_seconds_bucket{rota="/pedidos", instance="loja-1"}[5m])
```

```text resposta
até 0.05  0
até 0.1   0
até 0.3   7.368
até 0.5   31.579
até 1.0   90.526
até 3.0   134.7
até +Inf  136.8
```

```text
total: 136.8
95% do total: 130.0
cai na faixa: de 1.0 a 3.0 segundos
posição dentro dela: (130.0 - 90.5) / (134.7 - 90.5) = 0.89
p95: 1.0 + 0.89 × (3.0 - 1.0) = 2.79 segundos
```

E a função:

```text resposta
{} => 2.786
```

O mesmo número. Ela supõe que os pedidos se espalham **por igual** dentro da faixa. Na faixa de 1 a 3 segundos, larga, o erro pode ser grande. Faixas estreitas perto do que interessa dão um número melhor.

## Quando a resposta encosta no teto

Se o percentil cair acima da última faixa com número, a função devolve o limite dela, no nosso caso **3**. Um p95 parado em exatamente 3 não quer dizer “três segundos”. Quer dizer “**mais** de três, não sei quanto”. Crie faixas maiores.

## Dois resultados estranhos

- **`NaN`**: não houve nenhum pedido na janela. Não existe percentil de nada.
- **Vazio**: faltou o `le`, ou o nome está sem o `_bucket`.

## Muitas vezes há pergunta melhor

A meta da Nina é: pedidos respondidos em até **meio segundo**. Não é preciso percentil. Conte a parte que cumpriu:

```promql
  sum(rate(http_request_duration_seconds_bucket{rota="/pedidos", le="0.5"}[5m]))
/ sum(rate(http_request_duration_seconds_count{rota="/pedidos"}[5m]))
```

```text resposta
{} => 0.372
```

Essa conta é **exata**, porque 0,5 é um limite de faixa. E é ela que serve para um [SLO](/conceitos/sli-slo-e-sla-na-pratica).

## Com histogramas nativos

Não há `_bucket` nem `le`. A receita encurta para `histogram_quantile(0.95, sum(rate(http_request_duration_seconds[5m])))`.

> [!nao] Fazer a média dos p95
>
> O p95 da loja 1 e o da loja 2 não se juntam em uma média. Some as **faixas** das duas e calcule uma vez só.

> [!atencao] Olhe também o volume
>
> Um p99 com 40 pedidos na janela é decidido por **um** cliente. Ponha ao lado do percentil quantos pedidos houve.
