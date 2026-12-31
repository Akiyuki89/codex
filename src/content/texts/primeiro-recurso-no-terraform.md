> [!definicao]
>
> Um **recurso** (*resource*) é uma peça de infraestrutura: um servidor, uma regra de rede, uma pasta na nuvem. Aqui você cria um **bucket**, que é um lugar para guardar arquivos na AWS.

> [!analogia] O primeiro pedido no balcão
>
> Você escreve o pedido, o atendente **repete em voz alta** (“um pão, um café, certo?”) e só prepara depois do seu “certo”. Mudou de ideia? Ele troca só o que mudou.

```animacao
pedido-no-balcao-terraform
```

## 1. A pasta e o arquivo

```hcl main.tf
terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
  }
}

provider "aws" {
  region = "sa-east-1"
}

resource "aws_s3_bucket" "fotos" {
  bucket = "ipe-fotos-2026"
}
```

| Bloco | O que diz |
| --- | --- |
| `terraform` | De quais providers o projeto precisa |
| `provider "aws"` | Como falar com a AWS: aqui, a região de São Paulo |
| `resource "aws_s3_bucket" "fotos"` | “Quero um bucket.” `aws_s3_bucket` é o **tipo**; `fotos` é o **apelido** dentro do código |

O apelido é seu. O nome de verdade, que aparece na AWS, é o `bucket`. Ele precisa ser único no mundo inteiro, entre todos os clientes.

## 2. Baixar o provider

```bash
terraform init
```

```text saída
Terraform has been successfully initialized!
```

## 3. Ler o plano

```bash
terraform plan
```

```text o que importa
  # aws_s3_bucket.fotos will be created
  + resource "aws_s3_bucket" "fotos" {
      + arn                         = (known after apply)
      + bucket                      = "ipe-fotos-2026"
      + force_destroy               = false
Plan: 1 to add, 0 to change, 0 to destroy.
```

- `+` quer dizer **criar**.
- `(known after apply)` é o que só a AWS sabe responder, como o identificador.
- A última linha é o resumo. Leia **sempre**.

## 4. Aplicar

```bash
terraform apply
```

Ele repete o plano e pergunta. Só a palavra `yes` serve:

```text saída
  Terraform will perform the actions described above.
  Only 'yes' will be accepted to approve.
  Enter a value: 
aws_s3_bucket.fotos: Creating...
aws_s3_bucket.fotos: Creation complete after 0s [id=ipe-fotos-2026]
Apply complete! Resources: 1 added, 0 changed, 0 destroyed.
```

## 5. Mudar

Ponha uma etiqueta no bucket:

```hcl a parte que mudou
resource "aws_s3_bucket" "fotos" {
  bucket = "ipe-fotos-2026"

  tags = {
    time = "site"
  }
}
```

```text terraform plan
  ~ update in-place
  # aws_s3_bucket.fotos will be updated in-place
  ~ resource "aws_s3_bucket" "fotos" {
      ~ tags                        = {
          + "time" = "site"
      ~ tags_all                    = {
          + "time" = "site"
Plan: 0 to add, 1 to change, 0 to destroy.
```

O `~` quer dizer **alterar no lugar**. O bucket continua o mesmo, com os arquivos dentro.

## 6. Apagar

```bash
terraform destroy
```

```text saída
aws_s3_bucket.fotos: Destruction complete after 0s
Destroy complete! Resources: 1 destroyed.
```

> [!sim] Faça o ciclo inteiro hoje, mais de uma vez
>
> Criar, mudar e apagar algo pequeno ensina mais do que ler sobre isso.

> [!nao] Escrever a chave da AWS no arquivo .tf
>
> Ela iria parar no Git. O provider lê a chave do ambiente ou do login da AWS CLI. Veja em [Configurar o provider da AWS](/conceitos/provider-da-aws-no-terraform).

> [!atencao] Sem conta na AWS?
>
> Estas saídas saíram de um **emulador** local da AWS, o Moto. Para treinar o ciclo sem nuvem nenhuma, troque o recurso por um `local_file`.
