> [!definicao]
>
> **Infraestrutura em código** é descrever servidores, filas e permissões em arquivos de texto, que se revisam e se repetem. Aqui usamos o [Terraform](/conceitos/terraform-no-gcp). Um **teste com provedor simulado** faz as contas do Terraform contra um Google Cloud de mentira, e confere as decisões antes que elas custem dinheiro.

> [!analogia] A montagem do palco
>
> Antes do caminhão sair, a equipe monta o palco **no papel**. Quantas caixas de som, em que tomada, quem tem a chave do camarim. Um erro no papel se apaga com borracha. O mesmo erro às seis da tarde, com o público na porta, custa o show.

```animacao
palco-no-papel-estadio
```

## A base e as perguntas

```hcl infra/base.tf
terraform {
  required_version = ">= 1.15"
  required_providers {
    google = {
      source  = "hashicorp/google"
      version = "~> 8.12"
    }
  }
}

variable "projeto" {
  type = string
}

variable "regiao" {
  type    = string
  default = "southamerica-east1"
}

variable "imagem" {
  type        = string
  description = "Endereço da imagem com a impressão digital, e não com uma etiqueta que muda"
  validation {
    condition     = strcontains(var.imagem, "@sha256:")
    error_message = "Use a imagem pela impressão digital: nome@sha256:..."
  }
}

variable "url_da_cobranca" {
  type = string
}

variable "cobrancas_por_segundo" {
  type        = number
  description = "O que a empresa de cobrança aceita, no total"
  default     = 30
  validation {
    condition     = var.cobrancas_por_segundo > 0 && var.cobrancas_por_segundo <= 500
    error_message = "Uma fila do Cloud Tasks entrega no máximo 500 tarefas por segundo."
  }
}

variable "dia_de_jogo" {
  type        = bool
  description = "Em dia de jogo, as cópias já ficam acordadas antes do apito"
  default     = false
}

provider "google" {
  project = var.projeto
  region  = var.regiao
}

data "google_project" "atual" {}

locals {
  numero          = data.google_project.atual.number
  tentativas      = 8
  url_do_trabalho = "https://trabalhador-${local.numero}.${var.regiao}.run.app"
  agente_pubsub   = "serviceAccount:service-${local.numero}@gcp-sa-pubsub.iam.gserviceaccount.com"
}
```

As variáveis com `validation` recusam enganos cedo. A imagem precisa vir pela **impressão digital**, o `sha256`, porque uma etiqueta como `latest` muda de conteúdo sem avisar. O ritmo da cobrança não pode passar do que o Cloud Tasks entrega.

O endereço do trabalhador é montado à mão, com o número do projeto e a região. Parece estranho, e resolve um nó: o trabalhador precisa saber o próprio endereço **antes** de existir.

## Quem roda e com que poderes

```hcl infra/servicos.tf
locals {
  servicos = {
    api = {
      minimo = var.dia_de_jogo ? 3 : 0
      maximo = 40
      env    = {}
    }
    trabalhador = {
      minimo = var.dia_de_jogo ? 1 : 0
      maximo = 20
      env = {
        FILA               = google_cloud_tasks_queue.cobrancas.id
        TENTATIVAS         = tostring(local.tentativas) # o código precisa saber qual é a última
        URL_DO_TRABALHADOR = local.url_do_trabalho
        URL_DA_COBRANCA    = var.url_da_cobranca
        CONTA_DOS_EVENTOS  = google_service_account.conta["eventos"].email
      }
    }
  }

  # cada programa tem a própria conta, e só estes papéis
  papeis = {
    api         = ["datastore.user"]
    trabalhador = ["datastore.user", "pubsub.publisher", "cloudtasks.enqueuer"]
    painel      = ["datastore.user", "pubsub.subscriber"]
    eventos     = ["eventarc.eventReceiver"]
  }
  concessoes = merge([
    for conta, lista in local.papeis : { for papel in lista : "${conta}/${papel}" => { conta = conta, papel = papel } }
  ]...)
}

resource "google_service_account" "conta" {
  for_each   = local.papeis
  account_id = "estadio-${each.key}"
}

resource "google_cloud_run_v2_service" "servico" {
  for_each = local.servicos
  name     = each.key
  location = var.regiao
  template {
    service_account                  = google_service_account.conta[each.key].email
    max_instance_request_concurrency = 80
    timeout                          = "30s"
    scaling {
      min_instance_count = each.value.minimo
      max_instance_count = each.value.maximo
    }
    containers {
      image = var.imagem
      resources {
        limits            = { cpu = "1", memory = "512Mi" }
        startup_cpu_boost = true
      }
      dynamic "env" {
        for_each = merge(each.value.env, { PAPEL = each.key, PROJETO = var.projeto })
        content {
          name  = env.key
          value = env.value
        }
      }
    }
  }
}

# sem endereço e sempre ligado: puxa mensagens. Fora de dia de jogo, zero cópias
resource "google_cloud_run_v2_worker_pool" "painel" {
  name     = "painel"
  location = var.regiao
  scaling { manual_instance_count = var.dia_de_jogo ? 1 : 0 }
  template {
    service_account = google_service_account.conta["painel"].email
    containers {
      image = var.imagem
      dynamic "env" {
        for_each = { PAPEL = "painel", PROJETO = var.projeto }
        content {
          name  = env.key
          value = env.value
        }
      }
    }
  }
}

resource "google_project_iam_member" "papel" {
  for_each = local.concessoes
  project  = var.projeto
  role     = "roles/${each.value.papel}"
  member   = google_service_account.conta[each.value.conta].member
}

# quem move a mensagem para as falhas é o próprio Pub/Sub
resource "google_project_iam_member" "agente_do_pubsub" {
  for_each = toset(["publisher", "subscriber"])
  project  = var.projeto
  role     = "roles/pubsub.${each.key}"
  member   = "serviceAccount:service-${local.numero}@gcp-sa-pubsub.iam.gserviceaccount.com"
}

# para pôr o crachá da conta "eventos" em cada tarefa
resource "google_service_account_iam_member" "usa_a_conta" {
  service_account_id = google_service_account.conta["eventos"].name
  role               = "roles/iam.serviceAccountUser"
  member             = google_service_account.conta["trabalhador"].member
}

# a API atende o público, e o trabalhador, só a conta dos eventos
resource "google_cloud_run_v2_service_iam_member" "quem_chama" {
  for_each = {
    api         = "allUsers"
    trabalhador = google_service_account.conta["eventos"].member
  }
  name     = google_cloud_run_v2_service.servico[each.key].name
  location = var.regiao
  role     = "roles/run.invoker"
  member   = each.value
}
```

