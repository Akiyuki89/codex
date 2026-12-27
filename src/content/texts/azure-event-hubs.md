> [!definicao]
>
> O **Azure Event Hubs** recebe **fluxos enormes** de eventos (cliques, sensores, logs), guarda por alguns dias e deixa vários leitores passarem por eles, cada um no seu ritmo.

> [!analogia] Câmera de segurança
>
> Ela **grava sem parar**. A polícia, o síndico e o seguro assistem à **mesma fita**, cada um de um ponto. Assistir não apaga. E, depois de sete dias, a fita é regravada.

```animacao
fita-da-camera
```

## Níveis

| | Basic | Standard | Premium | Dedicated |
| --- | --- | --- | --- | --- |
| Guarda por até | 1 dia | 7 dias | 90 dias | 90 dias |
| Grupos de leitura por hub | 1 | 20 | 100 | 1.000 |
| Protocolo Kafka | Não | Sim | Sim | Sim |
| Aumentar partições depois | Não | Não | Sim | Sim |

No Standard, a capacidade é comprada em **throughput units**: cada uma aceita **1 MB/s** entrando e 2 MB/s saindo.

```hcl hub.tf
resource "azurerm_eventhub_namespace" "loja" {
  name                     = "evhns-loja"
  resource_group_name      = azurerm_resource_group.loja.name
  location                 = azurerm_resource_group.loja.location
  sku                      = "Standard"
  capacity                 = 1
  auto_inflate_enabled     = true
  maximum_throughput_units = 8
}

resource "azurerm_eventhub" "cliques" {
  name            = "cliques"
  namespace_id    = azurerm_eventhub_namespace.loja.id
  partition_count = 8

  retention_description {
    cleanup_policy          = "Delete"
    retention_time_in_hours = 72
  }
}

resource "azurerm_eventhub_consumer_group" "recomendacao" {
  name                = "recomendacao"
  namespace_name      = azurerm_eventhub_namespace.loja.name
  eventhub_name       = azurerm_eventhub.cliques.name
  resource_group_name = azurerm_resource_group.loja.name
}
```

## Enviar

```ts enviar.ts
import { EventHubProducerClient } from "@azure/event-hubs";
import { DefaultAzureCredential } from "@azure/identity";

const produtor = new EventHubProducerClient("evhns-loja.servicebus.windows.net", "cliques", new DefaultAzureCredential());

export async function enviarCliques(visitanteId: string, cliques: { pagina: string; em: string }[]) {
  // mesma chave, mesma partição: a ordem deste visitante é mantida
  let lote = await produtor.createBatch({ partitionKey: visitanteId });
  for (const clique of cliques) {
    if (lote.tryAdd({ body: clique })) continue;
    await produtor.sendBatch(lote);
    lote = await produtor.createBatch({ partitionKey: visitanteId });
    if (!lote.tryAdd({ body: clique })) throw new Error("evento grande demais");
  }
  if (lote.count > 0) await produtor.sendBatch(lote);
}
```

## Ler e marcar onde parou

```ts ler.ts
import { EventHubConsumerClient, earliestEventPosition } from "@azure/event-hubs";
import { BlobCheckpointStore } from "@azure/eventhubs-checkpointstore-blob";
import { DefaultAzureCredential } from "@azure/identity";
import { ContainerClient } from "@azure/storage-blob";

const credencial = new DefaultAzureCredential();
const marcas = new BlobCheckpointStore(new ContainerClient("https://stloja.blob.core.windows.net/marcas", credencial));
const leitor = new EventHubConsumerClient("recomendacao", "evhns-loja.servicebus.windows.net", "cliques", credencial, marcas);

leitor.subscribe(
  {
    processEvents: async (eventos, contexto) => {
      if (eventos.length === 0) return;
      console.log(`partição ${contexto.partitionId}: ${eventos.length} eventos`);
      await contexto.updateCheckpoint(eventos.at(-1)!); // só depois de tratar
    },
    processError: async (erro) => console.error(erro),
  },
  { startPosition: earliestEventPosition, maxBatchSize: 100 },
);
```

Suba três cópias deste programa, e elas **dividem as partições** entre si. Com 8 partições, a nona cópia fica parada.

## Já usa Kafka?

Aponte o cliente para `evhns-loja.servicebus.windows.net:9093`, com `SASL_SSL`. O código quase não muda. *Tópico* do Kafka é *event hub* aqui.

> [!atencao] Escolher partições é quase definitivo
>
> No Standard, o número **não muda** depois. Poucas limitam o paralelismo. Pense no pico: uma partição para cada MB/s, com folga.

> [!sim] Guardar tudo para depois
>
> O **Capture** grava o fluxo no [Data Lake](/conceitos/azure-data-lake-storage), em arquivos Avro, sem código. Quando alguém pedir uma análise de seis meses, ela existe.
