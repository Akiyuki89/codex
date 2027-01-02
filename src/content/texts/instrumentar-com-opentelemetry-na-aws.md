> [!definicao]
>
> **Instrumentar** é colocar medidores no programa. Cada ferramenta tinha a sua biblioteca, e trocar de ferramenta era reescrever os medidores. O **OpenTelemetry** (ou OTel) é o padrão que todas passaram a aceitar. Você mede uma vez e escolhe depois para onde mandar: CloudWatch, Grafana, Datadog ou vários ao mesmo tempo.

> [!analogia] A fita métrica
>
> Antigamente cada cidade media com o próprio palmo. O marceneiro de uma não conseguia montar a porta feita na outra. Com a **fita em centímetros**, qualquer um mede e qualquer um entende. A fita não deixa a porta mais bonita. Ela só garante que a medida vale em toda oficina.

```animacao
fita-metrica-aws
```

## As três peças

**Do programa ao gráfico**

```fluxo
SDK ou agente | dentro do programa, cria os spans e as métricas
Coletor | um processo ao lado: junta, filtra, acrescenta etiquetas
Destino | CloudWatch, X-Ray ou outra ferramenta
```

O coletor é opcional. Com ele, o programa entrega para um vizinho rápido e não espera pela rede.

## Sem mudar o código

O **ADOT** (*AWS Distro for OpenTelemetry*) é o OpenTelemetry empacotado e testado pela AWS. No ECS, com Node.js, ele entra por variáveis de ambiente:

```json pedaço da task definition
{
  "name": "api",
  "image": "123456789012.dkr.ecr.sa-east-1.amazonaws.com/quitanda/api:1.8.0",
  "environment": [
    { "name": "OTEL_RESOURCE_ATTRIBUTES", "value": "service.name=quitanda-api,deployment.environment=producao" },
    { "name": "OTEL_AWS_APPLICATION_SIGNALS_ENABLED", "value": "true" },
    { "name": "OTEL_EXPORTER_OTLP_PROTOCOL", "value": "http/protobuf" },
    { "name": "OTEL_EXPORTER_OTLP_TRACES_ENDPOINT", "value": "http://localhost:4316/v1/traces" },
    { "name": "OTEL_AWS_APPLICATION_SIGNALS_EXPORTER_ENDPOINT", "value": "http://localhost:4316/v1/metrics" },
    { "name": "OTEL_METRICS_EXPORTER", "value": "none" },
    { "name": "OTEL_LOGS_EXPORTER", "value": "none" },
    { "name": "NODE_OPTIONS", "value": "--require /otel-auto-instrumentation-node/autoinstrumentation.js" }
  ]
}
```

O `localhost:4316` é o **agente do CloudWatch**, um segundo contêiner na mesma tarefa. Um terceiro, que roda e termina, copia os arquivos do ADOT para uma pasta dividida. Esse conjunto vem da documentação e não foi executado aqui.

O `--require` é o truque: o Node carrega o medidor **antes** do seu programa, e ele embrulha o Express, o `pg` e o SDK da AWS no caminho.

Na Lambda, a mesma ideia é uma camada e uma variável, como em [Application Signals](/conceitos/application-signals-no-cloudwatch).

## O que só você sabe

O automático vê `POST /pedidos` e `INSERT INTO pedidos`. Não sabe que aquilo foi uma cesta de Natal. Acrescente o que ajuda a investigar:

```js
import { trace } from "@opentelemetry/api";
const medidor = trace.getTracer("quitanda");

export async function fecharPedido(pedido) {
  return medidor.startActiveSpan("fechar-pedido", async (span) => {
    span.setAttribute("quitanda.loja", pedido.loja);
    span.setAttribute("quitanda.cestas", pedido.itens.length);
    try {
      return await gravar(pedido);
    } catch (erro) {
      span.recordException(erro);
      span.setStatus({ code: 2, message: erro.message });   // 2 é erro
      throw erro;
    } finally {
      span.end();                                           // esquecido, o span nunca sai
    }
  });
}
```

O `@opentelemetry/api` sozinho **não faz nada**: sem um SDK ligado, as chamadas viram vazio. Uma biblioteca pode usá-lo sem obrigar ninguém a medir. Com Python dá para ver isso acontecer:

```text a mesma API em Python, sem SDK configurado
gravando? False
número do rastro: 0
```

Rastro número zero, nada gravado e nenhum erro. Se os traces não chegam, confira primeiro se o SDK foi ligado.

## Direto para o CloudWatch

O CloudWatch recebe o formato do OpenTelemetry, chamado **OTLP**, em endereços próprios:

| Sinal | Endereço em São Paulo |
|---|---|
| Traces | `https://xray.sa-east-1.amazonaws.com/v1/traces` |
| Métricas | `https://monitoring.sa-east-1.amazonaws.com/v1/metrics` |
| Logs | `https://logs.sa-east-1.amazonaws.com/v1/logs` |

Só HTTP, sem gRPC. E o pedido precisa ser **assinado** com a credencial da AWS. No coletor comum do OpenTelemetry, isso é uma extensão:

```yaml coletor.yaml
extensions:
  sigv4auth/traces: { region: sa-east-1, service: xray }
  sigv4auth/metricas: { region: sa-east-1, service: monitoring }

receivers:
  otlp:
    protocols:
      http: { endpoint: 0.0.0.0:4318 }

processors:
  batch: {}

exporters:
  otlphttp/traces:
    traces_endpoint: https://xray.sa-east-1.amazonaws.com/v1/traces
    auth: { authenticator: sigv4auth/traces }
  otlphttp/metricas:
    metrics_endpoint: https://monitoring.sa-east-1.amazonaws.com/v1/metrics
    auth: { authenticator: sigv4auth/metricas }

service:
  extensions: [sigv4auth/traces, sigv4auth/metricas]
  pipelines:
    traces: { receivers: [otlp], processors: [batch], exporters: [otlphttp/traces] }
    metrics: { receivers: [otlp], processors: [batch], exporters: [otlphttp/metricas] }
```

Esquecer a extensão dá um 403 repetido no log do coletor, e o programa segue sem saber. Para quem está **fora** da AWS, há uma chave de API no lugar da assinatura. Ela dura muito tempo: prefira papéis do IAM sempre que puder.

As métricas que entram por ali são consultadas em PromQL e cobradas por gigabyte: US$ 0,50 em São Paulo, em janeiro de 2027.

## Saindo do X-Ray SDK

| Era | Vira |
|---|---|
| `aws-xray-sdk` no código | SDK ou agente do OpenTelemetry |
| daemon do X-Ray | agente do CloudWatch ou coletor |
| `captureAWS(...)` em cada cliente | instrumentação automática |
| anotação | atributo do span |

Migre um serviço por vez. Os dois convivem no mesmo mapa, desde que o novo também entenda o cabeçalho antigo: ligue o propagador `xray` em `OTEL_PROPAGATORS`.

> [!atencao] Medir também pesa
>
> Cada span ocupa memória, processador e dinheiro. Um span por volta de um laço de dez mil voltas gera dez mil spans por pedido, e o medidor fica mais pesado que o trabalho. Crie span para o que **espera por outro**: rede, disco, banco. Para o resto, um atributo com a contagem resolve.
