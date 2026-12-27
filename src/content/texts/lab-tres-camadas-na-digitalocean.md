> [!definicao]
>
> Você vai montar, com um `terraform apply`, a [arquitetura em três camadas](/conceitos/tres-camadas-na-digitalocean): **balanceador**, dois **Droplets** e um **PostgreSQL** gerenciado. Depois vai desligar um dos servidores e assistir ao resto continuar.

## O que você vai montar

**O caminho**

```fluxo
Visitante | porta 80
Balanceador | reparte e testa a saúde
web-0 e web-1 | respondem com o próprio nome
PostgreSQL | só pela rede privada
```

## 1. Base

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

variable "quantos" {
  type    = number
  default = 2
}

variable "meu_ip" {
  type        = string
  description = "Seu endereço, para o SSH. Exemplo: 198.51.100.7/32"
}
```

```hcl rede.tf
resource "digitalocean_vpc" "lab" {
  name     = "lab-camadas"
  region   = "nyc3"
  ip_range = "10.31.0.0/24"
}

resource "digitalocean_tag" "app" {
  name = "lab-camadas-app"
}
```

## 2. Os servidores

```yaml cloud-init.yaml
#cloud-config
package_update: true
packages:
  - nginx
  - postgresql-client

runcmd:
  - echo "ok" > /var/www/html/saude
  - echo "Quem atendeu foi $(hostname)" > /var/www/html/index.html
  - systemctl enable --now nginx
```

```hcl aplicacao.tf
data "digitalocean_ssh_key" "acesso" {
  name = "notebook"
}

resource "digitalocean_droplet" "app" {
  count = var.quantos

  name       = "web-${count.index}"
  region     = "nyc3"
  size       = "s-1vcpu-1gb"
  image      = "ubuntu-26-04-x64"
  vpc_uuid   = digitalocean_vpc.lab.id
  ssh_keys   = [data.digitalocean_ssh_key.acesso.id]
  tags       = [digitalocean_tag.app.id]
  monitoring = true
  user_data  = file("${path.module}/cloud-init.yaml")
}
```

## 3. A entrada e as portas

```hcl entrada.tf
resource "digitalocean_loadbalancer" "publico" {
  name        = "lab-camadas"
  region      = "nyc3"
  size_unit   = 1
  vpc_uuid    = digitalocean_vpc.lab.id
  droplet_tag = digitalocean_tag.app.id

  forwarding_rule {
    entry_port      = 80
    entry_protocol  = "http"
    target_port     = 80
    target_protocol = "http"
  }

  healthcheck {
    protocol                 = "http"
    port                     = 80
    path                     = "/saude"
    check_interval_seconds   = 5
    response_timeout_seconds = 3
    unhealthy_threshold      = 2
    healthy_threshold        = 2
  }
}

resource "digitalocean_firewall" "app" {
  name = "lab-camadas-app"
  tags = [digitalocean_tag.app.id]

  inbound_rule {
    protocol                  = "tcp"
    port_range                = "80"
    source_load_balancer_uids = [digitalocean_loadbalancer.publico.id]
  }

  inbound_rule {
    protocol         = "tcp"
    port_range       = "22"
    source_addresses = [var.meu_ip]
  }

  outbound_rule {
    protocol              = "tcp"
    port_range            = "1-65535"
    destination_addresses = ["0.0.0.0/0", "::/0"]
  }

  outbound_rule {
    protocol              = "udp"
    port_range            = "1-65535"
    destination_addresses = ["0.0.0.0/0", "::/0"]
  }
}

output "endereco" {
  value = "http://${digitalocean_loadbalancer.publico.ip}"
}
```

## 4. O banco

```hcl dados.tf
resource "digitalocean_database_cluster" "lab" {
  name                 = "lab-camadas"
  engine               = "pg"
  version              = "18"
  size                 = "db-s-1vcpu-1gb"
  region               = "nyc3"
  node_count           = 1
  private_network_uuid = digitalocean_vpc.lab.id
}

resource "digitalocean_database_firewall" "lab" {
  cluster_id = digitalocean_database_cluster.lab.id

  rule {
    type  = "tag"
    value = digitalocean_tag.app.name
  }
}

output "banco" {
  value     = digitalocean_database_cluster.lab.private_uri
  sensitive = true
}
```

## 5. Criar e testar

```bash
export TF_VAR_meu_ip="198.51.100.7/32"
terraform init
terraform apply

URL="$(terraform output -raw endereco)"
for i in 1 2 3 4 5 6; do curl -s "$URL"; done
```

O banco leva alguns minutos para nascer. Depois, as respostas devem alternar entre `web-0` e `web-1`. Se vier `503`, espere: os servidores ainda estão instalando o Nginx.

## 6. A despensa está trancada?

```bash
# do seu computador: deve falhar por falta de resposta
psql "$(terraform output -raw banco)" -c "select 1"

# de dentro de um Droplet: deve funcionar
ssh root@IP_DO_WEB_0 "psql '$(terraform output -raw banco)' -c 'select version()'"

# direto no Droplet, sem passar pelo balanceador: não pode responder
curl --max-time 5 http://IP_DO_WEB_0
```

## 7. Derrubar um servidor

Em um terminal, deixe rodando:

```bash
while true; do
  curl -s --max-time 2 "$URL" || echo "FALHOU"
  sleep 1
done
```

Em outro:

```bash
doctl compute droplet-action power-off ID_DO_WEB_0 --wait
```

Pode haver uma ou outra falha nos primeiros dez segundos, que é o tempo de o teste de saúde perceber: dois erros, com 5 segundos entre eles. Depois, só `web-1` responde. Ligue de volta com `power-on` e veja `web-0` voltar à roda.

## 8. Crescer

```bash
terraform apply -var quantos=3
```

O terceiro servidor nasce, entra no balanceador e ganha acesso ao banco sem você tocar nas regras. Quem fez isso foi a **tag**.

## Limpar

```bash
terraform destroy
doctl compute load-balancer list
doctl databases list
```

As duas últimas linhas confirmam que não sobrou nada.

## Vá além

- [ ] Ponha HTTPS com um [certificado](/conceitos/certificados-na-digitalocean).
- [ ] Troque os Droplets fixos por um [autoscale pool](/conceitos/autoscale-pools).
- [ ] Tire o IP público dos servidores, com [NAT](/conceitos/droplets-privados-e-nat-gateway).

> [!atencao] Ainda há peça única
>
> O banco é um só, e o balanceador tem um nó. Este laboratório protege a camada do meio. Para as outras, veja [alta disponibilidade](/conceitos/alta-disponibilidade-na-digitalocean).
