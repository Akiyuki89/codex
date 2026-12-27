> [!definicao]
>
> Você vai publicar uma pequena loja **serverless**: uma API, uma fila, um trabalhador que escala de zero e um banco, tudo com **identidade gerenciada**.

> [!analogia] Lanchonete
>
> O caixa anota e entrega a **senha**: *"pedido aceito"*. A cozinha pega as comandas do **varal**. Sem comanda, o cozinheiro vai para casa. Encheu o varal? Chamam mais gente.

> [!nao] Ele cria recursos pagos
>
> O banco é o que mais pesa, com uns US$ 0,04 por hora. O resto quase não cobra parado. **Destrua no fim.**

```animacao
varal-de-comandas
```

## 1. A aplicação

```arvore
lab/
├── main.tf
├── recursos.tf
├── apps.tf
└── app/
    ├── Dockerfile
    ├── package.json
    ├── comum.js
    ├── api.js
    └── trabalhador.js
```

```json app/package.json
{
  "name": "loja-lab",
  "private": true,
  "type": "module",
  "dependencies": {
    "@azure/identity": "^4.0.0",
    "@azure/service-bus": "^7.9.0",
    "pg": "^8.13.0"
  }
}
```

```js app/comum.js
import { DefaultAzureCredential } from "@azure/identity";
import { ServiceBusClient } from "@azure/service-bus";
import pg from "pg";

const credencial = new DefaultAzureCredential();
const token = async () => (await credencial.getToken("https://ossrdbms-aad.database.windows.net/.default")).token;

// no seu computador, use PGPASSWORD e SERVICEBUS_CONNECTION; no Azure, a identidade
export const banco = new pg.Pool({
  password: process.env.PGPASSWORD ?? token,
  ssl: process.env.PGPASSWORD ? false : true,
  max: 5,
});

export const mensageria = process.env.SERVICEBUS_CONNECTION
  ? new ServiceBusClient(process.env.SERVICEBUS_CONNECTION)
  : new ServiceBusClient(process.env.SERVICEBUS_HOST, credencial);

// a trava evita que duas réplicas criem a tabela ao mesmo tempo
export const preparar = () =>
  banco.query(`
    SELECT pg_advisory_xact_lock(42);
    CREATE TABLE IF NOT EXISTS pedidos (
      id uuid PRIMARY KEY,
      item text NOT NULL,
      feito_em timestamptz NOT NULL DEFAULT now()
    );
  `);
```

```js app/api.js
import { randomUUID } from "node:crypto";
import http from "node:http";
import { banco, mensageria, preparar } from "./comum.js";

await preparar();
const fila = mensageria.createSender("pedidos");

const servidor = http.createServer(async (req, res) => {
  const responder = (status, corpo) => {
    res.writeHead(status, { "content-type": "application/json" });
    res.end(JSON.stringify(corpo));
  };

  try {
    if (req.url === "/saude") return responder(200, { ok: true });

    if (req.method === "GET" && req.url === "/pedidos") {
      const { rows } = await banco.query("SELECT * FROM pedidos ORDER BY feito_em DESC LIMIT 20");
      return responder(200, rows);
    }

    if (req.method === "POST" && req.url === "/pedidos") {
      let corpo = "";
      for await (const parte of req) {
        corpo += parte;
        if (corpo.length > 10_000) return responder(413, { erro: "grande demais" });
      }
      const { item } = JSON.parse(corpo);
      if (typeof item !== "string" || !item) return responder(400, { erro: "falta o item" });

      const id = randomUUID();
      await fila.sendMessages({ messageId: id, body: { id, item } });
      return responder(202, { id, situacao: "aceito" });
    }

    return responder(404, { erro: "não existe" });
  } catch (erro) {
    if (erro instanceof SyntaxError) return responder(400, { erro: "JSON inválido" });
    console.error(erro);
    return responder(500, { erro: "falhou" });
  }
});

servidor.listen(3000, () => console.log("ouvindo na 3000"));
process.once("SIGTERM", () => servidor.close(() => process.exit(0)));
```

