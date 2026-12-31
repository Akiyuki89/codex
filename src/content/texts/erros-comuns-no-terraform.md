> [!definicao]
>
> Poucos erros respondem pela maior parte das dúvidas. Aqui estão eles, com a **causa** e a **saída**.

> [!analogia] A chave trancada no carro
>
> A chave do carro está dentro da casa, e a chave da casa está dentro do carro. Não adianta forçar uma das portas. É preciso **uma terceira chave**, que não dependa de nenhuma das duas.

```animacao
chave-da-casa-no-carro-terraform
```

## 1. Cycle

```hcl main.tf
resource "terraform_data" "api" {
  input = "aceita visitas de ${terraform_data.site.id}"
}

resource "terraform_data" "site" {
  input = "chama ${terraform_data.api.id}"
}
```

```text terraform validate
│ Error: Cycle:
│   terraform_data.api
│   terraform_data.site
```

Cada um precisa do outro. O caso real mais comum são dois *security groups* que se citam. A saída é tirar a regra de dentro e fazer dela uma **terceira peça**:

```hcl exemplo
resource "aws_security_group" "api" {}
resource "aws_security_group" "site" {}

resource "aws_vpc_security_group_ingress_rule" "site_para_api" {
  security_group_id            = aws_security_group.api.id
  referenced_security_group_id = aws_security_group.site.id
  ip_protocol                  = "tcp"
  from_port                    = 8080
  to_port                      = 8080
}
```

## 2. for_each com valor que ainda não existe

```hcl outro/main.tf
resource "random_pet" "nome" {}

resource "terraform_data" "copia" {
  for_each = toset([random_pet.nome.id])
}
```

```text terraform plan
  # random_pet.nome will be created
│ Error: Invalid for_each argument
│ cannot be determined until apply, and so Terraform cannot determine the
```

O Terraform precisa saber **quantos** são antes de criar. Use como chave um nome escrito por você, e deixe o identificador no valor: `{ principal = random_pet.nome.id }`.

## 3. Já existe

`BucketAlreadyExists`, `EntityAlreadyExists`, `already exists`. Alguém criou antes, à mão ou por outro projeto. [Importe](/conceitos/importar-recursos-no-terraform) ou mude o nome. Nome de bucket é único **no mundo**: pode ser de um desconhecido.

## 4. Quota

`LimitExceeded`, `VcpuLimitExceeded`, `Quota exceeded`. A conta chegou ao limite do serviço, comum em contas novas. Peça aumento no painel (Service Quotas na AWS). Leva de minutos a dias.

## 5. Não dá para apagar

`DependencyViolation`, `BucketNotEmpty`. Algo ainda usa aquilo. Muitas vezes é uma peça que **a nuvem** criou, como a interface de rede de um balanceador. Espere alguns minutos e tente de novo, ou procure o dono no painel.

## 6. Tempo esgotado

`timeout while waiting for state`. O recurso demorou mais que o limite. Ele pode **ter sido criado**: veja no painel antes de tentar de novo. Alguns recursos aceitam um bloco `timeouts`.

## 7. Mudança que não acaba

Todo plano mostra a mesma alteração, mesmo depois de aplicar.

```ramos
O que muda sempre?
Um timestamp() no código -> Tire
A ordem de uma lista -> Use um conjunto
Maiúsculas ou espaço que a nuvem reescreve -> Escreva como ela devolve
Outro programa ajusta o valor -> ignore_changes
```

> [!sim] Anote os seus
>
> Um arquivo `ERROS.md` no repositório, com a mensagem e a solução. O próximo a sofrer é você mesmo, daqui a seis meses.

> [!nao] Rodar o mesmo comando dez vezes
>
> Se falhou por permissão ou por quota, a décima falha igual.

> [!atencao] Erro que some sozinho
>
> Permissões novas demoram segundos para valer em toda a nuvem. Se o `apply` falhou com `AccessDenied` logo depois de criar um papel, a segunda tentativa costuma passar.
