> [!definicao]
>
> Você vai publicar uma pequena loja **sem servidor**: uma API pública, um tópico, um trabalhador privado e um banco PostgreSQL, tudo com identidade no lugar de senha.

> [!analogia] A lanchonete e as comandas
>
> O caixa anota, entrega uma **senha** e diz "pedido aceito". A comanda vai para o **varal**. A cozinha só acende o fogo quando há comanda. E se a mesma comanda aparecer duas vezes, a cozinheira **reconhece o número** e não faz outro lanche.

> [!nao] Ele cria recursos pagos
>
> O banco é o que pesa: poucos centavos de dólar por hora. O resto quase não cobra parado. **Destrua no fim.**

```animacao
senha-da-lanchonete
```

## 1. O programa

```arvore
lab/
├── main.tf
├── dados.tf
├── servicos.tf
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
    "@google-cloud/cloud-sql-connector": "^1.13.0",
    "@google-cloud/pubsub": "^6.5.0",
    "pg": "^8.23.0"
  }
}
```

```js app/comum.js
import http from "node:http";
import { AuthTypes, Connector, IpAddressTypes } from "@google-cloud/cloud-sql-connector";
import pg from "pg";

// no Google Cloud, a identidade abre o banco. No seu computador, PGHOST e PGPASSWORD
async function conexao() {
  if (!process.env.INSTANCIA) return {};
  const conector = new Connector();
  return conector.getOptions({
    instanceConnectionName: process.env.INSTANCIA,
    ipType: IpAddressTypes.PUBLIC,
    authType: AuthTypes.IAM,
  });
}

export const banco = new pg.Pool({ ...(await conexao()), max: 5 });

// a trava evita que duas cópias criem a tabela ao mesmo tempo
export const preparar = () =>
  banco.query(`
    BEGIN;
    SELECT pg_advisory_xact_lock(42);
    CREATE TABLE IF NOT EXISTS pedidos (
      id uuid PRIMARY KEY,
      item text NOT NULL,
      feito_em timestamptz NOT NULL DEFAULT now()
    );
    COMMIT;
  `);

export function servir(rotas) {
  const servidor = http.createServer(async (req, res) => {
    const responder = (status, corpo) => {
      res.writeHead(status, { "content-type": "application/json" });
      res.end(JSON.stringify(corpo));
    };
    try {
      const rota = rotas[`${req.method} ${req.url}`];
      if (!rota) return responder(404, { erro: "não existe" });

      let texto = "";
      for await (const parte of req) {
        texto += parte;
        if (texto.length > 100_000) return responder(413, { erro: "grande demais" });
      }
      const [status, corpo] = await rota(texto && JSON.parse(texto));
      return responder(status, corpo);
    } catch (erro) {
      if (erro instanceof SyntaxError) return responder(400, { erro: "JSON inválido" });
      console.log(JSON.stringify({ severity: "ERROR", message: erro.stack }));
      return responder(500, { erro: "falhou" });
    }
  });
  const porta = Number(process.env.PORT ?? 8080);
  servidor.listen(porta, () => console.log(`ouvindo na ${porta}`));
  // o Cloud Run avisa antes de desligar: termine o que começou
  process.once("SIGTERM", () => servidor.close(() => process.exit(0)));
}
```

```js app/api.js
import { randomUUID } from "node:crypto";
import { PubSub } from "@google-cloud/pubsub";
import { banco, preparar, servir } from "./comum.js";

await preparar();
const topico = new PubSub().topic("lab-pedidos");

servir({
  "GET /": async () => [200, { ok: true }],

  "GET /pedidos": async () => {
    const { rows } = await banco.query("SELECT * FROM pedidos ORDER BY feito_em DESC LIMIT 20");
    return [200, rows];
  },

  "POST /pedidos": async (corpo) => {
    if (typeof corpo?.item !== "string" || !corpo.item) return [400, { erro: "falta o item" }];
    const id = randomUUID();
    // só responde depois que o Pub/Sub confirmou que guardou
    await topico.publishMessage({ json: { id, item: corpo.item } });
    return [202, { id, situacao: "aceito" }];
  },
});
```

```js app/trabalhador.js
import { setTimeout as esperar } from "node:timers/promises";
import { banco, preparar, servir } from "./comum.js";

await preparar();

servir({
  // o Pub/Sub entrega aqui. Resposta 2xx: feito. Qualquer outra: tenta de novo
  "POST /": async (envelope) => {
    const { id, item } = JSON.parse(Buffer.from(envelope.message.data, "base64").toString());
    if (item === "defeito") throw new Error("este item sempre falha");

    await esperar(1000); // finge um trabalho demorado
    const { rowCount } = await banco.query(
      "INSERT INTO pedidos (id, item) VALUES ($1, $2) ON CONFLICT (id) DO NOTHING",
      [id, item],
    );
    console.log(JSON.stringify({ severity: "INFO", message: rowCount ? "feito" : "repetido", pedido: id }));
    return [200, {}];
  },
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

Uma imagem só. O trabalhador usa a mesma, com outro comando.

## 2. A infraestrutura

```hcl main.tf
terraform {
  required_version = ">= 1.11"
  required_providers {
    google = {
      source  = "hashicorp/google"
      version = "~> 8.12"
    }
    google-beta = {
      source  = "hashicorp/google-beta"
      version = "~> 8.12"
    }
  }
}

