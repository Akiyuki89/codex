> [!definicao]
>
> O quiosque cresceu. Agora ele tem **site**, **pedidos pela internet**, **fotos** dos produtos e gente que depende dele no sábado de sol. Seu trabalho é pôr isso no ar de um jeito que **outra pessoa consiga cuidar**.

## O pedido da Ana

1. O cliente vê o cardápio com fotos e faz um pedido.
2. O pedido não pode se perder, nem se o servidor cair no meio.
3. A foto nova aparece sem esperar um programador.
4. Se o site cair, alguém fica sabendo antes do cliente.
5. A conta não passa de **US$ 80 por mês**.
6. Se a região sumir, tudo volta em **quatro horas**, perdendo no máximo **um dia** de dados.

## O desenho

| Peça | Serviço | Por quê |
| --- | --- | --- |
| Site e API | [App Platform](/conceitos/app-platform), região `nyc` | Sem servidor para cuidar |
| Banco | [PostgreSQL](/conceitos/postgresql-na-digitalocean) em `nyc1` | Cópia automática; rede privada com a app |
| Fotos | [Spaces](/conceitos/spaces) com [CDN](/conceitos/cdn-do-spaces) | O arquivo não passa pela API |
| Envio de e-mail | [Worker](/conceitos/jobs-e-workers-no-app-platform) | O cliente não espera |
| Cópias | Spaces em `fra1` | Outra região |
| Vigilância | [Uptime](/conceitos/uptime-na-digitalocean) e [alertas](/conceitos/alertas-na-digitalocean) | Saber antes |

O App Platform em `nyc` só alcança pela rede privada uma VPC de `nyc1`. Por isso o banco mora em `nyc1`, e não em `nyc3`.

## O miolo da infraestrutura

```hcl base.tf
resource "digitalocean_vpc" "producao" {
  name     = "quiosque-producao"
  region   = "nyc1"
  ip_range = "10.50.0.0/20"
}

resource "digitalocean_database_cluster" "producao" {
  name                 = "quiosque-producao"
  engine               = "pg"
  version              = "18"
  size                 = "db-s-1vcpu-2gb"
  region               = "nyc1"
  node_count           = 1
  private_network_uuid = digitalocean_vpc.producao.id

  maintenance_window {
    day  = "tuesday"
    hour = "07:00:00"
  }

  lifecycle {
    prevent_destroy = true
  }
}

resource "digitalocean_database_db" "loja" {
  cluster_id = digitalocean_database_cluster.producao.id
  name       = "loja"
}

resource "digitalocean_database_user" "api" {
  cluster_id = digitalocean_database_cluster.producao.id
  name       = "api"
}

resource "digitalocean_spaces_bucket" "copias" {
  name   = "quiosque-copias-fra"
  region = "fra1"
  acl    = "private"

  lifecycle_rule {
    enabled = true
    prefix  = "banco/diario/"
    expiration {
      days = 30
    }
  }
}
```

```hcl app.tf
resource "digitalocean_app" "loja" {
  spec {
    name   = "quiosque-loja"
    region = "nyc"

    vpc {
      id = digitalocean_vpc.producao.id
    }

    database {
      name         = "db"
      engine       = "PG"
      production   = true
      cluster_name = digitalocean_database_cluster.producao.name
      db_name      = digitalocean_database_db.loja.name
      db_user      = digitalocean_database_user.api.name
    }

    static_site {
      name          = "site"
      source_dir    = "site"
      build_command = "npm run build"
      output_dir    = "dist"

      github {
        repo   = "ana/quiosque"
        branch = "main"
      }
    }

    service {
      name               = "api"
      source_dir         = "api"
      http_port          = 3000
      instance_count     = 2
      instance_size_slug = "apps-s-1vcpu-1gb"

      github {
        repo   = "ana/quiosque"
        branch = "main"
      }

      env {
        key   = "DATABASE_URL"
        scope = "RUN_TIME"
        value = "$${db.DATABASE_PRIVATE_URL}"
      }

      env {
        key   = "CA_DO_BANCO"
        scope = "RUN_TIME"
        value = "$${db.CA_CERT}"
      }

      health_check {
        http_path = "/saude"
      }
    }

    ingress {
      rule {
        component {
          name = "api"
        }
        match {
          path {
            prefix = "/api"
          }
        }
      }
      rule {
        component {
          name = "site"
        }
        match {
          path {
            prefix = "/"
          }
        }
      }
    }

    alert {
      rule = "DEPLOYMENT_FAILED"
    }
  }
}
```

