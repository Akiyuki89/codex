> [!definicao]
>
> **Trivy** e **Checkov** leem o código do Terraform e apontam configurações perigosas, com base em centenas de regras prontas. Não acessam a nuvem.

> [!analogia] O corretor ortográfico
>
> Ele sublinha em vermelho enquanto você digita. Acerta quase sempre, às vezes implica com o **sobrenome da sua tia**. Você corrige os erros e ensina a ele os nomes.

```animacao
corretor-e-o-sobrenome-terraform
```

## Um código com problemas

```hcl main.tf
resource "aws_security_group" "banco" {
  name        = "loja-banco"
  description = "Banco da loja"

  ingress {
    description = "Postgres"
    from_port   = 5432
    to_port     = 5432
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }
}

resource "aws_db_instance" "loja" {
  identifier        = "loja"
  engine            = "postgres"
  instance_class    = "db.t4g.micro"
  allocated_storage = 20
  username          = "loja"
  storage_encrypted = false

  publicly_accessible         = true
  manage_master_user_password = true
}
```

É Terraform válido. O `validate` aprova, e o `plan` também.

```bash
trivy config --severity HIGH,CRITICAL .
```

```text saída, resumida
HIGH  AWS-0080
  RDS encryption has not been enabled at a DB Instance level.
  linha 20
HIGH  AWS-0180
  RDS Publicly Accessible
  linha 22
```

Banco sem criptografia e com endereço público, antes de existir qualquer coisa. As linhas apontam o lugar exato.

## O que ele deixou passar

Olhe de novo o código: a porta 5432 está aberta para `0.0.0.0/0`, o mundo inteiro. É o pior erro do arquivo, e o Trivy **não disse nada**, nem nos níveis mais baixos. Fiz o teste com a versão 0.76.

Por isso o scanner é uma das barreiras, e não a única. Regras que são importantes para você merecem ser escritas como [política](/conceitos/politica-como-codigo).

## Aceitar um risco, por escrito

Às vezes o aviso não serve para o seu caso. O Trivy marca como `CRITICAL` uma saída liberada para qualquer endereço, e quase todo servidor precisa disso para baixar atualizações. Diga no código:

```hcl exemplo
resource "aws_security_group" "site" {
  name = "loja-site"

  # O servidor baixa pacotes de muitos endereços
  #trivy:ignore:AWS-0104
  egress {
    description = "Saída para a internet"
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }
}
```

A exceção fica **ao lado do motivo**, e passa por revisão.

## Trivy ou Checkov?

| | Trivy | Checkov |
| --- | --- | --- |
| Feito em | Go, um arquivo só | Python, pelo pip |
| Também examina | Imagens, dependências, segredos | Várias linguagens de IaC, segredos |
| Regras suas | Em Rego | Em Python ou YAML |
| Lê o plano em JSON | Sim | Sim |

Um dos dois basta. Os dois juntos dobram os avisos, e não a segurança. O `tfsec`, citado em muitos textos, foi absorvido pelo Trivy.

## Ler o plano, e não só o código

Valores que vêm de variáveis só aparecem no plano:

```bash
terraform plan -out=p.tfplan
terraform show -json p.tfplan > plano.json
trivy config plano.json
```

## Adotar sem revolta

**Aos poucos**

```fluxo
Semana 1: rode e só olhe
Semana 2: bloqueie o que é CRITICAL
Mês 2: corrija os HIGH antigos e bloqueie os novos
Depois: revise as exceções a cada trimestre
```

> [!sim] No pre-commit e no CI
>
> Na sua máquina, o aviso é rápido. No CI, é obrigatório.

> [!nao] Bloquear tudo no primeiro dia
>
> Aparecem 300 avisos, o time cria 300 exceções sem ler, e a ferramenta morre.

> [!atencao] O que ele não vê
>
> Um projeto pode passar em tudo e ainda dar acesso demais a alguém. O scanner conhece **configurações** ruins. A lógica do seu sistema, só uma pessoa entende.
