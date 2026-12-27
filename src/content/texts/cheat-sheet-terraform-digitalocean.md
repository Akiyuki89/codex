> [!definicao]
>
> Consulta rápida dos **recursos** do provider oficial. Nas tabelas, `droplet` quer dizer `digitalocean_droplet`.

## Começo de todo projeto

```hcl versoes.tf
terraform {
  required_version = ">= 1.9"

  required_providers {
    digitalocean = {
      source  = "digitalocean/digitalocean"
      version = "~> 2.115"
    }
  }
}

provider "digitalocean" {}
```

```bash
export DIGITALOCEAN_TOKEN="$MEU_TOKEN"
export SPACES_ACCESS_KEY_ID="$CHAVE_DO_SPACES"
export SPACES_SECRET_ACCESS_KEY="$SEGREDO_DO_SPACES"
```

## Computação

| Recurso | Cria | Repare |
| --- | --- | --- |
| `droplet` | Servidor | Mudar `image` ou `user_data` recria |
| `droplet_autoscale` | Grupo que cresce sozinho | O alvo é fração: `0.6` |
| `droplet_snapshot` | Foto do disco | Continua cobrando depois |
| `ssh_key` | Chave pública na conta | Para uma que já existe, use `data` |
| `app` | App no App Platform | `$${db.DATABASE_URL}` com dois cifrões |
| `kubernetes_cluster` | DOKS | `ha` ausente liga o HA em versões novas |
| `kubernetes_node_pool` | Mais nós | O primeiro grupo fica no cluster |
| `container_registry` | Registro de imagens | O nome é único no mundo |
| `function_namespace` | Espaço das Functions | O código vai pelo `doctl` |

## Rede

| Recurso | Cria | Repare |
| --- | --- | --- |
| `vpc` | Rede privada | Só some quando está vazia |
| `vpc_peering` | Ponte entre VPCs | As faixas não podem se repetir |
| `vpc_nat_gateway` | Saída para privados | Cobra por tamanho |
| `firewall` | Cloud Firewall | Escreva as regras de saída também |
| `loadbalancer` | Balanceador | Use `droplet_tag`, e não a lista |
| `reserved_ip` | IP que não muda | Solto, cobra |
| `domain` e `record` | Zona e registros | Nome relativo: `www` |
| `certificate` | TLS | Ligue `create_before_destroy` |
| `cdn` | CDN do Spaces | `ttl` em segundos |

## Dados

| Recurso | Cria | Repare |
| --- | --- | --- |
| `database_cluster` | Banco gerenciado | Ponha `prevent_destroy` |
| `database_firewall` | Fontes confiáveis | Substitui a lista inteira |
| `database_db` e `database_user` | Banco e usuário | A senha vai para o estado |
| `database_connection_pool` | PgBouncer | Só PostgreSQL |
| `database_replica` | Nó de leitura | Pode ser em outra região |
| `volume` e `volume_attachment` | Disco extra | O tamanho só aumenta |
| `spaces_bucket` | Bucket | Usa as chaves do Spaces |
| `spaces_key` | Chave limitada | Prefira a chave por bucket |

## Cuidado e organização

| Recurso | Cria |
| --- | --- |
| `monitor_alert` | Alerta de recurso |
| `uptime_check` e `uptime_alert` | Teste de fora e o aviso |
| `project` e `project_resources` | Pasta de recursos |
| `tag` | Etiqueta |

## Consultar em vez de criar

```hcl consultas.tf
data "digitalocean_ssh_key" "acesso" {
  name = "notebook"
}

data "digitalocean_vpc" "existente" {
  name = "producao"
}

data "digitalocean_kubernetes_versions" "nova" {
  version_prefix = "1.36."
}

data "digitalocean_droplet_snapshot" "base" {
  name_regex  = "^base-web-"
  region      = "nyc3"
  most_recent = true
}
```

## Travas que salvam

```hcl travas.tf
resource "digitalocean_droplet" "exemplo" {
  name   = "exemplo"
  region = "nyc3"
  size   = "s-1vcpu-1gb"
  image  = "ubuntu-26-04-x64"

  lifecycle {
    prevent_destroy = true
    ignore_changes  = [user_data, image]
  }
}
```

`prevent_destroy` recusa o plano que apagaria. `ignore_changes` evita recriar a máquina porque a receita mudou.

## Comandos

| Comando | Para |
| --- | --- |
| `terraform init -upgrade` | Buscar versão nova do provider |
| `terraform plan -out=plano.bin` | Guardar o plano revisado |
| `terraform apply plano.bin` | Aplicar exatamente aquele plano |
| `terraform state list` | Ver o que ele administra |
| `terraform plan -refresh-only` | Só ver o que mudou por fora |
| `terraform apply -replace=ENDERECO` | Recriar um recurso |
| `terraform output -raw NOME` | Ler um valor em um script |
| `terraform destroy` | Desmontar tudo |

## Símbolos do plano

```text
+     cria
~     muda no lugar
-     apaga
-/+   apaga e cria outro (atenção aos dados)
+/-   cria outro e depois apaga
```

> [!atencao] Sensível não é cifrado
>
> Marcar `sensitive = true` esconde da tela. O valor continua em texto aberto no estado. Guarde o estado em um [bucket privado](/conceitos/terraform-em-time-na-digitalocean).
