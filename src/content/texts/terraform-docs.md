> [!definicao]
>
> O **terraform-docs** lê os arquivos `.tf` e escreve a documentação: variáveis, padrões, saídas e exigências.

> [!analogia] A etiqueta da caixa
>
> Na mudança, uma caixa sem etiqueta precisa ser aberta para se saber o que há dentro. Uma impressora que **lê o conteúdo e cola a etiqueta** acaba com o problema, desde que você imprima de novo ao mudar o conteúdo.

```animacao
etiqueta-da-caixa-terraform
```

## O módulo

```hcl main.tf
terraform {
  required_version = ">= 1.11"
}

variable "nome" {
  type        = string
  description = "Nome do bucket, único no mundo inteiro."
}

variable "dias" {
  type        = number
  default     = 30
  description = "Por quantos dias guardar versões antigas."
}

output "arn" {
  value       = "arn:aws:s3:::${var.nome}"
  description = "Para usar em políticas de acesso."
}
```

## O README

Escreva a parte humana e deixe dois marcadores:

```text README.md
# Bucket padrão da Ipê

Cria um bucket privado e com versões.

<!-- BEGIN_TF_DOCS -->
<!-- END_TF_DOCS -->
```

```bash
terraform-docs markdown table --output-file README.md --output-mode inject .
```

```text README.md, depois
<!-- BEGIN_TF_DOCS -->
## Requirements

| Name | Version |
|------|---------|
| <a name="requirement_terraform"></a> [terraform](#requirement\_terraform) | >= 1.11 |

## Providers

No providers.

## Modules

No modules.

## Resources

No resources.

## Inputs

| Name | Description | Type | Default | Required |
|------|-------------|------|---------|:--------:|
| <a name="input_dias"></a> [dias](#input\_dias) | Por quantos dias guardar versões antigas. | `number` | `30` | no |
| <a name="input_nome"></a> [nome](#input\_nome) | Nome do bucket, único no mundo inteiro. | `string` | n/a | yes |

## Outputs

| Name | Description |
|------|-------------|
| <a name="output_arn"></a> [arn](#output\_arn) | Para usar em políticas de acesso. |
<!-- END_TF_DOCS -->
```

## Sem repetir as opções

```yaml .terraform-docs.yml
formatter: markdown table

output:
  file: README.md
  mode: inject

sort:
  by: required
```

Agora basta `terraform-docs .`.

## Conferir no CI

```yaml exemplo
- name: O README está em dia?
  run: |
    terraform-docs .
    git diff --exit-code README.md
```

Se alguém criou uma variável e não regenerou, o `git diff` acusa, e o pull request fica vermelho.

## O que a ferramenta não escreve

- **Para que** o módulo serve e quando **não** usar.
- Um exemplo mínimo que funcione.
- O que custa dinheiro.

Essas três coisas são suas, no texto acima dos marcadores.

> [!sim] Um exemplo em `exemplos/simples/main.tf`
>
> Ele documenta e ainda serve para o teste automático.

> [!nao] `description = "O nome"` em uma variável chamada `nome`
>
> A tabela fica cheia e não informa nada. Diga o formato, o limite ou a consequência.

> [!atencao] Instalação
>
> É um programa único: Homebrew, `go install` ou a imagem do Docker `quay.io/terraform-docs/terraform-docs`, que foi a que usei aqui.
