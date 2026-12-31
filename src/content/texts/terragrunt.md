> [!definicao]
>
> O **Terragrunt** é um programa que fica na frente do Terraform ou do OpenTofu. Cada pasta tem um `terragrunt.hcl` pequeno, que herda o que é comum e chama um módulo.

> [!analogia] O papel timbrado
>
> Sem ele, cada carta traz o logotipo, o endereço e o telefone copiados à mão, e um dia alguém copia errado. Com papel timbrado, você escreve **só o que é daquela carta**.

```animacao
papel-timbrado-terraform
```

## O problema

Em [pastas por ambiente](/conceitos/pastas-por-ambiente), todas repetem o bloco `backend`, só com outra `key`. Com 5 pastas, tudo bem. Com 60, um erro de cópia faz duas pastas gravarem **no mesmo estado**.

## A árvore

```arvore
infra/
  root.hcl  # o papel timbrado
  producao/
    rede/
      terragrunt.hcl
    banco/
      terragrunt.hcl
  homologacao/
    rede/
      terragrunt.hcl
    banco/
      terragrunt.hcl
```

## O que é comum

```hcl root.hcl
remote_state {
  backend = "s3"

  generate = {
    path      = "backend.tf"
    if_exists = "overwrite"
  }

  config = {
    bucket       = "ipe-terraform-estado"
    key          = "${path_relative_to_include()}/terraform.tfstate"
    region       = "sa-east-1"
    use_lockfile = true
  }
}
```

`path_relative_to_include()` vira `producao/banco`. A `key` nunca se repete, porque **sai do nome da pasta**.

## O que é de cada um

```hcl producao/banco/terragrunt.hcl
include "raiz" {
  path = find_in_parent_folders("root.hcl")
}

terraform {
  source = "git::https://github.com/ipe/modulos.git//banco?ref=v1.4.0"
}

dependency "rede" {
  config_path = "../rede"
}

inputs = {
  rede_id = dependency.rede.outputs.id
  maquina = "db.t4g.medium"
}
```

Três blocos: herda o timbrado, escolhe o módulo e lê a saída da rede.

## Rodar

| Comando | Faz |
| --- | --- |
| `terragrunt plan` | O plano desta pasta |
| `terragrunt run --all plan` | O de todas abaixo, na ordem |
| `terragrunt run --all apply` | Aplica todas, a rede antes do banco |

## Vale a pena?

```ramos
Quantas pastas quase iguais?
Até umas dez -> Não. Pastas comuns resolvem
Dezenas, com várias contas e regiões -> Sim
Você usa HCP Terraform -> Olhe Stacks primeiro
```

O preço: mais uma ferramenta para instalar, atualizar e ensinar. Quem chega ao time sabendo Terraform precisa aprender o Terragrunt também.

> [!sim] Mantenha os módulos em Terraform puro
>
> Se um dia o Terragrunt sair, os módulos continuam servindo.

> [!nao] `run --all apply` sem ler
>
> Ele mistura o plano de vinte projetos na mesma tela. Em produção, uma pasta por vez.

> [!atencao] Os nomes mudaram
>
> Textos antigos usam `terragrunt run-all apply` e um `terragrunt.hcl` na raiz. A forma atual é `run --all` e `root.hcl`. Descrevi esta página pela documentação, sem executar.
