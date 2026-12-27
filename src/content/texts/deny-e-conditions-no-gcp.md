> [!definicao]
>
> O IAM básico só sabe **permitir**. Três peças completam o quadro: a **deny policy**, que proíbe; a **condition**, que põe um "só se"; e o **Principal Access Boundary**, que limita o alcance de uma identidade.

> [!analogia] Placa, crachá com validade e pulseira
>
> A **deny** é a placa "proibido fumar": vale até para o gerente. A **condition** é o crachá de visitante, com **data de validade**. O **boundary** é a pulseira do parque: por mais convites que você tenha, ela só abre os brinquedos daquele parque.

```animacao
placa-de-proibido
```

## Proibir: deny policy

A negação é conferida **antes** de tudo. Quem está nela não passa, nem sendo Owner.

```hcl deny.tf
resource "google_iam_deny_policy" "sem_apagar" {
  # o endereço do projeto vai com as barras codificadas
  parent       = urlencode("cloudresourcemanager.googleapis.com/projects/loja-prod")
  name         = "sem-apagar-producao"
  display_name = "Ninguem apaga projeto nem banco"

  rules {
    description = "So o grupo de emergencia escapa"

    deny_rule {
      denied_principals    = ["principalSet://goog/public:all"]
      exception_principals = ["principalSet://goog/group/emergencia@loja.example"]
      denied_permissions = [
        "cloudresourcemanager.googleapis.com/projects.delete",
        "cloudsql.googleapis.com/instances.delete",
      ]
    }
  }
}
```

Repare no formato: na negação, a permissão leva o endereço do serviço, `cloudsql.googleapis.com/instances.delete`, e não `cloudsql.instances.delete`.

> [!atencao] Nem toda permissão pode ser negada
>
> Só as que estão na lista de permissões aceitas pela deny policy. Confira antes de contar com ela.

## Só se: conditions

```hcl condicao.tf
# acesso de leitura que acaba sozinho no fim de janeiro
resource "google_project_iam_member" "consultoria" {
  project = "loja-prod"
  role    = "roles/logging.viewer"
  member  = "group:consultoria@loja.example"

  condition {
    title      = "ate-fim-de-janeiro"
    expression = "request.time < timestamp('2027-02-01T03:00:00Z')"
  }
}

# só os objetos dentro de uma "pasta" do bucket
resource "google_storage_bucket_iam_member" "relatorios" {
  bucket = google_storage_bucket.notas.name
  role   = "roles/storage.objectViewer"
  member = "group:financeiro@loja.example"

  condition {
    title      = "so-relatorios"
    expression = "resource.name.startsWith('projects/_/buckets/${google_storage_bucket.notas.name}/objects/relatorios/')"
  }
}
```

Dá para usar também a [tag](/conceitos/labels-e-tags-no-gcp) do recurso: `resource.matchTag('loja.example/ambiente', 'dev')`.

As conditions **não** funcionam com os papéis básicos nem com `allUsers`.

## Acesso administrativo por uma hora

O **Privileged Access Manager** faz o crachá temporário com pedido e aprovação. Ninguém é administrador o dia todo: a pessoa pede, justifica, alguém aprova, e o papel some sozinho.

```hcl plantao.tf
resource "google_privileged_access_manager_entitlement" "plantao" {
  entitlement_id       = "plantao-cloud-sql"
  location             = "global"
  parent               = "projects/loja-prod"
  max_request_duration = "3600s"

  eligible_users {
    principals = ["group:plantao@loja.example"]
  }

  privileged_access {
    gcp_iam_access {
      resource      = "//cloudresourcemanager.googleapis.com/projects/loja-prod"
      resource_type = "cloudresourcemanager.googleapis.com/Project"
      role_bindings {
        role = "roles/cloudsql.admin"
      }
    }
  }

  requester_justification_config {
    unstructured {}
  }

  approval_workflow {
    manual_approvals {
      require_approver_justification = false
      steps {
        approvals_needed = 1
        approvers {
          principals = ["group:lideres@loja.example"]
        }
      }
    }
  }
}
```

> [!dominio]
>
> O **Principal Access Boundary** inverte a pergunta. Em vez de "quem acessa este recurso?", responde "até onde **esta identidade** pode ir?". Limitar as pessoas da empresa aos recursos da própria organização evita que um funcionário enganado copie dados para um projeto do golpista, mesmo que o golpista tenha dado permissão a ele.

## Qual usar

```ramos
O que você quer?
Ninguém pode fazer isto, nem por engano -> Deny policy
Pode, mas só até tal data ou em tal pasta -> Condition
Pode, quando pedir e alguém aprovar -> Privileged Access Manager
Esta identidade nunca sai da nossa organização -> Principal Access Boundary
Este recurso não pode ser configurado assim -> Organization Policy
```

A última linha é outro assunto: ela limita **como** o recurso é, e não quem mexe. Está em [Organization Policy](/conceitos/organization-policy).
