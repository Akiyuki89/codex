> [!definicao]
>
> Um **módulo** é um conjunto de recursos do Terraform empacotado, com entradas e saídas. Quem usa responde poucas perguntas, e o resto já vem decidido.

> [!analogia] A massa pronta da padaria
>
> A receita tem doze passos e dá errado se faltar fermento. O **pacote pronto** pede só água e o tamanho da forma. Todos os bolos crescem iguais, e quem descobriu o ponto certo do fermento **não precisa ensinar** cem pessoas.

```animacao
massa-pronta
```

## Um módulo da casa

```arvore
modulos/
└── servico-web/
    ├── variables.tf   # as perguntas
    ├── main.tf        # os recursos
    ├── outputs.tf     # as respostas
    └── tests/         # confere sem criar nada
```

```hcl modulos/servico-web/variables.tf
variable "nome" {
  type        = string
  description = "Nome do serviço, como 'pedidos'"
  validation {
    condition     = can(regex("^[a-z][a-z0-9-]{2,20}$", var.nome))
    error_message = "Use minúsculas, números e hífen, de 3 a 21 letras."
  }
}

variable "imagem" {
  type        = string
  description = "Imagem com digest: ...@sha256:..."
  validation {
    condition     = strcontains(var.imagem, "@sha256:")
    error_message = "Publique pelo digest, e não pela tag."
  }
}

variable "maximo" {
  type        = number
  default     = 10
  description = "Máximo de cópias"
}
```

```hcl modulos/servico-web/main.tf
resource "google_service_account" "este" {
  account_id   = "svc-${var.nome}"
  display_name = "Serviço ${var.nome}"
}

resource "google_cloud_run_v2_service" "este" {
  name     = var.nome
  location = "southamerica-east1"
  # decidido pela casa: nunca aberto direto para a internet
  ingress = "INGRESS_TRAFFIC_INTERNAL_LOAD_BALANCER"

  template {
    service_account = google_service_account.este.email
    scaling {
      max_instance_count = var.maximo
    }
    containers {
      image = var.imagem
    }
  }
}
```

O time que usa escreve cinco linhas:

```hcl uso.tf
module "pedidos" {
  source = "git::https://github.com/loja/modulos.git//servico-web?ref=v2.3.0"
  nome   = "pedidos"
  imagem = "southamerica-east1-docker.pkg.dev/loja-prod/imagens/pedidos@sha256:9f2c..."
}
```

## Os prontos do Google

| Módulo | Para |
| --- | --- |
| `terraform-google-modules/project-factory/google` | Projeto novo com cobrança, APIs e rede ligadas |
| `terraform-google-modules/network/google` | VPC, sub-redes e firewall |
| `terraform-google-modules/kubernetes-engine/google` | GKE com muitas opções |

São um bom começo e uma ótima leitura. Alguns têm centenas de opções: às vezes, um módulo **seu**, com dez linhas, é mais claro.

## Testar

```hcl modulos/servico-web/tests/regras.tftest.hcl
mock_provider "google" {}

run "recusa_tag" {
  command = plan
  variables {
    nome   = "pedidos"
    imagem = "loja/pedidos:latest"
  }
  expect_failures = [var.imagem]
}
```

`terraform test` roda isso em segundos, sem criar nada, graças ao provedor simulado.

> [!atencao] Sem versão, cada dia é uma surpresa
>
> `ref=main` faz o `plan` de hoje ser diferente do de ontem sem ninguém ter mexido no seu código. Fixe `ref=v2.3.0` e suba de versão com um pedido de mudança.

> [!nao] O módulo que aceita tudo
>
> Um módulo com sessenta variáveis, uma para cada campo do recurso, não decidiu nada. Ele é o recurso original, com um nome pior. Se quem usa precisa conhecer todos os campos, não há módulo.

> [!dominio]
>
> Mudar o nome de um recurso **dentro** do módulo faz o Terraform destruir e criar de novo, em todos os times, no mesmo dia. Use o bloco `moved` para avisar que é o mesmo recurso com outro nome, e trate o módulo como um produto: versão, histórico de mudanças e aviso antes de quebrar.