variable "projeto" {
  type = string
}

variable "imagem" {
  type        = string
  default     = ""
  description = "Vazia na primeira vez: cria só o repositório e o banco"
}

locals {
  regiao   = "southamerica-east1"
  servicos = var.imagem == "" ? 0 : 1
}

provider "google" {
  project = var.projeto
  region  = local.regiao
}

resource "google_project_service" "apis" {
  for_each = toset([
    "artifactregistry.googleapis.com",
    "cloudbuild.googleapis.com",
    "pubsub.googleapis.com",
    "run.googleapis.com",
    "sqladmin.googleapis.com",
  ])
  service            = each.key
  disable_on_destroy = false
}

data "google_project" "lab" {}

output "repositorio" {
  value = "${local.regiao}-docker.pkg.dev/${var.projeto}/${google_artifact_registry_repository.lab.repository_id}"
}

output "api" {
  value = one(google_cloud_run_v2_service.api[*].uri)
}
```

```hcl dados.tf
resource "google_artifact_registry_repository" "lab" {
  repository_id = "lab"
  location      = local.regiao
  format        = "DOCKER"
  depends_on    = [google_project_service.apis]
}

resource "google_sql_database_instance" "lab" {
  name                = "lab"
  region              = local.regiao
  database_version    = "POSTGRES_18"
  deletion_protection = false # só no laboratório

  settings {
    edition = "ENTERPRISE"
    tier    = "db-g1-small"

    ip_configuration {
      # tem endereço, mas nenhuma rede liberada: só entra quem usa o conector
      ipv4_enabled = true
      ssl_mode     = "ENCRYPTED_ONLY"
    }
    database_flags {
      name  = "cloudsql.iam_authentication"
      value = "on"
    }
  }
  depends_on = [google_project_service.apis]
}

resource "google_sql_database" "loja" {
  name     = "loja"
  instance = google_sql_database_instance.lab.name
}

resource "google_service_account" "app" {
  account_id   = "lab-app"
  display_name = "API e trabalhador"
}

# o usuário do banco é a conta de serviço, sem senha
resource "google_sql_user" "app" {
  name           = trimsuffix(google_service_account.app.email, ".gserviceaccount.com")
  instance       = google_sql_database_instance.lab.name
  type           = "CLOUD_IAM_SERVICE_ACCOUNT"
  database_roles = ["cloudsqlsuperuser"] # em produção, um papel comum
}

resource "google_project_iam_member" "banco" {
  for_each = toset(["roles/cloudsql.client", "roles/cloudsql.instanceUser"])
  project  = var.projeto
  role     = each.key
  member   = google_service_account.app.member
}
```

```hcl servicos.tf
resource "google_pubsub_topic" "pedidos" {
  name       = "lab-pedidos"
  depends_on = [google_project_service.apis]
}

resource "google_pubsub_topic_iam_member" "publica" {
  topic  = google_pubsub_topic.pedidos.name
  role   = "roles/pubsub.publisher"
  member = google_service_account.app.member
}

locals {
  ambiente = {
    INSTANCIA            = google_sql_database_instance.lab.connection_name
    PGUSER               = google_sql_user.app.name
    PGDATABASE           = google_sql_database.loja.name
    GOOGLE_CLOUD_PROJECT = var.projeto
  }
}

resource "google_cloud_run_v2_service" "api" {
  count               = local.servicos
  name                = "lab-api"
  location            = local.regiao
  deletion_protection = false

  template {
    service_account = google_service_account.app.email
    scaling {
      max_instance_count = 3
    }
    containers {
      image = var.imagem
      dynamic "env" {
        for_each = local.ambiente
        content {
          name  = env.key
          value = env.value
        }
      }
    }
  }
  depends_on = [google_project_iam_member.banco]
}

# a API é pública
resource "google_cloud_run_v2_service_iam_member" "publica" {
  count    = local.servicos
  name     = google_cloud_run_v2_service.api[0].name
  location = local.regiao
  role     = "roles/run.invoker"
  member   = "allUsers"
}

resource "google_cloud_run_v2_service" "trabalhador" {
  count               = local.servicos
  name                = "lab-trabalhador"
  location            = local.regiao
  ingress             = "INGRESS_TRAFFIC_INTERNAL_ONLY" # o Pub/Sub conta como interno
  deletion_protection = false

  template {
    service_account                  = google_service_account.app.email
    max_instance_request_concurrency = 5
    scaling {
      max_instance_count = 3
    }
    containers {
      image   = var.imagem
      command = ["node", "trabalhador.js"]
      dynamic "env" {
        for_each = local.ambiente
        content {
          name  = env.key
          value = env.value
        }
      }
    }
  }
  depends_on = [google_project_iam_member.banco]
}

# quem entrega as mensagens
resource "google_service_account" "entregador" {
  account_id   = "lab-entregador"
  display_name = "Pub/Sub chama o trabalhador"
}

