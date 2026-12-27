> [!definicao]
>
> O **Artifact Registry** é onde ficam os **artefatos** do seu time: imagens de contêiner e pacotes de linguagem. O programa é construído uma vez, guardado ali, e todos os ambientes pegam dali.

> [!analogia] A despensa do restaurante
>
> O cozinheiro não planta tomate a cada pedido: ele pega um pote pronto na **despensa**. Cada pote tem etiqueta com o que é e a data. E nem todo mundo tem a chave: quem cozinha **pega**, quem abastece **guarda**.

```animacao
despensa-etiquetada
```

## O endereço de uma imagem

```text
southamerica-east1-docker.pkg.dev / loja-prod / imagens    / api    : 1.4.2
└── região e formato ───────────┘   └ projeto ┘ └ repositório ┘ └ imagem ┘ └ tag
```

Deixe o repositório na **mesma região** de onde a imagem roda: o contêiner sobe mais rápido, e a cópia dentro da região não paga tráfego.

> [!atencao] Viu `gcr.io` em um tutorial?
>
> Era o Container Registry, o serviço antigo, já desligado. Hoje os endereços `gcr.io` que funcionam são atendidos pelo Artifact Registry. Para coisas novas, use `pkg.dev`.

## Criar o repositório

```hcl repositorio.tf
resource "google_artifact_registry_repository" "imagens" {
  repository_id = "imagens"
  location      = "southamerica-east1"
  format        = "DOCKER"
  description   = "Imagens da loja"

  docker_config {
    immutable_tags = true
  }

  # apaga o que não tem tag depois de uma semana
  cleanup_policies {
    id     = "sem-tag"
    action = "DELETE"
    condition {
      tag_state  = "UNTAGGED"
      older_than = "604800s"
    }
  }

  # apaga imagens com mais de 90 dias
  cleanup_policies {
    id     = "velhas"
    action = "DELETE"
    condition {
      older_than = "7776000s"
    }
  }

  # e protege sempre as 10 mais novas de cada uma
  cleanup_policies {
    id     = "ultimas-dez"
    action = "KEEP"
    most_recent_versions {
      keep_count = 10
    }
  }
}
```

Quando uma imagem cai nas duas regras, **guardar ganha de apagar**. Para ensaiar sem apagar nada, use `cleanup_policy_dry_run = true`.

## Guardar e pegar

```bash
# ensina o docker a usar o seu login do Google Cloud
gcloud auth configure-docker southamerica-east1-docker.pkg.dev

R=southamerica-east1-docker.pkg.dev/loja-prod/imagens
docker build -t $R/api:1.4.2 .
docker push $R/api:1.4.2

gcloud artifacts docker images list $R --include-tags
```

## Três tipos de repositório

| Tipo | O que faz | Para |
| --- | --- | --- |
| **Padrão** | Guarda o que você envia | As suas imagens |
| **Remoto** | Vai buscar fora e guarda uma cópia | Docker Hub, npm, PyPI, Maven Central |
| **Virtual** | Um endereço só na frente de vários | O time configura uma vez |

```hcl remoto.tf
resource "google_artifact_registry_repository" "docker_hub" {
  repository_id = "docker-hub"
  location      = "southamerica-east1"
  format        = "DOCKER"
  mode          = "REMOTE_REPOSITORY"

  remote_repository_config {
    docker_repository {
      public_repository = "DOCKER_HUB"
    }
  }
}
```

Com o remoto, o Docker Hub fora do ar, ou o limite de downloads dele, deixa de parar a sua entrega.

> [!dominio]
>
> No virtual, dê **prioridade maior** ao repositório interno. Sem isso, alguém publica no npm um pacote com o mesmo nome do seu, em versão mais alta, e o seu build baixa o do estranho. O ataque se chama *dependency confusion*.

> [!nao] Usar a tag latest em produção
>
> `latest` hoje e amanhã são imagens diferentes. Ninguém sabe o que está rodando, e voltar atrás vira adivinhação. Use a versão ou, melhor ainda, o *digest*, que é a impressão digital da imagem.
