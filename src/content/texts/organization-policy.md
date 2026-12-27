> [!definicao]
>
> A **Organization Policy** é um conjunto de restrições sobre **como os recursos podem ser**: em quais regiões, com ou sem IP público, com ou sem chave. Vale até para quem é administrador.

> [!analogia] O regulamento do shopping
>
> O lojista é dono da loja e decide o que vende. Mas o **regulamento** proíbe fogão a gás, para todos, inclusive para o gerente.
>
> O IAM é a chave da loja. A política é o regulamento.

```animacao
regulamento-do-shopping
```

## Quem faz o quê

| Pergunta | Ferramenta |
| --- | --- |
| **Ana** pode criar bancos? | IAM |
| **Bancos** podem ter IP público? | Organization Policy |
| **Ninguém** pode apagar o projeto, nem o dono? | Deny policy |
| Este dado pode **sair** do perímetro? | VPC Service Controls |

## Um bom conjunto inicial

| Restrição | Evita |
| --- | --- |
| `iam.managed.disableServiceAccountKeyCreation` | Chave JSON espalhada |
| `iam.automaticIamGrantsForDefaultServiceAccounts` | Conta padrão com papel Editor |
| `iam.allowedPolicyMemberDomains` | Dar acesso a contas de fora da empresa |
| `storage.publicAccessPrevention` | Bucket público |
| `storage.uniformBucketLevelAccess` | Permissão por arquivo, difícil de auditar |
| `compute.skipDefaultNetworkCreation` | Rede padrão com portas abertas |
| `compute.vmExternalIpAccess` | VM com IP público |
| `sql.restrictPublicIp` | Banco com IP público |
| `gcp.resourceLocations` | Dados fora das regiões permitidas |

Organizações criadas a partir de maio de 2024 já nascem com parte dessa lista ligada, como as duas primeiras.

## Ligar uma regra

```hcl politicas.tf
locals {
  org = "organizations/123456789012"
}

# regra de sim ou não
resource "google_org_policy_policy" "sem_ip_no_banco" {
  name   = "${local.org}/policies/sql.restrictPublicIp"
  parent = local.org

  spec {
    rules {
      enforce = "TRUE"
    }
  }
}

# regra de lista: só estes lugares
resource "google_org_policy_policy" "regioes" {
  name   = "${local.org}/policies/gcp.resourceLocations"
  parent = local.org

  spec {
    rules {
      values {
        allowed_values = ["in:southamerica-east1-locations", "in:us-central1-locations"]
      }
    }
  }
}
```

## Simular antes

Ligar uma regra em uma empresa viva quebra coisas. O **modo de simulação** registra quem **seria** barrado, sem barrar:

```hcl simulacao.tf
resource "google_org_policy_policy" "sem_chaves" {
  name   = "organizations/123456789012/policies/iam.managed.disableServiceAccountKeyCreation"
  parent = "organizations/123456789012"

  dry_run_spec {
    rules {
      enforce = "TRUE"
    }
  }
}
```

Depois de uma ou duas semanas olhando os registros, troque `dry_run_spec` por `spec`.

> [!atencao] Nem toda regra aceita simulação
>
> Só as que têm `managed` no nome, as que você mesmo escreve e poucas outras. As antigas, como `sql.restrictPublicIp` e `gcp.resourceLocations`, dão erro. Para elas, ligue primeiro em **uma pasta de teste** e vá subindo.

## A sua própria regra

Quando a lista pronta não cobre, escreva a restrição em **CEL**, uma linguagem de expressões curtas:

```hcl regra-propria.tf
resource "google_org_policy_custom_constraint" "banco_com_reserva" {
  name           = "custom.bancoComReserva"
  parent         = "organizations/123456789012"
  display_name   = "Banco de producao precisa de reserva em outra zona"
  resource_types = ["sqladmin.googleapis.com/Instance"]
  method_types   = ["CREATE", "UPDATE"]
  condition      = "resource.settings.availabilityType == 'REGIONAL'"
  action_type    = "ALLOW"
}
```

Depois de criada, ela é ligada com um `google_org_policy_policy`, como as outras.

> [!atencao] O passado não é corrigido
>
> A regra é conferida quando algo é **criado ou alterado**. Um banco com IP público de 2023 continua com ele. Faça a faxina com o [Security Command Center](/conceitos/security-command-center), que aponta o que já existe.

> [!nao] Ligar tudo no topo, na sexta-feira
>
> O laboratório precisa de liberdade, e a produção, não. Comece por uma pasta, simule o que der, e abra exceção por **pasta** ou por **tag**, e não por projeto espalhado.