```js app/trabalhador.js
import { banco, mensageria, preparar } from "./comum.js";

await preparar();
const receptor = mensageria.createReceiver("pedidos");

const assinatura = receptor.subscribe(
  {
    processMessage: async ({ body }) => {
      if (body.item === "defeito") throw new Error("este item sempre falha");
      await new Promise((ok) => setTimeout(ok, 1_000)); // finge um trabalho demorado
      // a mesma mensagem duas vezes? a segunda não faz nada
      await banco.query("INSERT INTO pedidos (id, item) VALUES ($1, $2) ON CONFLICT (id) DO NOTHING", [body.id, body.item]);
      console.log("feito", body.id);
    },
    processError: async ({ error }) => console.error("erro", error.message),
  },
  { maxConcurrentCalls: 5 },
);

process.once("SIGTERM", async () => {
  await assinatura.close();
  await mensageria.close();
  await banco.end();
  process.exit(0);
});
```

```dockerfile app/Dockerfile
FROM node:24-alpine
WORKDIR /app
COPY package.json ./
RUN npm install --omit=dev --no-audit --no-fund
COPY *.js ./
USER node
CMD ["node", "api.js"]
```

Uma imagem só. O trabalhador usa a **mesma**, com outro comando.

## 2. A infraestrutura

```hcl main.tf
terraform {
  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~> 5.16"
    }
    random = {
      source  = "hashicorp/random"
      version = "~> 3.9"
    }
  }
}

provider "azurerm" {
  features {}
  subscription_id                 = var.subscription_id
  resource_provider_registrations = "extended"
}

variable "subscription_id" {
  type = string
}

data "azurerm_client_config" "eu" {}

# nomes de ACR, banco e fila são únicos no mundo inteiro
resource "random_string" "sufixo" {
  length  = 6
  upper   = false
  special = false
}

resource "azurerm_resource_group" "lab" {
  name     = "rg-lab-aca"
  location = "brazilsouth"
  tags     = { finalidade = "laboratorio" }
}

output "registro" {
  value = azurerm_container_registry.lab.name
}

output "api" {
  value = "https://${azurerm_container_app.api.ingress[0].fqdn}"
}
```

```hcl recursos.tf
resource "azurerm_user_assigned_identity" "app" {
  name                = "id-lab"
  resource_group_name = azurerm_resource_group.lab.name
  location            = azurerm_resource_group.lab.location
}

resource "azurerm_container_registry" "lab" {
  name                = "acrlab${random_string.sufixo.result}"
  resource_group_name = azurerm_resource_group.lab.name
  location            = azurerm_resource_group.lab.location
  sku                 = "Basic"
}

resource "azurerm_servicebus_namespace" "lab" {
  name                = "sb-lab-${random_string.sufixo.result}"
  resource_group_name = azurerm_resource_group.lab.name
  location            = azurerm_resource_group.lab.location
  sku                 = "Standard"
  local_auth_enabled  = false
}

resource "azurerm_servicebus_queue" "pedidos" {
  name               = "pedidos"
  namespace_id       = azurerm_servicebus_namespace.lab.id
  max_delivery_count = 3
}

resource "azurerm_postgresql_flexible_server" "lab" {
  name                          = "psql-lab-${random_string.sufixo.result}"
  resource_group_name           = azurerm_resource_group.lab.name
  location                      = azurerm_resource_group.lab.location
  version                       = "17"
  sku_name                      = "B_Standard_B1ms"
  storage_mb                    = 32768
  public_network_access_enabled = true # só no laboratório

  authentication {
    active_directory_auth_enabled = true
    password_auth_enabled         = false
    tenant_id                     = data.azurerm_client_config.eu.tenant_id
  }

  lifecycle {
    ignore_changes = [zone]
  }
}

resource "azurerm_postgresql_flexible_server_database" "loja" {
  name      = "loja"
  server_id = azurerm_postgresql_flexible_server.lab.id
}

# 0.0.0.0 é um apelido: "serviços do Azure"
resource "azurerm_postgresql_flexible_server_firewall_rule" "azure" {
  name             = "servicos-do-azure"
  server_id        = azurerm_postgresql_flexible_server.lab.id
  start_ip_address = "0.0.0.0"
  end_ip_address   = "0.0.0.0"
}

# administradora só para caber no laboratório; em produção, um papel comum
resource "azurerm_postgresql_flexible_server_active_directory_administrator" "app" {
  server_name         = azurerm_postgresql_flexible_server.lab.name
  resource_group_name = azurerm_resource_group.lab.name
  tenant_id           = data.azurerm_client_config.eu.tenant_id
  object_id           = azurerm_user_assigned_identity.app.principal_id
  principal_name      = azurerm_user_assigned_identity.app.name
  principal_type      = "ServicePrincipal"
}

resource "azurerm_role_assignment" "imagem" {
  scope                = azurerm_container_registry.lab.id
  role_definition_name = "AcrPull"
  principal_id         = azurerm_user_assigned_identity.app.principal_id
}

# envia, recebe e conta mensagens (a contagem é o que faz escalar)
resource "azurerm_role_assignment" "fila" {
  scope                = azurerm_servicebus_queue.pedidos.id
  role_definition_name = "Azure Service Bus Data Owner"
  principal_id         = azurerm_user_assigned_identity.app.principal_id
}
```

