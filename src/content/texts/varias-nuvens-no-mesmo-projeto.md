> [!definicao]
>
> Um projeto pode usar **vários providers** ao mesmo tempo. O endereço que uma nuvem devolve vira a entrada de outra, na mesma execução.

> [!analogia] A tomada e o adaptador
>
> O mesmo eletricista trabalha no Brasil e na Inglaterra. Ele conhece as duas tomadas. Mas o secador brasileiro **não encaixa** lá: saber as duas não torna as tomadas iguais.

```animacao
tomada-de-outro-pais-terraform
```

## O bom uso: ligar peças

O DNS está em um lugar, o servidor em outro e o monitor em um terceiro. Aqui, uma simulação com providers locais:

```hcl main.tf
terraform {
  required_providers {
    random = {
      source  = "hashicorp/random"
      version = "~> 3.9"
    }
    tls = {
      source  = "hashicorp/tls"
      version = "~> 4.0"
    }
    local = {
      source  = "hashicorp/local"
      version = "~> 2.9"
    }
  }
}

resource "random_pet" "servidor" {}

resource "tls_private_key" "chave" {
  algorithm = "ED25519"
}

resource "local_file" "autorizacao" {
  filename = "autorizado.txt"
  content  = "${random_pet.servidor.id} ${tls_private_key.chave.public_key_fingerprint_sha256}\n"
}
```

```text terraform apply
random_pet.servidor: Creation complete after 0s
tls_private_key.chave: Creation complete after 0s
local_file.autorizacao: Creation complete after 0s
Apply complete! Resources: 3 added, 0 changed, 0 destroyed.
```

Três providers, uma ordem só. Com nuvens de verdade, é igual:

```hcl exemplo
resource "google_cloud_run_v2_service" "api" {
  # … a API no Google Cloud
}

resource "cloudflare_dns_record" "api" {
  zone_id = var.zona
  name    = "api.exemplo.com"
  type    = "CNAME"
  content = "ghs.googlehosted.com"
  ttl     = 1
  proxied = false
}

resource "aws_ssm_parameter" "endereco_da_api" {
  name  = "/loja/api"
  type  = "String"
  value = google_cloud_run_v2_service.api.uri
}
```

## O que não funciona: trocar de nuvem mudando uma linha

`aws_db_instance`, `google_sql_database_instance` e `azurerm_postgresql_flexible_server` têm argumentos, nomes e comportamentos diferentes. **Terraform é uma linguagem comum, e não um tradutor.**

Escrever um módulo “banco genérico” que esconde as três nuvens parece elegante. Na prática, ele só oferece o que as três têm em comum, e triplica o trabalho.

## Vale a pena?

```ramos
Por que mais de uma nuvem?
O DNS e a proteção já estão na Cloudflare -> Sim, é o caso comum
Um serviço específico é muito melhor em outra -> Sim
Um cliente ou uma lei exige -> Sim
Medo de ficar preso -> Pense no custo: são duas de tudo
Para não cair se uma nuvem cair -> Raramente. Duas regiões da mesma custam bem menos
```

## Organizar

- **Um estado por nuvem**, quando os recursos não dependem uns dos outros. Uma nuvem fora do ar impede o plano de **tudo** que está no mesmo projeto.
- **Um arquivo por nuvem**: `aws.tf`, `cloudflare.tf`.
- **Um login por provider** no robô, cada um com o mínimo.

## Conta que se esquece

Mandar dados de uma nuvem para outra passa pela internet e **custa por gigabyte** na saída. Um banco em uma e a aplicação na outra soma, além do dinheiro, dezenas de milissegundos em cada consulta.

> [!sim] Rede e banco sempre juntos da aplicação
>
> O que se separa bem é DNS, CDN, e-mail, monitoramento e cópia de segurança.

> [!nao] Duas nuvens com um time de três pessoas
>
> É aprender duas redes, duas permissões e duas contas. Domine uma primeiro.

> [!atencao] O adaptador que existe
>
> O que é portátil de verdade é o **contêiner**. A mesma imagem roda no ECS, no Cloud Run, no Container Apps e no seu notebook.
