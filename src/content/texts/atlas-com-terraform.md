> [!definicao]
>
> Com o **provider `mongodbatlas`**, o [Terraform](/conceitos/o-que-e-o-terraform) cria e muda o que existe no Atlas a partir de um arquivo.

> [!analogia] Planta da casa
>
> Construir de memória dá certo **uma** vez. Com a planta, você faz outra casa igual, mostra a mudança **antes** de quebrar a parede e sabe quem decidiu pôr a porta ali.

```animacao
planta-e-obra-mongodb
```

## O arquivo

```hcl main.tf
terraform {
  required_providers {
    mongodbatlas = { source = "mongodb/mongodbatlas", version = "~> 2.0" }
  }
}

provider "mongodbatlas" {} # lê a conta de serviço das variáveis de ambiente

variable "organizacao" { type = string }
variable "ip_da_api" { type = string }
variable "senha_da_api" {
  type      = string
  sensitive = true
}

resource "mongodbatlas_project" "loja" {
  name   = "loja-producao"
  org_id = var.organizacao
}

resource "mongodbatlas_advanced_cluster" "principal" {
  project_id                     = mongodbatlas_project.loja.id
  name                           = "principal"
  cluster_type                   = "REPLICASET"
  backup_enabled                 = true
  termination_protection_enabled = true

  replication_specs = [{
    region_configs = [{
      provider_name   = "AWS"
      region_name     = "SA_EAST_1"
      priority        = 7
      electable_specs = { instance_size = "M10", node_count = 3 }
      auto_scaling    = { compute_enabled = true, compute_max_instance_size = "M30", disk_gb_enabled = true }
    }]
  }]

  lifecycle { prevent_destroy = true }
}

resource "mongodbatlas_database_user" "api" {
  project_id         = mongodbatlas_project.loja.id
  username           = "api-loja"
  password           = var.senha_da_api
  auth_database_name = "admin"
  roles {
    role_name     = "readWrite"
    database_name = "loja"
  }
}

resource "mongodbatlas_project_ip_access_list" "api" {
  project_id = mongodbatlas_project.loja.id
  ip_address = var.ip_da_api
  comment    = "servidor da API"
}

output "endereco" {
  value = mongodbatlas_advanced_cluster.principal.connection_strings.standard_srv
}
```

```bash
terraform init
terraform validate
```

```text saída
Success! The configuration is valid.
```

O `validate` confere nomes e tipos, sem conta. O `plan` e o `apply` precisam de uma conta de serviço, e o M10 é **cobrado por hora** desde que nasce.

## A credencial

Crie uma **conta de serviço** no Atlas e passe por variáveis de ambiente, `MONGODB_ATLAS_CLIENT_ID` e `MONGODB_ATLAS_CLIENT_SECRET`. Nunca no arquivo.

```ramos
O que fica no Terraform?
Projeto, cluster, rede, usuários de programas, alertas -> Sim
Coleções e índices comuns -> Não: migrações da aplicação
Fichas -> Nunca
Senhas -> Melhor gerar fora, ou usar IAM e não ter senha
```

## A escala automática e o plano

Com `compute_enabled`, o Atlas muda o tamanho sozinho. O Terraform poderia querer **voltar** ao M10. Antes de cada `apply`, leia o plano. Se ele insistir, ponha o tamanho em `ignore_changes`.

> [!nao] A senha no state
>
> Mesmo com `sensitive`, ela fica gravada em texto no [state](/conceitos/estado-do-terraform). Guarde o state em um lugar privado e criptografado. Ou evite a senha, com autenticação da nuvem.

> [!atencao] Importe o que já existe
>
> Tem um cluster feito a clique? O bloco `import` o traz para o arquivo sem recriar. Rode o `plan` até ele dizer que **nada** muda. Só então comece a editar.
