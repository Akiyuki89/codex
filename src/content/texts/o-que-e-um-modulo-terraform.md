> [!definicao]
>
> Um **módulo** é uma pasta com arquivos `.tf` que outro projeto pode chamar. Ele recebe variáveis, cria recursos e devolve outputs.

> [!analogia] A receita de pão
>
> A padaria não inventa o pão todo dia. Existe **uma receita** com espaços para preencher: quantos, com ou sem sal. Cada fornada usa a mesma receita, e o pão da segunda não muda o de terça.

```animacao
receita-de-pao-terraform
```

## Sem módulo

Três sites, cada um com bucket, bloqueio público e versionamento. São nove blocos quase iguais. Alguém corrige um e esquece os outros dois.

## Com módulo

```arvore
projeto/
  main.tf  # o módulo raiz: quem chama
  modulos/
    site/  # o módulo filho: a receita
      main.tf
      variables.tf
      outputs.tf
```

```hcl modulos/site/main.tf
variable "nome" {
  type = string
}

resource "random_pet" "sufixo" {}

resource "local_file" "pagina" {
  filename = "${path.root}/${var.nome}.html"
  content  = "<h1>${var.nome}</h1>"
}

output "endereco" {
  value = "${var.nome}-${random_pet.sufixo.id}.exemplo.com"
}
```

```hcl main.tf
module "loja" {
  source = "./modulos/site"
  nome   = "loja"
}

module "blog" {
  source = "./modulos/site"
  nome   = "blog"
}

output "enderecos" {
  value = [module.loja.endereco, module.blog.endereco]
}
```

```bash
terraform init
terraform apply
terraform state list
```

```text saída
Outputs:
enderecos = [
  "loja-amazing-lark.exemplo.com",
  "blog-probable-tahr.exemplo.com",
]

module.blog.local_file.pagina
module.blog.random_pet.sufixo
module.loja.local_file.pagina
module.loja.random_pet.sufixo
```

Uma receita, dois sites. O endereço diz de onde veio cada peça: `module.loja.random_pet.sufixo`.

## O vocabulário

| Nome | Significa |
| --- | --- |
| **Módulo raiz** | A pasta em que você roda o `terraform` |
| **Módulo filho** | O que é chamado por um bloco `module` |
| **Módulo publicado** | Um filho que vive na internet, com versão |

## Por que usar

- **Uma correção vale para todos.**
- **Decisões prontas.** O módulo já traz a criptografia ligada, e ninguém esquece.
- **Menos para ler.** `module "loja"` conta a história; os detalhes ficam lá dentro.

> [!sim] Comece sem módulo
>
> Escreva os recursos direto. Na segunda ou terceira vez que copiar, transforme em módulo.

> [!nao] Um bloco `module` novo e nada de init
>
> O Terraform reclama que o módulo não está instalado. Todo módulo novo pede [`terraform init`](/conceitos/terraform-init).

> [!atencao] O módulo não enxerga suas variáveis
>
> Lá dentro, só existe o que você passou. Se precisa da região, passe a região.
