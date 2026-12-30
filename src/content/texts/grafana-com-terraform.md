> [!definicao]
>
> O **Terraform** lê arquivos que descrevem **como as coisas devem ser** e faz as chamadas necessárias para chegar lá. Com o *provider* `grafana/grafana`, ele cria e mantém pastas, fontes de dados, dashboards, alertas, times e permissões.

> [!analogia] O decorador com a planta
>
> Você entrega a **planta** da sala. O decorador compara com a sala de verdade e diz: “falta o abajur, e o sofá está na parede errada. Posso arrumar?”. Se alguém arrastar o sofá de noite, na **próxima visita** ele percebe.

```animacao
decorador-com-a-planta
```

## Quando faz sentido

| Situação | Melhor |
| --- | --- |
| Grafana seu, em um contêiner | [provisionamento](/conceitos/provisionamento-do-grafana) por arquivo |
| Grafana Cloud, sem acesso ao disco | **Terraform** |
| Criar times, permissões e contas de serviço | **Terraform** |
| Já usa Terraform para o servidor e o banco | **Terraform** |

A diferença: o provisionamento é o Grafana **lendo** arquivos. O Terraform é alguém de fora **chamando** a API.

## O arquivo

```hcl main.tf
terraform {
  required_providers {
    grafana = {
      source  = "grafana/grafana"
      version = "~> 5.3"
    }
  }
}

provider "grafana" {}

resource "grafana_data_source" "prometheus" {
  name       = "Prometheus"
  uid        = "prom"
  type       = "prometheus"
  url        = "http://localhost:9090"
  is_default = true
}

resource "grafana_folder" "pizzaria" {
  title = "Pizzaria"
}

resource "grafana_dashboard" "todos" {
  for_each = fileset("${path.module}/dashboards", "*.json")

  folder      = grafana_folder.pizzaria.uid
  config_json = file("${path.module}/dashboards/${each.value}")
}
```

- **`provider "grafana" {}`** está vazio de propósito. O endereço e o token vêm de `GRAFANA_URL` e `GRAFANA_AUTH`, do ambiente.
- **`for_each`** com `fileset` pega **todos** os JSON da pasta. Um arquivo novo vira um dashboard novo.
- **`folder`** aponta para a pasta criada acima. O Terraform entende que ela vem primeiro.

## Planejar

```bash
export GRAFANA_URL=https://grafana.exemplo.com GRAFANA_AUTH="$TOKEN"
terraform init
terraform plan
```

O `init` baixa o provider. O `plan` só **mostra**. O resumo:

```text saída
  # grafana_folder.pizzaria has been deleted
  # grafana_dashboard.todos["forno.json"] will be created
  # grafana_dashboard.todos["pedidos.json"] will be created
  # grafana_data_source.prometheus will be created
  # grafana_folder.pizzaria will be created
Plan: 4 to add, 0 to change, 0 to destroy.
```

## Aplicar

`terraform apply` repete o plano e pede um “yes”:

```text saída
grafana_folder.pizzaria: Creation complete
grafana_data_source.prometheus: Creation complete
grafana_dashboard.todos["pedidos.json"]: Creation complete
grafana_dashboard.todos["forno.json"]: Creation complete
Apply complete! Resources: 4 added, 0 changed, 0 destroyed.
```

Rodar de novo não duplica nada:

```text saída
No changes. Your infrastructure matches the configuration.
```

## Alguém mexeu pela tela

O Beto mudou o título do dashboard sem avisar. No próximo `plan`:

```text saída
  ~ update in-place
  # grafana_dashboard.todos["pedidos.json"] will be updated in-place
  ~ resource "grafana_dashboard" "todos" {
      ~ config_json  = jsonencode(
          ~ {
              ~ title  = "Pedidos do Beto" -> "Pedidos"
Plan: 0 to add, 1 to change, 0 to destroy.
```

Isso se chama **drift**: o real se afastou do escrito. O `apply` desfaz a mudança. Se ela era boa, copie para o arquivo **antes**.

Diferente do provisionamento, aqui a tela **não bloqueia** o Beto. Rode o `plan` todo dia na esteira, só para acusar.

## Permissões e contas

É onde o Terraform brilha, porque arquivos de provisionamento não cobrem isso:

```hcl
resource "grafana_service_account" "esteira" {
  name = "esteira"
  role = "Editor"
}

resource "grafana_team" "plantao" {
  name    = "Plantão"
  members = ["sol@exemplo.com"]
}

resource "grafana_folder_permission" "pizzaria" {
  folder_uid = grafana_folder.pizzaria.uid

  permissions {
    team_id    = grafana_team.plantao.id
    permission = "Edit"
  }
}
```

Quem pode o quê passa a ser revisado em um *pull request*, como qualquer mudança.

## Cuidado com o estado

O Terraform anota o que criou em um arquivo de **estado**. Ele pode guardar **segredos em texto claro**, como tokens e a senha de uma fonte de dados. Não o ponha no Git: use um armazenamento remoto, com acesso restrito e trava.

> [!nao] Dois Terraform, um Grafana
>
> Se dois projetos cuidam da mesma pasta, cada `apply` desfaz o do outro. Um dono por pasta.

> [!atencao] Comece pelo que já existe
>
> `terraform import` traz para o estado algo criado à mão. O provider tem ainda um modo que **gera** a configuração a partir de um Grafana em uso.
