> [!definicao]
>
> Validar a instrumentação é ter um teste que **falha quando a telemetria some**. Sem ele, você descobre no pior momento.

> [!analogia] O extintor na parede
>
> Ele está lá há anos, e ninguém olha. Só no dia do incêndio alguém percebe que está vazio.
>
> Teste a pressão **antes**.

## 1. No teste automatizado

```ts frete.test.ts
import assert from "node:assert/strict";
import { test } from "node:test";
import { trace } from "@opentelemetry/api";
import { NodeSDK } from "@opentelemetry/sdk-node";
import { InMemorySpanExporter, SimpleSpanProcessor } from "@opentelemetry/sdk-trace";

const memoria = new InMemorySpanExporter();
const sdk = new NodeSDK({
  autoDetectResources: false,
  spanProcessors: [new SimpleSpanProcessor({ exporter: memoria })],
});
sdk.start();

function calcularFrete() {
  const span = trace.getTracer("loja").startSpan("calcular frete");
  span.setAttribute("loja.pedido.itens", 2);
  span.end();
}

test("o cálculo de frete cria um span com os itens", () => {
  calcularFrete();
  const [span] = memoria.getFinishedSpans();
  assert.equal(span?.name, "calcular frete");
  assert.equal(span?.attributes["loja.pedido.itens"], 2);
});
```

Use o **InMemorySpanExporter** só em teste. Ele guarda tudo e nunca limpa sozinho.

> [!atencao] Sem autoDetectResources: false, o teste falha
>
> Descobrir a máquina e o sistema leva alguns milissegundos, e o SDK espera isso para gravar o span. O teste olharia a memória cedo demais e a encontraria vazia.

## 2. Depois do deploy

```bash
# O Collector está de pé?
curl -fsS http://coletor:13133

# Um span de verdade consegue entrar?
otel-cli status --endpoint grpc://coletor:4317 --insecure --timeout 5s
```

> [!atencao] O otel-cli status sai com zero
>
> Mesmo sem conexão, o comando termina com código **0** e escreve o erro no JSON. Em script, procure o texto `"error": "rpc` ou use o teste seguinte, que olha o destino.

## 3. O caminho inteiro

```bash
ID=$(openssl rand -hex 16)
AGORA=$(date +%s)

curl -fsS http://coletor:4318/v1/traces \
  -H 'Content-Type: application/json' \
  -d "{\"resourceSpans\":[{\"resource\":{\"attributes\":[{\"key\":\"service.name\",\"value\":{\"stringValue\":\"sonda\"}}]},\"scopeSpans\":[{\"spans\":[{\"traceId\":\"$ID\",\"spanId\":\"$(openssl rand -hex 8)\",\"name\":\"sonda\",\"kind\":1,\"startTimeUnixNano\":\"${AGORA}000000000\",\"endTimeUnixNano\":\"$((AGORA + 1))000000000\"}]}]}]}"

sleep 5
curl -fsS "http://jaeger:16686/api/v3/traces/$ID" > /dev/null && echo "chegou"
```

Se a amostragem estiver ligada no Collector, crie uma regra que sempre guarde o serviço `sonda`.

> [!sim] Alerta de silêncio
>
> O serviço está recebendo requisições, mas os spans aceitos pelo Collector foram a zero? Avise. **Ausência de dados** também é um sinal.
