> [!definicao]
>
> **Instrumentar** é fazer o código emitir telemetria. A forma **automática** observa bibliotecas conhecidas. A **manual** é você marcando os trechos do seu negócio.

> [!analogia] Câmera e legenda
>
> A câmera da portaria grava **toda** entrada e saída sem ninguém pedir. Mas ela não sabe que aquela pessoa é o encanador que veio consertar o vazamento.
>
> A automática é a câmera. A manual é a legenda que explica o que está acontecendo.

```animacao
camera-e-legenda
```

## Ligando a automática no Node

```bash
npm i @opentelemetry/api @opentelemetry/sdk-node \
  @opentelemetry/auto-instrumentations-node
```

```js instrumentacao.mjs
import { NodeSDK } from "@opentelemetry/sdk-node";
import {
  getNodeAutoInstrumentations,
} from "@opentelemetry/auto-instrumentations-node";

const sdk = new NodeSDK({
  instrumentations: [
    getNodeAutoInstrumentations({
      // Um span por arquivo lido é barulho demais
      "@opentelemetry/instrumentation-fs": { enabled: false },
    }),
  ],
});

sdk.start();

// Envia o que ainda está na memória antes de sair
process.once("SIGTERM", async () => {
  await sdk.shutdown();
  process.exit(0);
});
```

```bash package.json com "type": "module"
export OTEL_SERVICE_NAME=pedidos
export OTEL_EXPORTER_OTLP_ENDPOINT=http://localhost:4318
node --experimental-loader=@opentelemetry/instrumentation/hook.mjs \
  --import ./instrumentacao.mjs app.mjs
```

```bash Projeto com require
export OTEL_SERVICE_NAME=pedidos
export OTEL_EXPORTER_OTLP_ENDPOINT=http://localhost:4318
node --import ./instrumentacao.mjs app.cjs
```

## Por que o hook importa

Testamos o mesmo servidor Express dos dois jeitos, em um projeto com `import`:

| Partida | Nome do span |
| --- | --- |
| Só `--import` | `POST` |
| `--import` mais o hook | `POST /pedidos/:id` |

Sem o hook, o trace até aparece, mas **sem a rota**. Todas as telas viram um único `POST`, e não dá para saber qual ficou lenta.

## O que cada uma enxerga

| | Automática | Manual |
| --- | --- | --- |
| Requisição HTTP | ✓ | |
| Consulta ao banco | ✓ | |
| “Calcular frete” | | ✓ |
| Número do pedido | | ✓ |
| Trabalho para ligar | Um arquivo | Em cada trecho |

> [!sim] Use as duas
>
> Comece pela automática. Depois, acrescente spans manuais **onde a automática deixou um buraco**.

> [!atencao] Existe uma função mais nova
>
> O pacote `sdk-node` está trazendo `startNodeSdk()`, que também lê configuração em YAML e deve substituir `new NodeSDK()`. Por enquanto, a própria documentação avisa que ela ainda está em desenvolvimento.