Leia a lista `papeis` como uma lista de chaves entregues. A API lê e grava no banco, e não consegue criar uma cobrança. O painel lê mensagens, e não publica nenhuma. Quem invadir a API alcança o banco, o que já é grave, e **para ali**.

No fim, `quem_chama` diz que o trabalhador só atende a conta `eventos`. É ela que o Pub/Sub, o Eventarc e o Cloud Tasks usam como crachá. O Cloud Run confere esse crachá **antes** de o nosso código ver o pedido. Sem isso, qualquer pessoa na internet poderia inventar um aviso.

O painel é um *worker pool*. A documentação o define como o recurso para trabalho contínuo de fundo, sem endereço. Ele saiu da fase de testes em 14 de abril de 2026.

## Testar sem conta

```hcl infra/estadio.tftest.hcl
# nenhum teste fala com o Google Cloud: o provedor é de mentira
mock_provider "google" {
  mock_data "google_project" {
    defaults = { number = "123456789012" }
  }
  mock_resource "google_service_account" {
    defaults = {
      name   = "projects/estadio-teste/serviceAccounts/conta@estadio-teste.iam.gserviceaccount.com"
      email  = "conta@estadio-teste.iam.gserviceaccount.com"
      member = "serviceAccount:conta@estadio-teste.iam.gserviceaccount.com"
    }
  }
}

variables {
  projeto         = "estadio-teste"
  imagem          = "southamerica-east1-docker.pkg.dev/estadio-teste/imagens/estadio@sha256:abc"
  url_da_cobranca = "https://cobranca.example"
}

run "o_codigo_e_a_fila_contam_igual" {
  command = apply # com o provedor de mentira, aplicar não cria nada
  assert {
    condition = one([
      for e in google_cloud_run_v2_service.servico["trabalhador"].template[0].containers[0].env : e.value if e.name == "TENTATIVAS"
    ]) == tostring(google_cloud_tasks_queue.cobrancas.retry_config[0].max_attempts)
    error_message = "TENTATIVAS e max_attempts precisam ser o mesmo número."
  }
  assert {
    condition     = [for s, quem in google_cloud_run_v2_service_iam_member.quem_chama : s if quem.member == "allUsers"] == ["api"]
    error_message = "Só a API pode ser pública."
  }
}

run "dia_comum_custa_pouco" {
  command = plan
  assert {
    condition = alltrue([
      for s in google_cloud_run_v2_service.servico : s.template[0].scaling[0].min_instance_count == 0
    ]) && google_cloud_run_v2_worker_pool.painel.scaling[0].manual_instance_count == 0
    error_message = "Fora de dia de jogo, nada pode ficar ligado."
  }
}

run "dia_de_jogo_acorda_o_painel" {
  command = plan
  variables { dia_de_jogo = true }
  assert {
    condition     = google_cloud_run_v2_worker_pool.painel.scaling[0].manual_instance_count == 1
    error_message = "Sem o painel ligado, os balcões ficam às cegas."
  }
}

run "imagem_sem_impressao_digital_e_recusada" {
  command = plan
  variables { imagem = "southamerica-east1-docker.pkg.dev/estadio-teste/imagens/estadio:latest" }
  expect_failures = [var.imagem]
}
```

```bash
cd infra
terraform init
terraform validate
terraform test
```

```text
estadio.tftest.hcl... in progress
  run "o_codigo_e_a_fila_contam_igual"... pass
  run "dia_comum_custa_pouco"... pass
  run "dia_de_jogo_acorda_o_painel"... pass
  run "imagem_sem_impressao_digital_e_recusada"... pass
estadio.tftest.hcl... tearing down
estadio.tftest.hcl... pass

Success! 4 passed, 0 failed.
```

O primeiro teste é o que mais importa. Ele junta dois mundos que nunca se falam: o número de tentativas **da fila** e o número que **o código** recebe. Se alguém mudar um só, um pedido poderia sumir em silêncio.

Rodamos com o Terraform 1.17.3 e o provedor `google` 8.12.0.

> [!nao] Teste simulado não é ensaio geral.
>
> O provedor de mentira aceita quase tudo. Ele não sabe se a cota do projeto basta, se a API do Eventarc está ligada, nem se uma permissão faltou. **Nós não criamos esta infraestrutura no Google Cloud.** Faça o primeiro `apply` em um projeto vazio, com orçamento e alerta, e conte com alguns ajustes.

> [!atencao] Papéis no projeto inteiro
>
> Para caber em uma lista, os papéis valem no projeto todo. Isso é aceitável porque o projeto do Google Cloud é **só deste sistema**. Se ele for dividido com outros, troque por permissões no tópico, na fila e na assinatura, uma a uma. E faltam aqui o balanceador, o domínio próprio e o [Cloud Armor](/conceitos/cloud-armor), que ficam na frente da API em um sistema público.
