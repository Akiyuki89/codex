> [!definicao]
>
> Há três coisas para atualizar: o **Terraform**, os **providers** e os **módulos**. Cada uma tem o seu ritmo, e a regra é a mesma: uma por vez, com o plano na mão.

> [!analogia] A revisão do carro
>
> A cada dez mil quilômetros, troca-se o óleo, e leva uma hora. Quem pula cinco revisões não economiza cinco horas: **perde o motor**, e fica uma semana a pé.

```animacao
revisao-dos-dez-mil-terraform
```

## O número já avisa

| De → para | O que esperar |
| --- | --- |
| 6.75.0 → 6.75.1 | Correção. Atualize |
| 6.75 → 6.76 | Novidades, sem quebrar |
| 6.x → 7.0 | **Leia o guia.** Coisas mudaram ou sumiram |

O próprio Terraform promete que código escrito para uma 1.x funciona nas próximas 1.x.

## Atualizar um provider

```hcl main.tf
terraform {
  required_providers {
    random = {
      source  = "hashicorp/random"
      version = "~> 3.6.0"
    }
  }
}

resource "random_pet" "servidor" {}
```

```text a versão hoje
  version     = "3.6.3"
```

Mude a faixa para `~> 3.9` e peça para subir:

```bash
terraform init -upgrade
terraform plan
```

```text saída
- Using hashicorp/random v3.9.1 from the shared cache directory
No changes. Your infrastructure matches the configuration.
```

`No changes` é o resultado que se procura. Grave no Git o `main.tf` e o arquivo de lock, juntos.

## Atualizar uma versão grande

**De 6.x para 7.0**

```fluxo
Vá primeiro até a última 6.x e resolva todos os avisos
Leia o guia de atualização do provider
Mude a faixa para ~> 7.0 em um branch
init -upgrade e plan na homologação
Ajuste até o plano ficar vazio
Repita em produção
```

O primeiro passo é o segredo: os avisos da última 6.x são a **lista do que vai quebrar**.

## Atualizar o Terraform

A versão nova grava o estado, e a antiga pode se recusar a ler. **Todos** mudam juntos: as pessoas e o CI. Um arquivo `.terraform-version` na pasta, lido pelo tfenv ou pelo mise, mantém o combinado.

## Deixar um robô lembrar

```json renovate.json
{
  "extends": ["config:recommended"],
  "packageRules": [
    {
      "matchManagers": ["terraform"],
      "matchUpdateTypes": ["minor", "patch"],
      "groupName": "terraform"
    }
  ]
}
```

O Renovate abre um pull request por semana com as versões novas. O CI mostra o plano. Se está vazio, alguém aprova em um minuto. O Dependabot também entende Terraform.

> [!sim] Um pull request só para a atualização
>
> Se o plano mostrar algo, você sabe que foi a versão.

> [!nao] Ficar dois anos sem mexer
>
> A atualização vira um projeto. E enquanto isso você não recebe correções de segurança.

> [!atencao] Voltar atrás
>
> Desfaça o commit do lock e rode `terraform init`. Para o provider, costuma funcionar se você ainda **não aplicou**. Depois de aplicar, o estado pode estar em um formato que a versão antiga não lê.
