> [!definicao]
>
> O **Azure Service Bus** é um serviço de mensagens entre sistemas. Quem envia **não espera** quem recebe, e nada se perde se o outro estiver fora do ar.

> [!analogia] Correio com aviso de recebimento
>
> Você deixa a carta e vai embora. O carteiro entrega e **espera a assinatura**. Ninguém em casa? A carta volta para a agência e sai de novo amanhã. Ela só é dada por entregue com o recibo **assinado**.

```animacao
correio-com-recibo
```

## Fila ou tópico

| | Fila | Tópico |
| --- | --- | --- |
| Quem recebe | **Um** entre os consumidores | **Todas** as assinaturas, uma cópia cada |
| Pense em | *"Alguém cobre este pedido"* | *"Um pedido foi criado"* |
| Verbo | Ordem | Notícia |

## Níveis

| | Basic | Standard | Premium |
| --- | --- | --- | --- |
| Tópicos | Não | Sim | Sim |
| Mensagem de até | 256 KB | 256 KB | **100 MB** |
| [Private endpoint](/conceitos/private-endpoint) | Não | Não | Sim |
| Desempenho | Dividido com outros | Dividido com outros | **Só seu** |
| Preço (Brazil South, dez. 2026) | Por operação | US$ 10 por mês, mais operações | US$ 0,93 por hora |

## Criar

```hcl barramento.tf
resource "azurerm_servicebus_namespace" "loja" {
  name                = "sb-loja-prod"
  resource_group_name = azurerm_resource_group.loja.name
  location            = azurerm_resource_group.loja.location
  sku                 = "Standard"
  local_auth_enabled  = false # sem connection string
}

resource "azurerm_servicebus_queue" "pedidos" {
  name                                 = "pedidos"
  namespace_id                         = azurerm_servicebus_namespace.loja.id
  max_delivery_count                   = 5
  lock_duration                        = "PT1M"
  dead_lettering_on_message_expiration = true
  requires_duplicate_detection         = true
}

resource "azurerm_servicebus_topic" "eventos" {
  name         = "eventos"
  namespace_id = azurerm_servicebus_namespace.loja.id
}

resource "azurerm_servicebus_subscription" "estoque" {
  name               = "estoque"
  topic_id           = azurerm_servicebus_topic.eventos.id
  max_delivery_count = 5
}

# o estoque só quer saber de pedidos
resource "azurerm_servicebus_subscription_rule" "so_pedidos" {
  name            = "so-pedidos"
  subscription_id = azurerm_servicebus_subscription.estoque.id
  filter_type     = "SqlFilter"
  sql_filter      = "tipo = 'PedidoCriado' OR tipo = 'PedidoCancelado'"
}

resource "azurerm_role_assignment" "envia" {
  scope                = azurerm_servicebus_queue.pedidos.id
  role_definition_name = "Azure Service Bus Data Sender"
  principal_id         = azurerm_user_assigned_identity.app.principal_id
}
```

## Enviar e receber

```ts enviar.ts
import { DefaultAzureCredential } from "@azure/identity";
import { ServiceBusClient } from "@azure/service-bus";

const cliente = new ServiceBusClient("sb-loja-prod.servicebus.windows.net", new DefaultAzureCredential());
const fila = cliente.createSender("pedidos"); // um por aplicação, e não um por mensagem

export async function enfileirar(pedido: { id: string; total: number }) {
  await fila.sendMessages({
    messageId: pedido.id, // permite descartar repetidas
    contentType: "application/json",
    subject: "CobrarPedido",
    body: pedido,
    timeToLive: 24 * 60 * 60 * 1000,
  });
}
```

```ts receber.ts
import { DefaultAzureCredential } from "@azure/identity";
import { ServiceBusClient } from "@azure/service-bus";

const cliente = new ServiceBusClient("sb-loja-prod.servicebus.windows.net", new DefaultAzureCredential());
const receptor = cliente.createReceiver("pedidos", { maxAutoLockRenewalDurationInMs: 5 * 60_000 });

const assinatura = receptor.subscribe(
  {
    // terminou sem erro? confirma sozinho. Lançou erro? devolve para a fila
    processMessage: async (mensagem) => {
      console.log("cobrando", mensagem.body.id, "tentativa", (mensagem.deliveryCount ?? 0) + 1);
    },
    processError: async ({ error, errorSource }) => console.error(errorSource, error),
  },
  { maxConcurrentCalls: 10 },
);

process.once("SIGTERM", async () => {
  await assinatura.close(); // para de pegar novas e termina as atuais
  await receptor.close();
  await cliente.close();
});
```

Para testar no seu computador, a Microsoft oferece um **emulador** em contêiner, que não custa nada.

> [!atencao] Assinatura sem mensagens
>
> O tópico descarta o que chega **antes** de existir uma assinatura, e também o que nenhum filtro aceita. Crie as assinaturas primeiro e confira se `tipo` vai em `applicationProperties`, e não no corpo: o filtro **não lê o corpo**.

> [!nao] O arquivo inteiro na mensagem
>
> Um PDF de 5 MB não cabe no Standard. Guarde no [Blob](/conceitos/azure-blob-storage) e mande só o **endereço**. Esse truque se chama *claim check*.
