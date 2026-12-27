> [!definicao]
>
> O **Cloud Trace** guarda o caminho de cada pedido entre os serviços, com o tempo de cada etapa. O **Cloud Profiler** olha para dentro de um programa e mostra que funções consomem mais.

> [!analogia] O rastreio da encomenda e o raio-x
>
> O **rastreio** mostra: saiu às 8h, ficou **seis horas em Cajamar**, chegou às 18h. Já se sabe **onde** demorou. O **raio-x** do galpão de Cajamar mostra **por que**: três pessoas procurando a mesma caixa.

```animacao
seis-horas-em-cajamar
```

## Ler um rastro

```text
POST /pedidos                          820 ms ████████████████████
├─ validar carrinho                     15 ms ▌
├─ consultar estoque                    40 ms  █
├─ SELECT cliente (12 vezes)           610 ms   ███████████████     ← aqui
└─ publicar PedidoCriado                12 ms                    ▌
```

Doze consultas iguais, em fila: é o velho problema de **N+1**. Sem o rastro, a suspeita cairia na rede.

## Instrumentar

Com o **OpenTelemetry**, a biblioteca observa sozinha o HTTP, o banco e o Pub/Sub:

```yaml coletor.yaml
receivers:
  otlp:
    protocols:
      http:
        endpoint: 0.0.0.0:4318

processors:
  memory_limiter:
    check_interval: 1s
    limit_percentage: 80
  resourcedetection:
    detectors: [gcp]
  batch: {}

exporters:
  otlp_http:
    endpoint: https://telemetry.googleapis.com
    auth:
      authenticator: googleclientauth

extensions:
  googleclientauth: {}

service:
  extensions: [googleclientauth]
  pipelines:
    traces:
      receivers: [otlp]
      processors: [memory_limiter, resourcedetection, batch]
      exporters: [otlp_http]
```

No Cloud Run, o coletor roda como um **segundo contêiner** no mesmo serviço. A aplicação manda para `localhost:4318`, e ele repassa. A conta de serviço precisa do papel `roles/telemetry.tracesWriter`.

O passo a passo do código está no módulo de [OpenTelemetry](/conceitos/o-que-e-opentelemetry).

> [!atencao] O rastro quebrado ao meio
>
> O serviço A chama o B, e aparecem **dois** rastros. O cabeçalho `traceparent` se perdeu: um cliente HTTP sem instrumentação, um proxy que o remove, ou uma mensagem publicada sem copiar o contexto nos atributos.

## Quanto guardar

| Estratégia | Como |
| --- | --- |
| **No começo** | Sorteia 10% dos pedidos. Simples, e pode perder o erro raro |
| **No fim** | O coletor espera o pedido terminar e guarda os lentos e os com erro |

## O raio-x do código

O **Profiler** tira amostras do programa em produção, com um custo muito pequeno, e desenha um gráfico de chamas: quanto mais larga a barra, mais tempo ali.

| Linguagem | Processador | Memória |
| --- | --- | --- |
| Go, Java | Sim | Sim |
| Python | Sim | Não |
| Node.js | Só o tempo de relógio | Sim |

> [!sim] Compare duas versões
>
> Filtre pela versão antiga e pela nova, lado a lado. A função que engordou de 3% para 30% é a sua resposta, em um minuto.

> [!dominio]
>
> As três peças se encontram pelo **identificador do rastro**. O alerta leva ao gráfico, o gráfico mostra um **exemplar**, o exemplar abre o rastro, e o rastro mostra os registros daquele pedido. Montar esse fio, com o campo `logging.googleapis.com/trace` no registro, vale mais do que qualquer painel novo.
