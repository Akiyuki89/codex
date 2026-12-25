## O modelo

> [!definicao]
>
> **AWS Lambda** e **Azure Functions** executam uma função em resposta a um **evento**: uma requisição HTTP, um arquivo novo, uma mensagem na fila ou um horário.

```fluxo
Evento chega
Provedor prepara o ambiente
Sua função executa
Ambiente fica à espera do próximo
```

## AWS Lambda

O ponto de partida é um **handler**, a função que recebe o evento. As origens mais comuns são API Gateway, SQS, SNS, EventBridge, S3 e Kafka.

```js index.mjs
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, PutCommand } from "@aws-sdk/lib-dynamodb";

// Fora do handler: criado uma vez e reaproveitado entre execuções
const banco = DynamoDBDocumentClient.from(new DynamoDBClient({}));

// Recebe um lote de mensagens do SQS
export const handler = async (evento) => {
  const falhas = [];

  for (const { messageId, body } of evento.Records) {
    try {
      await banco.send(
        new PutCommand({ TableName: "pedidos", Item: JSON.parse(body) }),
      );
    } catch (erro) {
      console.error(messageId, erro);
      falhas.push({ itemIdentifier: messageId });
    }
  }

  // Só as mensagens que falharam voltam para a fila
  return { batchItemFailures: falhas };
};
```

A devolução parcial só funciona com a opção `ReportBatchItemFailures` ligada na integração com a fila.

> [!atencao] Só async/await
>
> A partir do Node.js 24, a Lambda **não aceita mais** handlers com callback.

### Os limites

Valores consultados em dezembro de 2026. Confira os atuais antes de decidir.

- **Tempo por execução:** 30 minutos. Eram 15 até novembro de 2026.
- **Memória:** de 128 MB a 10 GB. A CPU cresce junto.
- **Payload:** 6 MB na chamada síncrona e 1 MB na assíncrona.
- **Pacote:** 250 MB descompactado, ou 10 GB como imagem de contêiner.

### Cold start

É o tempo de preparar um ambiente novo. O **SnapStart**, que acelera isso em Java, Python e .NET, **não atende o Node.js**. O que funciona:

1. **Pacote pequeno:** junte e reduza o código com o esbuild.
2. **Só o necessário na inicialização:** importe apenas o que a função usa.
3. **Mais memória:** traz mais CPU, e a partida fica mais rápida.
4. **Provisioned concurrency:** ambientes já aquecidos, com custo fixo.

A inicialização também é cobrada. Carregar uma biblioteca enorme pesa no tempo **e** na conta.

---

## Azure Functions

A ideia é a mesma, com um estilo diferente: além do **trigger**, que dispara a função, há os **bindings**, conexões declaradas de entrada e saída. Você devolve um valor, e o Azure grava na fila ou no banco.

```js src/functions/pedidos.js
const { app, output } = require("@azure/functions");

const fila = output.storageQueue({
  queueName: "pedidos",
  connection: "AzureWebJobsStorage",
});

app.http("criarPedido", {
  methods: ["POST"],
  authLevel: "function",
  extraOutputs: [fila],
  handler: async (request, context) => {
    const pedido = await request.json();

    context.extraOutputs.set(fila, pedido); // o binding grava na fila
    return { status: 202, jsonBody: { recebido: true } };
  },
});
```

Esse é o **modelo v4** de programação, o indicado para projetos novos.

Na hora de escolher o plano:

- **Flex Consumption:** o recomendado para projetos novos. Escala a zero e cobra pelo uso.
- **Premium:** instâncias sempre aquecidas.
- **Dedicated:** roda em um App Service que você já paga.
- **Consumption:** o plano antigo. No Linux, será desativado em 30 de setembro de 2028.

Uma função HTTP precisa responder em até **230 segundos**, em qualquer plano. Para algo mais longo, responda `202` e continue em uma fila.

---

## Lado a lado

| | AWS Lambda | Azure Functions |
| --- | --- | --- |
| Integrações | SDK no código | Bindings declarados |
| Combina com | S3, SQS, DynamoDB, EventBridge | Service Bus, Cosmos DB, Blob Storage |
| Evitar cold start | Provisioned concurrency | Plano Premium ou instâncias sempre prontas no Flex |
| Escolha quando | O sistema já está na AWS | O sistema já está no Azure |

Na prática, a decisão segue a nuvem em que os seus dados já estão.

## Boas práticas

### 1. Espere eventos repetidos

Filas e eventos podem ser entregues mais de uma vez. A função precisa ser [idempotente](/conceitos/idempotencia).

### 2. Cuidado com o banco

Mil execuções simultâneas abrem mil conexões. Limite a concorrência ou use um intermediário, como o RDS Proxy.

### 3. Pense duas vezes antes de levar um framework inteiro

Dá para rodar Express ou NestJS em uma função, mas carregar tudo a cada cold start pesa. Um handler enxuto costuma bastar.
