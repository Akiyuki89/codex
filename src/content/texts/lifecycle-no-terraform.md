> [!definicao]
>
> O bloco **`lifecycle`** muda **como** o Terraform cria, troca e apaga um recurso. Ele fica dentro do próprio recurso.

> [!analogia] As regras da mudança
>
> Você vai trocar de geladeira. Regra um: a nova **chega antes** de a velha sair, para a comida não estragar. Regra dois: o piano da avó **não sai da casa**, haja o que houver. Regra três: a bagunça do quarto do filho é **assunto dele**; finja que não viu.

```animacao
geladeira-e-piano-terraform
```

## Criar antes de apagar

O padrão é apagar e depois criar. No meio, não existe nada. Esta linha inverte:

```hcl main.tf
variable "versao" {
  default = "1"
}

resource "random_id" "servidor" {
  byte_length = 4
  keepers     = { versao = var.versao }

  lifecycle {
    create_before_destroy = true
  }
}
```

```text terraform apply -var="versao=2"
random_id.servidor: Creating...
random_id.servidor: Creation complete after 0s
random_id.servidor (o antigo): Destroying...
random_id.servidor: Destruction complete after 0s
Apply complete! Resources: 1 added, 0 changed, 1 destroyed.
```

Primeiro nasce o novo, depois sai o antigo. Um cuidado: por um instante, **os dois existem**. Se o nome precisa ser único, dê erro na certa: use `name_prefix` no lugar de `name`.

## Proibir que apague

```hcl banco/main.tf
resource "local_file" "banco" {
  filename = "banco.dat"
  content  = "dez anos de pedidos"

  lifecycle {
    prevent_destroy = true
  }
}
```

```text terraform destroy
│ Error: Instance cannot be destroyed
│ 
│   on main.tf line 1:
│    1: resource "local_file" "banco" {
│ 
│ Resource local_file.banco has lifecycle.prevent_destroy set, but the plan
│ calls for this resource to be destroyed. To avoid this error and continue
│ with the plan, either disable lifecycle.prevent_destroy or reduce the scope
│ of the plan using the -target option.
╵
```

O limite: se alguém apagar o **bloco inteiro** do código, a regra vai junto, e a proteção some. Em bancos, ligue também a proteção da própria nuvem, como o `deletion_protection`.

## Fingir que não viu

O autoscaling muda o número de máquinas o dia todo. Sem esta regra, cada `apply` voltaria ao número do código:

```hcl exemplo
resource "aws_autoscaling_group" "web" {
  desired_capacity = 2
  # ...

  lifecycle {
    ignore_changes = [desired_capacity]
  }
}
```

O valor vale na **criação**. Depois, o Terraform não mexe mais nele.

## Trocar quando outro mudar

```hcl exemplo
lifecycle {
  replace_triggered_by = [aws_launch_template.web.latest_version]
}
```

“Se o modelo mudar, recrie este recurso também.”

## Resumo

| Regra | Use em |
| --- | --- |
| `create_before_destroy` | Certificados, modelos de máquina, grupos de segurança |
| `prevent_destroy` | Bancos, buckets com dados, chaves |
| `ignore_changes` | Campos que outro sistema controla |
| `replace_triggered_by` | Peças que precisam renascer juntas |

> [!nao] `ignore_changes = all`
>
> Vira um recurso que o Terraform criou e abandonou. Se é isso que você quer, tire do estado com um bloco [removed](/conceitos/blocos-moved-e-removed).

> [!atencao] Os valores são fixos
>
> `prevent_destroy = var.producao` não é aceito: o Terraform precisa saber a regra antes de ler as variáveis. A saída é manter dois blocos ou proteger pela nuvem.