resource "google_cloud_run_v2_service_iam_member" "entregador" {
  count    = local.servicos
  name     = google_cloud_run_v2_service.trabalhador[0].name
  location = local.regiao
  role     = "roles/run.invoker"
  member   = google_service_account.entregador.member
}

resource "google_pubsub_subscription" "trabalhador" {
  count                = local.servicos
  name                 = "lab-trabalhador"
  topic                = google_pubsub_topic.pedidos.id
  ack_deadline_seconds = 30

  push_config {
    push_endpoint = google_cloud_run_v2_service.trabalhador[0].uri
    oidc_token {
      service_account_email = google_service_account.entregador.email
      audience              = google_cloud_run_v2_service.trabalhador[0].uri
    }
  }
  retry_policy {
    minimum_backoff = "10s"
    maximum_backoff = "60s"
  }
  dead_letter_policy {
    dead_letter_topic     = google_pubsub_topic.falhas.id
    max_delivery_attempts = 5
  }
  depends_on = [
    google_pubsub_topic_iam_member.falhas,
    google_cloud_run_v2_service_iam_member.entregador,
  ]
}

# o que sempre falha para aqui, para alguém olhar
resource "google_pubsub_topic" "falhas" {
  name       = "lab-falhas"
  depends_on = [google_project_service.apis]
}

resource "google_pubsub_subscription" "falhas" {
  name  = "lab-falhas"
  topic = google_pubsub_topic.falhas.id
}

resource "google_project_service_identity" "pubsub" {
  provider = google-beta
  project  = var.projeto
  service  = "pubsub.googleapis.com"
}

resource "google_pubsub_topic_iam_member" "falhas" {
  topic  = google_pubsub_topic.falhas.name
  role   = "roles/pubsub.publisher"
  member = google_project_service_identity.pubsub.member
}

resource "google_pubsub_subscription_iam_member" "pubsub" {
  count        = local.servicos
  subscription = google_pubsub_subscription.trabalhador[0].name
  role         = "roles/pubsub.subscriber"
  member       = google_project_service_identity.pubsub.member
}
```

## 3. Publicar em dois tempos

O serviço precisa da imagem, e a imagem precisa do repositório. Por isso, duas vezes:

```bash
export PROJETO=TROQUE
gcloud config set project $PROJETO
terraform init

# 1. repositório e banco (o banco leva uns dez minutos)
terraform apply -var=projeto=$PROJETO
REPO=$(terraform output -raw repositorio)

# 2. a imagem, construída no Google
gcloud builds submit app --tag=$REPO/loja:v1

# 3. os serviços
terraform apply -var=projeto=$PROJETO -var=imagem=$REPO/loja:v1
API=$(terraform output -raw api)
```

## 4. Provar

```bash
curl -s -X POST "$API/pedidos" -H 'content-type: application/json' -d '{"item":"café"}'
sleep 5; curl -s "$API/pedidos"
```

A primeira resposta chega **antes** de o trabalho acabar. O pedido aparece na lista segundos depois.

| Prova | Como | Esperado |
| --- | --- | --- |
| **Muitos de uma vez** | 200 pedidos em paralelo | Todos aceitos rápido. A lista enche aos poucos |
| **Item com defeito** | `{"item":"defeito"}` | Cinco tentativas, e depois a fila `lab-falhas` |
| **Porta fechada** | `curl` no endereço do trabalhador | `404` ou `403`: de fora, não entra |

```bash
seq 200 | xargs -P 20 -I{} curl -s -o /dev/null -X POST "$API/pedidos" \
  -H 'content-type: application/json' -d '{"item":"pao {}"}'

# quem foi parar na fila das falhas?
gcloud pubsub subscriptions pull lab-falhas --limit=5 --format="value(message.data)"
```

> [!atencao] A mensagem repetida
>
> O Pub/Sub entrega **pelo menos uma vez**. Se o trabalhador grava e cai antes de responder, a mesma mensagem volta. Tire o `ON CONFLICT` e o laboratório ainda parece funcionar, até o dia em que uma resposta se perde.

## 5. Desafios

- [ ] Um painel com a idade da mensagem mais antiga, e um [alerta](/conceitos/alertas-no-gcp)
- [ ] Publicar a versão 2 [sem tráfego](/conceitos/revisoes-no-cloud-run) e virar aos poucos
- [ ] Trocar `cloudsqlsuperuser` por um papel que só lê e escreve em `pedidos`
- [ ] Publicar pelo [GitHub Actions](/conceitos/github-actions-no-gcp), sem chave

## 6. Limpar

```bash
terraform destroy -var=projeto=$PROJETO -var=imagem=$REPO/loja:v1
```

O nome de uma instância do Cloud SQL apagada fica **reservado** por alguns dias. Para refazer logo, mude o nome.

> [!dominio]
>
> A API responde `202`, e não `200`. A diferença é honesta: "**aceitei**", e não "**fiz**". A tela precisa contar a mesma história: "estamos preparando o seu pedido". Muita confusão com o cliente nasce de um sistema que diz "pronto" quando quis dizer "anotado".
