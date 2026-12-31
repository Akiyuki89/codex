> [!definicao]
>
> Neste desenho, cada ambiente é uma **pasta** com o seu próprio backend e os seus valores. Todas chamam os mesmos **módulos**.

> [!analogia] Chaves de apartamento
>
> O prédio tem três apartamentos com a **mesma planta**. Cada um tem a **sua porta e a sua chave**. Uma infiltração no 101 não molha o 301.

```animacao
chaves-do-predio-terraform
```

## A árvore

```arvore
infra/
  modulos/
    site/  # a receita, uma só
      main.tf
      variables.tf
      outputs.tf
  ambientes/
    homologacao/
      main.tf  # backend e chamada do módulo
    producao/
      main.tf  # backend e chamada do módulo
```

## O módulo

```hcl modulos/site/main.tf
variable "ambiente" {
  type = string
}

variable "copias" {
  type = number
}

resource "random_pet" "servidor" {
  count  = var.copias
  prefix = var.ambiente
}

output "servidores" {
  value = random_pet.servidor[*].id
}
```

## Os ambientes

```hcl ambientes/homologacao/main.tf
module "site" {
  source   = "../../modulos/site"
  ambiente = "hml"
  copias   = 1
}

output "servidores" {
  value = module.site.servidores
}
```

```hcl ambientes/producao/main.tf
module "site" {
  source   = "../../modulos/site"
  ambiente = "prd"
  copias   = 3
}

output "servidores" {
  value = module.site.servidores
}
```

Na vida real, cada `main.tf` tem ainda o seu bloco `backend`, com outra `key` ou, melhor, em outra conta.

```bash
cd ambientes/producao
terraform init && terraform apply
```

```text os dois ambientes
== homologacao
  "hml-flexible-snail",
== producao
  "prd-present-platypus",
  "prd-striking-tomcat",
  "prd-improved-llama",
```

## Atualizar um de cada vez

Com o módulo [versionado](/conceitos/versionar-modulos-terraform), a homologação testa primeiro:

```hcl exemplo
# ambientes/homologacao
source = "git::https://github.com/ipe/modulos.git//site?ref=v2.0.0"

# ambientes/producao, ainda na antiga
source = "git::https://github.com/ipe/modulos.git//site?ref=v1.4.0"
```

Com pasta local (`../../modulos/site`), uma mudança no módulo vale para os dois. Aí a ordem é sua: aplique na homologação, confira, e só então na produção.

## Comparado com workspaces

| | Pastas | Workspaces |
| --- | --- | --- |
| Sei onde estou | Pelo caminho | Só perguntando |
| Permissões separadas | Sim | Difícil |
| Versões diferentes | Sim | Não |
| Arquivos repetidos | Alguns | Nenhum |
| Ambientes que nascem e morrem | Trabalhoso | Ótimo |

> [!sim] Compare as pastas
>
> `diff ambientes/homologacao/main.tf ambientes/producao/main.tf` deve mostrar só tamanhos e nomes. Se mostra mais, o ensaio deixou de ser ensaio.

> [!nao] Copiar os recursos em cada pasta, sem módulo
>
> Em seis meses, os ambientes são sistemas diferentes, e ninguém sabe qual está certo.

> [!atencao] Muitas pastas?
>
> Com 3 ambientes, 4 regiões e 6 camadas, são 72 pastas quase iguais. É nesse ponto que o [Terragrunt](/conceitos/terragrunt) começa a valer a pena.
