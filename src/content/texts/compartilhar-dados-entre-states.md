> [!definicao]
>
> Com o projeto dividido, uma camada precisa de dados de outra. Isso se faz lendo os **outputs** do outro estado ou lendo o valor de um lugar combinado.

> [!analogia] O recado para o turno da noite
>
> O turno do dia sabe o número do quarto. Pode **emprestar o caderno inteiro** ao colega, com os segredos junto. Ou pode **escrever o número no quadro**, que é só o que ele precisa.

```animacao
recado-no-quadro-terraform
```

## Caminho 1: terraform_remote_state

A rede publica um output:

```hcl rede/main.tf
resource "random_id" "vpc" {
  byte_length = 4
}

output "vpc_id" {
  value = "vpc-${random_id.vpc.hex}"
}
```

A aplicação lê:

```hcl aplicacao/main.tf
data "terraform_remote_state" "rede" {
  backend = "local"

  config = {
    path = "../rede/terraform.tfstate"
  }
}

output "vou_usar" {
  value = data.terraform_remote_state.rede.outputs.vpc_id
}
```

```bash
terraform -chdir=rede apply
terraform -chdir=aplicacao apply
```

```text saída
vpc_id = "vpc-73b46cd0"
vou_usar = "vpc-73b46cd0"
```

Com o S3, troque `backend = "s3"` e dê `bucket`, `key` e `region`. Só os outputs da **raiz** aparecem; os de módulos, não.

**O problema:** para ler um output, a aplicação precisa de permissão no **arquivo inteiro**, onde moram as senhas da outra camada.

## Caminho 2: publicar em um quadro

A rede escreve no Parameter Store, e a aplicação lê:

```hcl na rede
resource "aws_ssm_parameter" "vpc_id" {
  name  = "/ipe/producao/rede/vpc_id"
  type  = "String"
  value = aws_vpc.principal.id
}
```

```hcl na aplicação
data "aws_ssm_parameter" "vpc_id" {
  name = "/ipe/producao/rede/vpc_id"
}
```

Agora há permissão só para `/ipe/producao/rede/*`. E outros programas, fora do Terraform, também conseguem ler.

## Caminho 3: procurar pela etiqueta

```hcl na aplicação
data "aws_vpc" "principal" {
  tags = {
    Name = "ipe-producao"
  }
}
```

Não precisa de combinação nenhuma, além do nome.

## Qual usar

| | remote_state | Parâmetro | Etiqueta |
| --- | --- | --- | --- |
| Permissão necessária | O estado inteiro | Só o valor | Ler a nuvem |
| Funciona para qualquer valor | Sim | Sim | Só para recursos |
| Quem lê | Terraform | Qualquer programa | Terraform |
| Quebra se | O output mudar de nome | O caminho mudar | A etiqueta mudar |

Dentro de um time pequeno, o primeiro é o mais prático. Entre times, prefira o segundo. No HCP Terraform existe o `tfe_outputs`, que entrega só as saídas.

> [!sim] Trate como contrato
>
> Um output lido por outro projeto não pode mudar de nome sem aviso.

> [!nao] Copiar o identificador e colar no outro projeto
>
> Funciona até a rede ser recriada. Ninguém lembra de onde veio aquele `vpc-0a1b`.

> [!atencao] A aplicação não é avisada
>
> Se a rede muda, a aplicação só percebe no **próximo plano dela**. Depois de mexer em uma camada, rode o plano das que dependem.
