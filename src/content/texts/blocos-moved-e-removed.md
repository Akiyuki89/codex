> [!definicao]
>
> O bloco **`moved`** diz “o que se chamava A agora se chama B”. O bloco **`removed`** diz “pare de cuidar disto”. Nenhum dos dois mexe no recurso de verdade.

> [!analogia] Aviso aos Correios
>
> Você mudou de sobrenome. Se não avisar, para os Correios o morador antigo **sumiu**, e chegou um desconhecido. Um formulário resolve: “é a mesma pessoa, com outro nome”.

```animacao
aviso-aos-correios-terraform
```

## Renomear

```hcl main.tf
resource "random_pet" "servidor1" {}
```

O nome novo, com o aviso:

```hcl main.tf
resource "random_pet" "site" {}

moved {
  from = random_pet.servidor1
  to   = random_pet.site
}
```

```text terraform plan
  # random_pet.servidor1 has moved to random_pet.site
Plan: 0 to add, 0 to change, 0 to destroy.
```

`0 to add, 0 to destroy`. Sem o bloco, seriam um de cada.

## De count para for_each

```hcl exemplo
moved {
  from = aws_instance.web[0]
  to   = aws_instance.web["ana"]
}

moved {
  from = aws_instance.web[1]
  to   = aws_instance.web["bia"]
}
```

## Para dentro de um módulo

```hcl exemplo
moved {
  from = aws_s3_bucket.fotos
  to   = module.armazenamento.aws_s3_bucket.fotos
}
```

## Parar de cuidar, sem apagar

O banco vai para outro projeto. Tire o `resource` e deixe:

```hcl main.tf
removed {
  from = random_pet.site

  lifecycle {
    destroy = false
  }
}
```

```text terraform plan
 # random_pet.site will no longer be managed by Terraform, but will not be destroyed
 # (destroy = false is set in the configuration)
Plan: 0 to add, 0 to change, 0 to destroy.
│ Warning: Some objects will no longer be managed by Terraform
│ the following objects, but it will not delete them:
│ After applying this plan, Terraform will no longer manage these objects.
```

Com `destroy = true`, ou sem o bloco, o recurso seria apagado.

## Entregar a outro projeto

**Mudar um recurso de projeto**

```fluxo
No projeto novo: escreva o resource e um bloco import
Aplique no projeto novo
No projeto antigo: troque o resource por removed com destroy = false
Aplique no projeto antigo
Os dois planos devem dizer que nada muda
```

Nessa ordem, em nenhum momento o recurso fica sem dono.

## Quando apagar os blocos

O `moved` pode sair depois que **todos** os ambientes aplicaram. Em um módulo usado por outros times, deixe por bastante tempo: alguém ainda vai atualizar a partir da versão antiga.

> [!nao] Renomear e mudar o conteúdo no mesmo pull request
>
> O revisor não consegue separar o que é nome do que é mudança de verdade. Faça em dois.

> [!atencao] `moved` não troca o tipo
>
> Em geral, ele vale entre recursos do mesmo tipo. Alguns providers aceitam casos especiais, como `null_resource` para `terraform_data`. Nos demais, use `removed` e `import`.