```hcl apps.tf
resource "azurerm_log_analytics_workspace" "lab" {
  name                = "log-lab"
  resource_group_name = azurerm_resource_group.lab.name
  location            = azurerm_resource_group.lab.location
  retention_in_days   = 30
}

resource "azurerm_container_app_environment" "lab" {
  name                       = "cae-lab"
  resource_group_name        = azurerm_resource_group.lab.name
  location                   = azurerm_resource_group.lab.location
  logs_destination           = "log-analytics"
  log_analytics_workspace_id = azurerm_log_analytics_workspace.lab.id
}

locals {
  imagem = "${azurerm_container_registry.lab.login_server}/loja:v1"
  ambiente = {
    AZURE_CLIENT_ID = azurerm_user_assigned_identity.app.client_id
    SERVICEBUS_HOST = "${azurerm_servicebus_namespace.lab.name}.servicebus.windows.net"
    PGHOST          = azurerm_postgresql_flexible_server.lab.fqdn
    PGDATABASE      = azurerm_postgresql_flexible_server_database.loja.name
    PGUSER          = azurerm_user_assigned_identity.app.name
  }
}

resource "azurerm_container_app" "api" {
  name                         = "api"
  resource_group_name          = azurerm_resource_group.lab.name
  container_app_environment_id = azurerm_container_app_environment.lab.id
  revision_mode                = "Single"

  identity {
    type         = "UserAssigned"
    identity_ids = [azurerm_user_assigned_identity.app.id]
  }

  registry {
    server   = azurerm_container_registry.lab.login_server
    identity = azurerm_user_assigned_identity.app.id
  }

  ingress {
    external_enabled = true
    target_port      = 3000

    traffic_weight {
      latest_revision = true
      percentage      = 100
    }
  }

  template {
    min_replicas = 1
    max_replicas = 3

    container {
      name   = "api"
      image  = local.imagem
      cpu    = 0.25
      memory = "0.5Gi"

      dynamic "env" {
        for_each = local.ambiente
        content {
          name  = env.key
          value = env.value
        }
      }

      readiness_probe {
        transport = "HTTP"
        port      = 3000
        path      = "/saude"
      }
    }
  }

  depends_on = [
    azurerm_role_assignment.imagem,
    azurerm_role_assignment.fila,
    azurerm_postgresql_flexible_server_active_directory_administrator.app,
    azurerm_postgresql_flexible_server_firewall_rule.azure,
  ]
}

resource "azurerm_container_app" "trabalhador" {
  name                         = "trabalhador"
  resource_group_name          = azurerm_resource_group.lab.name
  container_app_environment_id = azurerm_container_app_environment.lab.id
  revision_mode                = "Single"

  identity {
    type         = "UserAssigned"
    identity_ids = [azurerm_user_assigned_identity.app.id]
  }

  registry {
    server   = azurerm_container_registry.lab.login_server
    identity = azurerm_user_assigned_identity.app.id
  }

  template {
    min_replicas = 0
    max_replicas = 10

    container {
      name    = "trabalhador"
      image   = local.imagem
      command = ["node", "trabalhador.js"]
      cpu     = 0.25
      memory  = "0.5Gi"

      dynamic "env" {
        for_each = local.ambiente
        content {
          name  = env.key
          value = env.value
        }
      }
    }

    custom_scale_rule {
      name             = "fila"
      custom_rule_type = "azure-servicebus"
      identity_id      = azurerm_user_assigned_identity.app.id
      metadata = {
        namespace    = azurerm_servicebus_namespace.lab.name
        queueName    = azurerm_servicebus_queue.pedidos.name
        messageCount = "10"
      }
    }
  }

  depends_on = [azurerm_container_app.api]
}
```

