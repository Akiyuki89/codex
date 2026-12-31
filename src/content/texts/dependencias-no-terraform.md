> [!definicao]
>
> Uma **dependência** diz que uma peça precisa existir antes de outra. Ela é **implícita** quando nasce de uma citação no código, e **explícita** quando você escreve `depends_on`.

> [!analogia] Vestir-se de manhã
>
> Meia antes do sapato: não há outro jeito. Já a camisa e a meia **não dependem** uma da outra, e com quatro mãos você vestiria as duas ao mesmo tempo. À noite, tira-se na ordem contrária.

```animacao
meia-antes-do-sapato-terraform
```

## A implícita

```hcl main.tf
resource "random_pet" "nome" {}

resource "local_file" "placa" {
  filename = "placa.txt"
  content  = random_pet.nome.id
}

resource "local_file" "solto" {
  filename = "solto.txt"
  content  = "não dependo de ninguém"
}
```

`placa` cita `random_pet.nome.id`. Bastou isso:

```text terraform apply
local_file.solto: Creating...
random_pet.nome: Creating...
local_file.solto: Creation complete after 0s
random_pet.nome: Creation complete after 0s
local_file.placa: Creating...
local_file.placa: Creation complete after 0s
Apply complete! Resources: 3 added, 0 changed, 0 destroyed.
```

A placa esperou o nome. O arquivo solto não esperou ninguém.

## A ordem de apagar

```text terraform destroy
local_file.placa: Destroying...
local_file.solto: Destroying...
local_file.solto: Destruction complete after 0s
local_file.placa: Destruction complete after 0s
random_pet.nome: Destroying...
random_pet.nome: Destruction complete after 0s
Destroy complete! Resources: 3 destroyed.
```

O nome é o último a sair, porque a placa precisava dele.

## Quando usar depends_on

A ligação existe **no mundo real**, mas não no código. O exemplo clássico: um servidor cujo programa lê um bucket assim que liga. O código do servidor cita o papel de acesso, e não a **permissão** ligada a esse papel:

```hcl exemplo
resource "aws_iam_role_policy" "ler_fotos" {
  role   = aws_iam_role.servidor.id
  policy = data.aws_iam_policy_document.ler_fotos.json
}

resource "aws_instance" "web" {
  ami                  = var.imagem
  instance_type        = "t3.micro"
  iam_instance_profile = aws_iam_instance_profile.servidor.name

  # Sem isto, o programa pode ligar antes de ter a permissão
  depends_on = [aws_iam_role_policy.ler_fotos]
}
```

Escreva o motivo em um comentário. Quem ler daqui a um ano vai agradecer.

## O ciclo

```hcl ciclo/main.tf
resource "local_file" "a" {
  filename = "a.txt"
  content  = local_file.b.filename
}

resource "local_file" "b" {
  filename = "b.txt"
  content  = local_file.a.filename
}
```

```text saída
│ Error: Cycle:
```

Cada um espera o outro. A saída é tirar a ligação de um dos lados, em geral com uma **terceira** peça que cuida só da ligação.

> [!nao] depends_on por garantia
>
> Ele torna o plano mais lento e mais vago: o Terraform passa a dizer `(known after apply)` onde antes sabia a resposta. Se já existe uma citação, não precisa.

> [!atencao] Existir não é estar pronto
>
> O Terraform espera a nuvem dizer “criado”. O banco pode levar mais um minuto para aceitar conexões. Isso o `depends_on` não resolve: quem deve tentar de novo é o programa.
