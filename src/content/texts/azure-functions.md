> [!definicao]
>
> O **Azure Functions** executa **uma função** sua quando um **evento** acontece: chegou um pedido HTTP, uma mensagem, um arquivo, ou deu a hora.

> [!analogia] Luz com sensor
>
> Ninguém fica no corredor esperando para acender a luz. Alguém passa, o **sensor** percebe, a luz **acende**, e apaga depois. Você paga só pelo tempo aceso.

```animacao
luz-com-sensor
```

## Gatilhos e bindings

- **Gatilho** (*trigger*): o que **acorda** a função. É sempre **um**.
- **Binding** de entrada: um dado que já chega **na mão**.
- **Binding** de saída: um dado que ela **entrega** sem você abrir conexão.

| Gatilho | Acorda quando |
| --- | --- |
| **HTTP** | Alguém chama o endereço |
| **Timer** | Dá a hora |
| **Service Bus** | Chega mensagem na fila |
| **Event Grid** e **Blob** | Um arquivo é criado |
| **Event Hubs** | Chega um lote de eventos |
| **Cosmos DB** | Um documento muda |

## Escrever

```ts src/functions/pedidos.ts
import { app, output, type HttpRequest, type InvocationContext } from "@azure/functions";

const fila = output.serviceBusQueue({ queueName: "pedidos", connection: "BARRAMENTO" });

// recebe o pedido, põe na fila e responde na hora
app.http("criarPedido", {
  methods: ["POST"],
  authLevel: "anonymous", // quem confere o login é a camada da frente
  route: "pedidos",
  extraOutputs: [fila],
  handler: async (req: HttpRequest, ctx: InvocationContext) => {
    const pedido = (await req.json()) as { id?: string };
    if (!pedido.id) return { status: 400, jsonBody: { erro: "id é obrigatório" } };

    ctx.extraOutputs.set(fila, pedido);
    return { status: 202, jsonBody: { id: pedido.id } };
  },
});

// acorda para cada mensagem
app.serviceBusQueue("processarPedido", {
  queueName: "pedidos",
  connection: "BARRAMENTO",
  handler: async (mensagem: unknown, ctx) => {
    ctx.log("processando", mensagem);
  },
});

// acorda às 5h em UTC, que são 2h em Brasília
app.timer("fechamento", {
  schedule: "0 0 5 * * *",
  handler: async (_timer, ctx) => ctx.log("fechando o dia"),
});
```

O agendamento tem **seis** campos: o primeiro são os **segundos**.

## Criar no Azure

```hcl function.tf
resource "azurerm_service_plan" "funcoes" {
  name                = "asp-funcoes"
  resource_group_name = azurerm_resource_group.loja.name
  location            = azurerm_resource_group.loja.location
  os_type             = "Linux"
  sku_name            = "FC1" # Flex Consumption
}

resource "azurerm_storage_container" "pacotes" {
  name               = "pacotes"
  storage_account_id = azurerm_storage_account.loja.id
}

resource "azurerm_function_app_flex_consumption" "pedidos" {
  name                = "func-loja-pedidos"
  resource_group_name = azurerm_resource_group.loja.name
  location            = azurerm_resource_group.loja.location
  service_plan_id     = azurerm_service_plan.funcoes.id

  runtime_name    = "node"
  runtime_version = "24"

  storage_container_type            = "blobContainer"
  storage_container_endpoint        = "${azurerm_storage_account.loja.primary_blob_endpoint}${azurerm_storage_container.pacotes.name}"
  storage_authentication_type       = "UserAssignedIdentity"
  storage_user_assigned_identity_id = azurerm_user_assigned_identity.app.id

  instance_memory_in_mb  = 2048
  maximum_instance_count = 100

  app_settings = {
    # sem senha: só o endereço e qual identidade usar
    BARRAMENTO__fullyQualifiedNamespace = "sb-loja-prod.servicebus.windows.net"
    BARRAMENTO__credential              = "managedidentity"
    BARRAMENTO__clientId                = azurerm_user_assigned_identity.app.client_id
  }

  identity {
    type         = "UserAssigned"
    identity_ids = [azurerm_user_assigned_identity.app.id]
  }

  site_config {}
}
```

Os dois traços baixos (`BARRAMENTO__...`) dizem ao Functions para montar a conexão pela [identidade](/conceitos/managed-identities), que precisa dos papéis **Azure Service Bus Data Receiver** e **Data Sender**.

> [!atencao] Duas vezes o mesmo pedido
>
> A fila entrega **pelo menos** uma vez. Se a função cair depois de cobrar e antes de confirmar, ela roda **de novo**. Confira se o pedido já foi tratado antes de cobrar. A ideia está em [idempotência](/conceitos/idempotencia).

> [!nao] Função que espera
>
> `await` de cinco minutos por outro sistema é pagar para ficar parado, e no HTTP a resposta precisa sair em até **230 segundos**. Para processos longos, use [Durable Functions](/conceitos/durable-functions).