## 3. Subir

A imagem precisa existir **antes** do app. Por isso, crie primeiro só o registro:

```bash
export TF_VAR_subscription_id=$(az account show --query id --output tsv)
terraform init
terraform apply -target=azurerm_container_registry.lab

ACR=$(az acr list --resource-group rg-lab-aca --query "[0].name" --output tsv)
az acr build --registry "$ACR" --image loja:v1 app

terraform apply
```

> [!atencao] `-target` é exceção
>
> Ele serve para este ovo e a galinha. No dia a dia, o pipeline constrói a imagem, e o Terraform só recebe o nome dela.

## 4. Pedir

```bash
API=$(terraform output -raw api)
curl -s -X POST "$API/pedidos" -d '{"item":"tenis"}'
sleep 60
curl -s "$API/pedidos"
```

A resposta do primeiro é `202`: **aceito**, e não **pronto**. O trabalhador estava em zero e precisa acordar.

## 5. Encher o varal

```bash
seq 300 | xargs -P 20 -I{} curl -s -o /dev/null -X POST "$API/pedidos" -d '{"item":"camisa {}"}'
watch -n 5 az containerapp replica list --name trabalhador --resource-group rg-lab-aca \
  --query "length(@)" --output tsv
```

As réplicas sobem de 0 a até 10, e voltam a zero alguns minutos depois de a fila esvaziar.

## 6. Quebre de propósito

```bash
curl -s -X POST "$API/pedidos" -d '{"item":"defeito"}'
az servicebus queue show --resource-group rg-lab-aca --namespace-name "sb-lab-XXXXXX" --name pedidos \
  --query "countDetails.deadLetterMessageCount"
```

Depois de três tentativas, a mensagem está na [dead-letter](/conceitos/locks-e-dlq-no-service-bus), e as outras **continuaram** passando.

| Mude | Preveja |
| --- | --- |
| Tirar a `custom_scale_rule` | Quem acorda o trabalhador? |
| Tirar o `ON CONFLICT` | O que faz uma mensagem repetida? |
| Tirar o papel da fila | Qual erro aparece, e onde? |

## 7. Os logs, e o fim

```kql logs.kql
ContainerAppConsoleLogs_CL
| where TimeGenerated > ago(30m)
| where ContainerAppName_s == "trabalhador"
| project TimeGenerated, RevisionName_s, Log_s
| order by TimeGenerated desc
```

```bash
terraform destroy
```

> [!sim] Próximo passo
>
> Ponha o ambiente em uma VNet e o banco em um [private endpoint](/conceitos/private-endpoint). O código **não muda**. Essa é a graça de usar nomes e identidade.
