> [!definicao]
>
> Um **histograma nativo** guarda a distribuição inteira de medidas em **uma única série**. Os limites dos baldes não são escolhidos por você: seguem uma **progressão fixa**, bem fina, e só os baldes que receberam alguma medida ocupam espaço.

> [!analogia] Copos ou proveta
>
> O histograma comum é uma fila de **copos de tamanhos que você escolheu** antes da festa. Errou os tamanhos, mediu mal. O nativo é uma **proveta já graduada**, com risquinhos por igual. Serve para um café e para um balde d'água, sem combinar nada antes.

```animacao
copos-ou-proveta
```

## O incômodo dos baldes

No histograma comum, você decide os limites **antes** de saber como serão as medidas. Se o serviço mudar, eles envelhecem. E cada limite custa uma série a mais.

O nativo ataca os dois pontos ao mesmo tempo.

## Vendo a diferença

O próprio Prometheus mede a duração das requisições que atende e já oferece os dois formatos. Vamos pedir que ele colete a si mesmo, com o nativo ligado:

```yaml prometheus.yml
global:
  scrape_interval: 5s
  scrape_native_histograms: true
  always_scrape_classic_histograms: true

scrape_configs:
  - job_name: prometheus
    static_configs:
      - targets: ["localhost:9090"]
```

A última opção global pede para guardar **também** o formato antigo. Serve para a transição, e aqui, para comparar.

Quantas séries cada formato ocupa, para a **mesma** métrica?

```promql
count({__name__=~"prometheus_http_request_duration_seconds_.+"})
```

```text resposta
{} => 48
```

```promql
count(prometheus_http_request_duration_seconds)
```

```text resposta
{} => 4
```

O primeiro é o formato antigo, com `_bucket`, `_sum` e `_count`. O segundo é o nativo: uma série para cada endereço atendido.

## Consultar ficou mais curto

Antes:

```promql
histogram_quantile(0.95,
  sum by (le) (rate(prometheus_http_request_duration_seconds_bucket[5m])))
```

Depois:

```promql
histogram_quantile(0.95,
  sum(rate(prometheus_http_request_duration_seconds[5m])))
```

Saíram o `_bucket` e o `by (le)`. O nome é o da métrica, puro.

E as respostas, sobre os mesmos dados e em segundos? Antiga e nova:

```text saída
antigo: 0.09500000000000001
nativo: 0.0015659458057032268
```

O menor balde do formato antigo é de 0,1 segundo. Tudo ali foi muito mais rápido, então ele só consegue responder “abaixo de 0,1” e chutar perto do teto. O nativo tem risquinhos finos o bastante para enxergar a diferença.

Há também funções que só existem para o nativo:

| Função | O que devolve |
| --- | --- |
| `histogram_count(x)` | quantas medidas |
| `histogram_sum(x)` | a soma delas |
| `histogram_avg(x)` | a média |
| `histogram_fraction(0, 0.3, x)` | que parte ficou entre 0 e 0,3 |

A última responde direto à pergunta do SLO: “que parte dos pedidos levou até 300 ms?”.

## O que é preciso para usar

1. **Prometheus recente.** O recurso é estável desde a versão 3.8. Antes, era preciso ligá-lo como experimental.
2. **A opção na coleta:** `scrape_native_histograms: true`. Mesmo nas versões atuais, ela vem desligada.
3. **Uma biblioteca que saiba emitir.** As de Go e Java sabem. Em outras linguagens, confira antes: algumas ainda só emitem o formato comum.
4. **Painéis e alertas atualizados.** Tudo o que usa `_bucket` precisa mudar.

## E se o programa não puder mudar?

Existe um meio-termo, a conversão na chegada:

```yaml
global:
  convert_classic_histograms_to_nhcb: true
```

O Prometheus recebe o formato antigo e guarda em **uma série só**, com os limites que o programa escolheu. A sigla NHCB quer dizer *native histogram with custom buckets*. Você ganha a economia, mas não a precisão, porque as medidas já chegaram separadas em copos.

## Vale a pena agora?

- **Projeto novo em Go ou Java:** sim, comece com ele.
- **Já tem painéis funcionando:** ligue os dois formatos juntos, troque as consultas com calma e só depois desligue o antigo.
- **Biblioteca sem suporte:** use o histograma comum bem escolhido. Ele não vai deixar de existir.

> [!nao] Ligar e esquecer os painéis
>
> Sem `always_scrape_classic_histograms`, os `_bucket` das métricas que têm os dois formatos **param de chegar**. Os gráficos antigos ficam vazios, e os alertas deixam de tocar em silêncio.

> [!atencao] Cada amostra pesa mais
>
> É uma série só, mas cada foto dela carrega a distribuição inteira. O saldo costuma ser bem positivo. Ainda assim, histograma com muitos rótulos continua caro.
