> [!definicao]
>
> **`topk`** fica com as séries de **maior** valor, e **`bottomk`**, com as de menor. **`quantile`** diz qual valor separa uma parte das séries: metade está abaixo, 90% estão abaixo.

> [!analogia] O pódio da corrida
>
> Trezentos corredores, e o jornal publica **três nomes**. Ninguém lê uma lista de trezentos. Mas repare: o pódio é o da **chegada**. Se tirarem uma foto dos três primeiros a cada quilômetro, serão pessoas diferentes em cada foto.

```animacao
podio-de-sabores
```

## Os mais vendidos

```promql
topk(3, sum by (sabor) (increase(pizzaria_pizzas_total[1h])))
```

```text resposta
{sabor="calabresa"} => 761.2
{sabor="margherita"} => 502.1
{sabor="quatro-queijos"} => 409.7
```

De dentro para fora: quantas pizzas de cada sabor na última hora, somando as lojas, e então os três maiores. Diferente do `sum`, o `topk` **escolhe** séries e mantém os rótulos delas.

Os menos vendidos:

```promql
bottomk(2, sum by (sabor) (increase(pizzaria_pizzas_total[1h])))
```

```text resposta
{sabor="atum"} => 150.6
{sabor="frango"} => 263.1
```

## O maior de cada grupo

```promql
topk by (instance) (1, sum by (instance, sabor) (increase(pizzaria_pizzas_total[1h])))
```

```text resposta
{instance="loja-1", sabor="calabresa"} => 470.0
{instance="loja-2", sabor="calabresa"} => 291.2
```

O campeão de vendas **de cada loja**.

## O gráfico que se comporta mal

Um gráfico refaz a consulta a cada ponto. O `topk` escolhe os maiores **daquele instante**. Os dois sabores campeões da tarde, das 14h às 17h, a cada meia hora:

```promql
topk(2, sum by (sabor) (rate(pizzaria_pizzas_total[5m])))
```

```text saída
atum: aparece em 1 de 7 pontos
calabresa: aparece em 4 de 7 pontos
frango: aparece em 3 de 7 pontos
margherita: aparece em 2 de 7 pontos
portuguesa: aparece em 1 de 7 pontos
quatro-queijos: aparece em 3 de 7 pontos
```

Pedimos os **dois** maiores, e vieram mais linhas do que isso, cada uma com pedaços faltando. Nada está quebrado: a cada ponto o pódio mudou.

Três saídas:

- Use o `topk` em **tabela ou barras**, que mostram um instante só.
- Em gráficos, use a opção do Grafana que filtra as séries depois, pelo total do período.
- Ou desenhe todas as séries, se forem poucas.

## Ordenar

Em uma tabela, `sort` e `sort_desc` põem as linhas em ordem:

```promql
sort_desc(sum by (sabor) (increase(pizzaria_pizzas_total[1h])))
```

```text resposta
{sabor="calabresa"} => 761.2
{sabor="margherita"} => 502.1
{sabor="quatro-queijos"} => 409.7
{sabor="portuguesa"} => 362.5
{sabor="frango"} => 263.1
{sabor="atum"} => 150.6
```

Em gráficos, a ordem não tem efeito.

## quantile: quem destoa

```promql
quantile(0.5, sum by (sabor) (increase(pizzaria_pizzas_total[1h])))
```

```text resposta
{} => 386.1
```

É a **mediana**: metade dos sabores vendeu menos que isso. O uso mais comum é com muitos servidores: “qual CPU está bem acima da mediana?”.

```promql
rate(process_cpu_seconds_total[5m])
  > 2 * scalar(quantile(0.5, rate(process_cpu_seconds_total[5m])))
```

## Os três nomes parecidos

| Função | Compara | Pergunta |
| --- | --- | --- |
| `quantile(0.9, x)` | **séries** entre si | qual servidor está entre os 10% piores? |
| `quantile_over_time(0.9, x[1h])` | **valores no tempo** de uma série | em 90% da última hora, ficou abaixo de quanto? |
| `histogram_quantile(0.9, …)` | **faixas** de um histograma | 90% dos pedidos levaram menos de quanto? |

Para a **demora dos pedidos**, é sempre a terceira. A primeira, usada por engano, compara médias de servidores e não diz nada sobre os clientes.

> [!nao] topk em regra de alerta
>
> O alerta trocaria de série a cada avaliação, e o `for` recomeçaria do zero. Alerte com um limite.

> [!atencao] topk também acha desperdício
>
> `topk(10, count by (__name__) ({__name__=~".+"}))` lista as métricas com mais séries. É por onde começa a faxina de um Prometheus pesado.
