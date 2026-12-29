> [!definicao]
>
> Um **histogram**, ou histograma, registra medidas como a duração de cada pedido e conta **quantas caíram em cada faixa**. Cada faixa se chama ***bucket***, ou balde. Um **summary** também resume medidas, mas calcula os percentis **dentro do próprio programa** e entrega o resultado pronto.

> [!analogia] As peneiras da feira
>
> O feirante passa as batatas por **peneiras de furos diferentes** e conta quantas passaram em cada uma. No fim, ele não sabe o tamanho exato de nenhuma batata. Mas sabe dizer “95% passam na peneira de 6 cm”, e é isso que o comprador quer saber.

```animacao
peneiras-da-feira
```

## Por que não a média

Nove pedidos levam 50 ms e um leva 5 segundos. A média é 545 ms. Ninguém esperou isso: nove acharam ótimo, e um foi embora.

O **percentil** conta melhor. O p95 é o tempo que 95 em cada 100 pedidos **não passaram**. Se o p95 é 200 ms, só 5% esperaram mais do que isso.

Só que, para calcular o percentil exato, seria preciso guardar **cada** duração. O histograma troca essa precisão por economia.

## Lendo os baldes

A API da Nina mede quanto cada rota demora:

```bash
curl -s localhost:8000/metrics | grep 'seconds.*"/pedidos"}' 
```

```text saída
http_request_duration_seconds_bucket{le="0.005",rota="/pedidos"} 0.0
http_request_duration_seconds_bucket{le="0.01",rota="/pedidos"} 9.0
http_request_duration_seconds_bucket{le="0.025",rota="/pedidos"} 13.0
http_request_duration_seconds_bucket{le="0.05",rota="/pedidos"} 36.0
http_request_duration_seconds_bucket{le="0.1",rota="/pedidos"} 272.0
http_request_duration_seconds_bucket{le="0.25",rota="/pedidos"} 296.0
http_request_duration_seconds_bucket{le="0.5",rota="/pedidos"} 296.0
http_request_duration_seconds_bucket{le="1.0",rota="/pedidos"} 296.0
http_request_duration_seconds_bucket{le="2.5",rota="/pedidos"} 296.0
http_request_duration_seconds_bucket{le="5.0",rota="/pedidos"} 296.0
http_request_duration_seconds_bucket{le="+Inf",rota="/pedidos"} 296.0
http_request_duration_seconds_count{rota="/pedidos"} 296.0
http_request_duration_seconds_sum{rota="/pedidos"} 21.38422046674532
```

- **`le`** quer dizer *less or equal*, “menor ou igual”. A linha `le="0.1"` conta os pedidos que levaram **até** 100 ms.
- Os baldes são **acumulados**. Quem levou 40 ms entra no de 0,05, no de 0,1 e em todos os maiores.
- **`+Inf`** é infinito: o balde em que cabe tudo.
- **`_count`** é o total de medidas, e **`_sum`** é a soma de todas elas.

Um histograma, portanto, são vários **contadores**. Tudo o que vale para counter vale aqui, inclusive o `rate`.

## Do balde ao percentil

```promql
histogram_quantile(0.95,
  sum by (le) (rate(http_request_duration_seconds_bucket{rota="/pedidos"}[5m])))
```

A função procura em qual balde está o pedido de número 95 em cada 100 e **supõe** que as medidas estão espalhadas por igual dentro dele. Então chuta o ponto. É uma estimativa.

O quanto ela erra depende dos limites que **você** escolheu.

## Um teste com o erro à vista

Sorteamos 20 mil durações, calculamos o p95 exato e guardamos as mesmas medidas em dois histogramas. Um tem baldes descuidados. O outro tem baldes perto do que interessa:

```py baldes.py
import random
from prometheus_client import Histogram, start_http_server

random.seed(3)
ruim = Histogram("ruim_seconds", "Poucos baldes.", buckets=[0.1, 1, 10])
bom = Histogram("bom_seconds", "Baldes pensados.", buckets=[0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.5, 1])

medidas = [random.lognormvariate(-2.3, 0.45) for _ in range(20_000)]
for m in medidas:
    ruim.observe(m)
    bom.observe(m)

print("p95 exato:", round(sorted(medidas)[19_000], 4))
```

```text saída
p95 exato: 0.2103

p95 estimado pelo Prometheus
ruim: 0.9100
bom: 0.2157
```

Com três baldes, a estimativa passa de meio segundo, quando o certo é bem menos da metade disso. Com limites próximos, quase acerta. As **medidas são as mesmas**. Só mudou onde ficam as peneiras.

## Como escolher os limites

1. Coloque um limite **exatamente** na sua meta. Se a meta é 300 ms, tenha `le="0.3"`. Assim a conta “que parte ficou dentro” sai exata, sem estimativa.
2. Ponha mais limites perto do valor esperado, e menos longe dele.
3. Cubra o pior caso. Se o tempo limite é de 10 segundos, vá até 10.
4. Fique entre 8 e 15. Cada balde é uma **série a mais** para cada combinação de rótulos.

## E o summary?

O próprio Prometheus tem um summary, sobre o intervalo entre as coletas:

```text saída
prometheus_target_interval_length_seconds{interval="1s",quantile="0.01"} 0.999397876
prometheus_target_interval_length_seconds{interval="1s",quantile="0.05"} 0.999397876
prometheus_target_interval_length_seconds{interval="1s",quantile="0.5"} 1.000112448
prometheus_target_interval_length_seconds{interval="1s",quantile="0.9"} 1.000551909
prometheus_target_interval_length_seconds{interval="1s",quantile="0.99"} 1.000586875
prometheus_target_interval_length_seconds_sum{interval="1s"} 12.000601069
prometheus_target_interval_length_seconds_count{interval="1s"} 12
```

O percentil já vem pronto, no rótulo `quantile`. É exato e não precisa de baldes. O problema aparece quando há **duas máquinas**:

| | Histogram | Summary |
| --- | --- | --- |
| Quem calcula o percentil | o Prometheus, na consulta | o programa |
| Juntar várias máquinas | soma os baldes, e pronto | **impossível** |
| Escolher outro percentil depois | sim | não |
| Precisão | depende dos baldes | alta |
| Custo no programa | muito baixo | maior |

O p95 de duas máquinas **não é** a média dos dois p95. Como quase todo serviço roda em mais de uma cópia, o histograma ganha.

> [!nao] Média de percentis
>
> `avg(...{quantile="0.95"})` devolve um número com cara de certo e sem significado nenhum. Se precisa juntar, use histograma.

> [!nao] Histograma com muitos rótulos
>
> Dez baldes, 20 rotas, 4 métodos e 5 status já dão mais de 4 mil séries **por máquina**. Em histograma, corte os rótulos ao mínimo.

> [!atencao] O último balde é um teto
>
> Se a resposta cai no balde `+Inf`, a função devolve o **maior limite** que você definiu. Um p99 cravado em 5 segundos por horas quer dizer “de 5 para cima, não sei quanto”.
