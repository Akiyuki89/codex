> [!definicao]
>
> Um arquivo **`.tfvars`** é a folha de respostas das variáveis: só nomes e valores, sem bloco nenhum.

> [!analogia] Quem manda no almoço
>
> A escola tem um **cardápio padrão**. A cozinheira pode trocar. O bilhete da mãe vale mais que o cardápio. E o que você pede **na hora, no balcão**, vale mais que tudo. O último a falar decide.

```animacao
bilhete-no-balcao-terraform
```

## O arquivo

```hcl variaveis.tf
variable "ambiente" {
  type    = string
  default = "padrao"
}
variable "copias" {
  type    = number
  default = 1
}
```

```hcl terraform.tfvars
ambiente = "teste"
copias   = 2
```

O nome `terraform.tfvars` é lido sozinho:

```text saída
"teste com 2"
```

## Um arquivo por ambiente

```hcl producao.tfvars
ambiente = "producao"
copias   = 4
```

Este nome não é automático. Você escolhe na hora:

```bash
terraform plan -var-file=producao.tfvars
```

```text saída
"producao com 4"
```

## A variável de ambiente

`TF_VAR_` mais o nome. É o jeito preferido dos robôs de CI:

```bash
export TF_VAR_copias=9
```

```text saída
2
```

Continua 2! O arquivo `terraform.tfvars` vence a variável de ambiente.

## Quem vence

Do mais fraco para o mais forte:

| Ordem | Lugar |
| --- | --- |
| 1 | `default`, no bloco `variable` |
| 2 | Variável de ambiente `TF_VAR_nome` |
| 3 | `terraform.tfvars` |
| 4 | `terraform.tfvars.json` |
| 5 | `*.auto.tfvars`, em ordem alfabética |
| 6 | `-var` e `-var-file`, na ordem em que aparecem |

Prova do último:

```bash
terraform console -var-file=producao.tfvars -var="copias=7"
```

```text var.copias
7
```

## O que vai para o Git

- **Vai:** arquivos por ambiente **sem segredo**, como `producao.tfvars`.
- **Não vai:** qualquer um com senha. Para esses, use um [cofre](/conceitos/segredos-no-terraform).

> [!sim] Ponha um exemplo no repositório
>
> Um `exemplo.tfvars` preenchido com valores de mentira ensina o formato a quem acabou de chegar.

> [!nao] Valor digitado na linha de comando em produção
>
> Ninguém sabe depois qual `-var` foi usado. O que está em arquivo tem histórico.

> [!atencao] Nome errado no arquivo passa com aviso
>
> Se o tfvars traz uma variável que não existe no código, o Terraform **avisa** e continua. Leia os avisos: muitas vezes é só um erro de digitação, e o valor que você queria não valeu.
