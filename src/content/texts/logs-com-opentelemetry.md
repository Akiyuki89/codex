> [!definicao]
>
> No OpenTelemetry, um **log** é um registro com horário, severidade, corpo e atributos, que pode carregar o **trace_id** de quem o gerou.

> [!analogia] O carimbo no diário
>
> Você já escreve um diário. O OpenTelemetry só carimba em cada linha **o número da encomenda** de que ela fala. Depois, basta procurar pelo número.

## Você não muda o seu código

Com a instrumentação automática ligada, este log do Pino:

```ts
import pino from "pino";

const log = pino();
log.info({ pedido: 7 }, "pedido criado");
```

sai assim, sem nenhuma linha a mais:

```json
{
  "level": 30,
  "trace_id": "406919bdba124025ba47ab04a4a65635",
  "span_id": "cce3d0177c29e59e",
  "trace_flags": "01",
  "pedido": 7,
  "msg": "pedido criado"
}
```

O `trace_id` só aparece quando existe um span ativo. Um log na partida do servidor sai sem ele.

## Dois caminhos até o destino

```animacao
dois-caminhos-do-log
```

| | Direto por OTLP | Pela saída padrão |
| --- | --- | --- |
| Como | O SDK envia | O Collector lê o arquivo do contêiner |
| Se o SDK falhar | O log se perde | O log continua lá |
| Queda brusca do processo | Perde o último lote | Quase tudo já foi escrito |
| Configuração | `OTEL_LOGS_EXPORTER=otlp` | Receiver `file_log` |

> [!sim] Em contêineres
>
> Escreva JSON na **saída padrão** e deixe o Collector coletar. `kubectl logs` e `docker logs` continuam funcionando.

> [!nao] Ligar os dois
>
> Cada linha chega **duas vezes**, e você paga em dobro. Escolha um caminho.

> [!atencao] Texto antigo na internet
>
> A API saiu do pacote `@opentelemetry/api-logs`, que foi **removido**, e entrou em `@opentelemetry/api`. Troque só a origem do `import`.
