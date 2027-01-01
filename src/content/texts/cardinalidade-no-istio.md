> [!definicao]
>
> **Cardinalidade** é a quantidade de combinações diferentes de rótulos que uma métrica tem. Cada combinação é uma **série**, e o Prometheus guarda cada série na memória. No Istio esse número cresce depressa, porque há muitos rótulos e muitos pods.

> [!analogia] O cardápio de combinações
>
> Três pães, quatro recheios, dois molhos: **24 lanches**. Entra a escolha "com ou sem queijo": 48. Entra "nome do cliente no pão": acabou, não há parede para esse cardápio. Ninguém achou que "só mais uma opção" ia dar nisso.

```animacao
cardapio-de-combinacoes-istio
```

## A conta

```js conta.mjs
const pares = 60;       // quem chama × quem responde, dos que conversam mesmo
const codigos = 4;      // 200, 404, 500, 503
const copias = 3;       // pods de cada lado
const lados = 2;        // source e destination
const gavetas = 22;     // de cada histograma, com a soma e a conta

const pedidos = pares * codigos * copias * lados;
const histogramas = 3;  // duração, tamanho da ida, tamanho da volta
console.log("istio_requests_total: ", pedidos, "séries");
console.log("os três histogramas:  ", pedidos * gavetas * histogramas, "séries");
```

```bash
node conta.mjs
```

```text um mesh de vinte serviços
istio_requests_total:  1440 séries
os três histogramas:   95040 séries
```

O total de pedidos é barato. Os **histogramas** é que pesam.

## Meça o seu

```bash
kubectl exec deploy/site -- curl -s prometheus.istio-system:9090/api/v1/query --data-urlencode \
  'query=topk(8, count by (__name__) ({__name__=~"istio_.*"}))' |
  jq -r '.data.result[] | "\(.value[1])\t\(.metric.__name__)"'
```

```text as métricas do Istio com mais séries
160	istio_request_duration_milliseconds_bucket
160	istio_request_bytes_bucket
160	istio_response_bytes_bucket
36	istio_agent_pilot_xds_send_time_bucket
20	istio_agent_go_gc_duration_seconds
9	istio_tcp_received_bytes_total
9	istio_tcp_connections_closed_total
9	istio_tcp_connections_opened_total
```

Isto é uma loja de **três serviços** e meia dúzia de pedidos.

## O estrago de um rótulo ruim

Vamos cometer o erro clássico de propósito: o caminho do pedido como rótulo.

```yaml ruim.yaml
apiVersion: telemetry.istio.io/v1
kind: Telemetry
metadata:
  name: ruim
spec:
  metrics:
    - providers: [{ name: prometheus }]
      overrides:
        - tagOverrides:
            caminho: { value: request.path }
```

Cem pedidos, cada um com um número diferente no caminho (`/anything/pedido/1`, `/2`...). Contamos as linhas que o proxy do `pedidos` publica:

```text saída
sem o rótulo: 68 séries
com o rótulo: 6701 séries
```

E esse número **não volta**: o proxy guarda cada combinação enquanto viver. Amanhã são outros cem pedidos.

## Onde cortar

Há dois lugares. Cortar **no proxy** poupa também a memória dele:

```yaml corta.yaml
apiVersion: telemetry.istio.io/v1
kind: Telemetry
metadata:
  name: enxuto
  namespace: istio-system         # o mesh inteiro
spec:
  metrics:
    - providers: [{ name: prometheus }]
      overrides:
        - match: { metric: REQUEST_SIZE }      # quase ninguém olha
          disabled: true
        - match: { metric: RESPONSE_SIZE }
          disabled: true
        - match: { metric: ALL_METRICS, mode: CLIENT_AND_SERVER }
          tagOverrides:
            source_principal: { operation: REMOVE }
            destination_principal: { operation: REMOVE }
```

```text os mesmos cem pedidos
de fábrica: 68 séries
enxuto:     24 séries
```

O outro lugar é a **coleta**, com `metric_relabel_configs` no Prometheus. O proxy continua contando, e o Prometheus joga fora.

```ramos
O que cortar primeiro?
Histogramas de tamanho -> quase sempre
O lado source OU o destination -> se você só usa um deles
Rótulos de versão e principal -> se nenhum painel usa
A duração -> por último: é a mais cara e a mais útil
```

Antes de cortar, procure o nome da métrica nos painéis e nos alertas. O Kiali também lê várias delas.

> [!nao] Trocar a máquina do Prometheus por uma maior
>
> Resolve por dois meses. Se a causa é um rótulo sem limite, o número de séries cresce com o **uso**, e nenhuma máquina acompanha. Ache o rótulo primeiro.

> [!atencao] Multiplique antes de criar
>
> Séries são o produto dos rótulos, vezes as gavetas, vezes os pods. Meça com `count by (__name__)`, corte histogramas que ninguém lê e nunca use campo sem limite como rótulo.
