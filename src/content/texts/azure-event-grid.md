> [!definicao]
>
> O **Azure Event Grid** entrega **avisos**: *"um arquivo foi criado"*, *"um segredo vai vencer"*. Quem se interessa **assina**, e o aviso chega sozinho, em segundos.

> [!analogia] Campainha
>
> Sem ela, você iria à porta a cada minuto para ver se chegou alguém. Com ela, fica em paz até **tocar**. A campainha não traz a encomenda: só avisa que ela está **lá embaixo**.

```animacao
campainha
```

## Avisos que já existem

| Origem | Avisa quando |
| --- | --- |
| [Blob Storage](/conceitos/azure-blob-storage) | Um arquivo é criado ou apagado |
| [Key Vault](/conceitos/azure-key-vault) | Um segredo está perto de vencer |
| Assinatura do Azure | Um recurso é criado, alterado ou apagado |
| [Container Registry](/conceitos/azure-container-registry) | Uma imagem chega |

## Ligar: arquivo novo vira mensagem

```hcl aviso-de-arquivo.tf
resource "azurerm_eventgrid_system_topic" "arquivos" {
  name                = "evgt-arquivos"
  resource_group_name = azurerm_resource_group.loja.name
  location            = azurerm_resource_group.loja.location
  source_resource_id  = azurerm_storage_account.loja.id
  topic_type          = "Microsoft.Storage.StorageAccounts"

  identity {
    type = "SystemAssigned"
  }
}

resource "azurerm_eventgrid_system_topic_event_subscription" "uploads" {
  name                  = "uploads-para-fila"
  system_topic          = azurerm_eventgrid_system_topic.arquivos.name
  resource_group_name   = azurerm_resource_group.loja.name
  event_delivery_schema = "CloudEventSchemaV1_0"
  included_event_types  = ["Microsoft.Storage.BlobCreated"]
  service_bus_queue_id  = azurerm_servicebus_queue.uploads.id

  delivery_identity {
    type = "SystemAssigned"
  }

  subject_filter {
    subject_begins_with = "/blobServices/default/containers/uploads/"
  }

  retry_policy {
    max_delivery_attempts = 30
    event_time_to_live    = 1440 # minutos: 24 horas
  }

  storage_blob_dead_letter_destination {
    storage_account_id          = azurerm_storage_account.loja.id
    storage_blob_container_name = "avisos-perdidos"
  }

  dead_letter_identity {
    type = "SystemAssigned"
  }
}

resource "azurerm_servicebus_queue" "uploads" {
  name         = "uploads"
  namespace_id = azurerm_servicebus_namespace.loja.id
}
```

A identidade do tópico precisa dos papéis **Service Bus Data Sender** na fila e **Storage Blob Data Contributor** no contêiner de perdidos.

Por que uma fila no meio, e não a função direto? A fila **segura o tranco**: mil arquivos de uma vez viram mil itens em espera, e não mil funções ao mesmo tempo.

## O que chega

```json aviso.json
{
  "specversion": "1.0",
  "type": "Microsoft.Storage.BlobCreated",
  "source": "/subscriptions/.../storageAccounts/stloja",
  "subject": "/blobServices/default/containers/uploads/blobs/cli-42/foto.jpg",
  "id": "9aeb0fdf-c01e-0131-0922-9eb54906e209",
  "time": "2026-12-26T14:04:00Z",
  "data": { "contentLength": 524288, "url": "https://stloja.blob.core.windows.net/uploads/cli-42/foto.jpg" }
}
```

O formato **CloudEvents** é um padrão aberto. Prefira-o ao esquema próprio do Event Grid.

## Os seus próprios avisos

Um **custom topic** recebe eventos da **sua** aplicação. Para a sala de aula é ótimo. Entre serviços de negócio, em que a perda dói, o [Service Bus](/conceitos/azure-service-bus) costuma ser melhor.

> [!atencao] O webhook que não ativa
>
> Ao assinar com uma URL sua, o Event Grid faz antes um teste: manda um `OPTIONS` com `WebHook-Request-Origin`, e você responde com `WebHook-Allowed-Origin`. Sem isso, a assinatura **não é criada**. O consumidor tem 30 segundos para responder a cada entrega: receba, guarde e responda `200`.

> [!atencao] Duas vezes, fora de ordem
>
> A entrega é **pelo menos uma vez**, sem ordem garantida. Use o `id` para descartar repetidos e não suponha que *criado* chega antes de *apagado*.
