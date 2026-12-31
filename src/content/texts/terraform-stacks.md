> [!definicao]
>
> Um **Stack** descreve um sistema inteiro uma vez (os **componentes**) e quantas vezes ele existe (os **deployments**). O HCP Terraform cuida de cada cópia.

> [!analogia] A franquia
>
> A matriz escreve o manual: cozinha, balcão, letreiro. Depois faz a lista de lojas: centro, shopping, aeroporto. Mudou a cor do letreiro? Primeiro na **loja modelo**. Deu certo, segue para as outras.

```animacao
loja-modelo-da-franquia-terraform
```

## As peças

| Arquivo | Diz |
| --- | --- |
| `*.tfcomponent.hcl` | **O que** existe: os componentes e como se ligam |
| `*.tfdeploy.hcl` | **Quantas vezes**: as cópias e os valores de cada uma |

## O que existe

```hcl sistema.tfcomponent.hcl
variable "regiao" {
  type = string
}

variable "copias" {
  type = number
}

component "rede" {
  source = "./modulos/rede"
  inputs = {
    regiao = var.regiao
  }
  providers = {
    aws = provider.aws.principal
  }
}

component "api" {
  source = "./modulos/api"
  inputs = {
    rede_id = component.rede.id
    copias  = var.copias
  }
  providers = {
    aws = provider.aws.principal
  }
}
```

Parece com a [composição de módulos](/conceitos/composicao-de-modulos). A diferença está no outro arquivo.

## Quantas vezes

```hcl ambientes.tfdeploy.hcl
deployment "homologacao" {
  inputs = {
    regiao = "sa-east-1"
    copias = 1
  }
}

deployment "producao_brasil" {
  inputs = {
    regiao = "sa-east-1"
    copias = 3
  }
}

deployment "producao_europa" {
  inputs = {
    regiao = "eu-west-1"
    copias = 3
  }
}
```

Cada `deployment` tem o seu **próprio estado**. Uma região nova são cinco linhas.

## Comparando

| | Pastas | Terragrunt | Stacks |
| --- | --- | --- | --- |
| Onde roda | Em qualquer lugar | Em qualquer lugar | Só no HCP Terraform |
| Funciona com OpenTofu | Sim | Sim | Não |
| Ordem entre as cópias | Você controla | Você controla | O serviço controla |
| Aprender | Nada novo | Uma ferramenta | Uma linguagem parecida |

## Quando pensar nisso

- Você **já usa** o HCP Terraform.
- A mesma infraestrutura se repete em muitas regiões ou contas.
- A atualização precisa ir uma por uma, com conferência no meio.

Para um site com produção e homologação, é martelo grande demais.

> [!nao] Escolher Stacks sem olhar a saída
>
> Os arquivos só servem no HCP Terraform. Voltar para pastas depois é reescrever a parte de cima, embora os módulos continuem valendo.

> [!atencao] Só pela documentação
>
> Não executei Stacks, porque pede uma conta no serviço. Os nomes dos arquivos já mudaram uma vez durante os testes públicos: confira o guia atual antes de copiar.
