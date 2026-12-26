> [!definicao]
>
> Depurar telemetria é descobrir **em que trecho** do caminho os dados somem. Quase sempre dá para responder com contadores que já existem.

> [!analogia] O vazamento no encanamento
>
> Você não quebra a parede inteira. Abre a torneira do começo, depois a do meio, depois a do fim. O problema está entre **a última que tem água e a primeira que não tem**.

```animacao
torneiras-do-encanamento
```

## As quatro perguntas

```fluxo
A aplicação emitiu?
O Collector recebeu?
O Collector enviou?
O backend guardou?
```

### 1. A aplicação emitiu?

```bash
OTEL_TRACES_EXPORTER=console OTEL_LOG_LEVEL=debug \
  node --import ./instrumentacao.mjs app.mjs
```

Se nada aparece no terminal, o problema está na instrumentação, e não na rede.

### 2 e 3. O Collector recebeu e enviou?

```bash
curl -s http://localhost:8888/metrics | grep -E "accepted_spans|refused_spans|sent_spans|send_failed_spans|queue_size"
```

| Métrica | Se está subindo |
| --- | --- |
| `otelcol_receiver_accepted_spans` | Está chegando |
| `otelcol_receiver_refused_spans` | Chega, mas é recusado: memória ou formato |
| `otelcol_exporter_sent_spans` | Está saindo |
| `otelcol_exporter_send_failed_spans` | O destino recusa ou não responde |
| `otelcol_exporter_queue_size` | O destino não dá conta |

Dependendo da configuração, os nomes ganham `_total` no fim.

> [!atencao] A porta 8888 só atende de dentro
>
> Por padrão, ela escuta em `localhost`. Em contêiner, configure `service.telemetry.metrics.readers` com `host: 0.0.0.0` para conseguir ler de fora.

### 4. O backend guardou?

Procure por **serviço** e por um intervalo maior. Relógio errado no servidor faz o trace aparecer no passado ou no futuro.

## Vendo o que passa

```yaml
exporters:
  debug:
    verbosity: detailed

service:
  telemetry:
    logs:
      level: debug
  pipelines:
    traces:
      receivers: [otlp]
      exporters: [debug]
```

> [!nao] Esquecer o debug detalhado ligado
>
> Ele imprime **todos os atributos** no log, inclusive dados pessoais que você tinha cuidado de não gravar. Investigue e desligue.