O `$${` com dois cifrões é de propósito: diz ao Terraform para não trocar nada ali e entregar `${...}` ao App Platform.

Falta você escrever: o worker, a migração, o bucket das fotos com a CDN, o domínio, os testes de uptime e os alertas. A trilha tem um exemplo de cada um.

## As etapas

| Etapa | Entrega | Prova |
| --- | --- | --- |
| 1. Conta | [Dois fatores](/conceitos/conta-segura-na-digitalocean), alerta de cobrança, projeto | O e-mail do alerta chegou |
| 2. Base | [Estado no Spaces](/conceitos/terraform-em-time-na-digitalocean), VPC e banco | `terraform plan` sem mudanças |
| 3. Aplicação | Site e API no ar | Um pedido feito pelo celular |
| 4. Fotos | Envio direto com [link assinado](/conceitos/acesso-ao-spaces) | A foto abre pela CDN |
| 5. Esteira | [Testes antes de publicar](/conceitos/github-actions-na-digitalocean) | Um teste quebrado barra a publicação |
| 6. Vigilância | Uptime, alertas, registros | Você derrubou a API e foi avisado |
| 7. Cópia | [Exportação diária](/conceitos/backup-de-banco-na-digitalocean) para `fra1` | Restaurou e contou as linhas |
| 8. Desastre | Roteiro escrito | Recriou tudo em outra região no prazo |

## A conta

| Item | Por mês, em 27/12/2026 |
| --- | --- |
| API, 2 contêineres `apps-s-1vcpu-1gb` | US$ 24 |
| Worker `apps-s-1vcpu-0.5gb` | US$ 5 |
| Site estático | Dentro da app, sem custo |
| PostgreSQL de 2 GiB | US$ 30 |
| Spaces, com cópias e fotos | US$ 5 |
| Uptime | O primeiro é grátis |
| **Total** | **US$ 64** |

Cabe no limite, com folga para o tráfego. O banco com [reserva](/conceitos/standby-e-replicas-na-digitalocean) estouraria: o pedido aceita perder um dia, então a cópia testada resolve. Escreva essa decisão no repositório, com o motivo.

## Como avaliar

- [ ] Uma pessoa que nunca viu o projeto consegue publicar lendo o README.
- [ ] Não há segredo no Git nem no histórico.
- [ ] Dois pedidos iguais, com o mesmo código, criam [um só](/conceitos/idempotencia).
- [ ] O banco recusa conexão de fora.
- [ ] A publicação ruim não chega ao cliente.
- [ ] Você sabe dizer, em um minuto, quem mexeu no quê ontem.
- [ ] O tempo do ensaio de desastre está anotado, e é menor que quatro horas.

> [!sim] Escreva as decisões
>
> Para cada serviço, uma linha: o que escolheu, o que descartou e por quê. Em uma entrevista, essa página vale mais do que o código.

> [!nao] Começar pelo Kubernetes
>
> O projeto cabe em serviços gerenciados. Se quiser praticar [DOKS](/conceitos/lab-doks), faça depois uma segunda versão e compare o trabalho das duas.

> [!atencao] O final verdadeiro
>
> Destrua tudo, menos o repositório e as cópias, e recrie. O que você precisou lembrar de cabeça é o que falta escrever.
