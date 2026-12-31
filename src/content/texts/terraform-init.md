> [!definicao]
>
> **`terraform init`** prepara a pasta para trabalhar: baixa os providers, busca os módulos e conecta o lugar onde o estado será guardado.

> [!analogia] Arrumar a bancada
>
> Antes de cozinhar, você pega as panelas, separa os ingredientes e liga o forno. Ainda **não há comida**. Mas sem isso não começa. E arrumar uma bancada já arrumada não estraga nada.

```animacao
arrumar-a-bancada-terraform
```

## A primeira vez

```hcl main.tf
terraform {
  required_providers {
    random = {
      source  = "hashicorp/random"
      version = "~> 3.9"
    }
  }
}

resource "random_pet" "nome" {}
```

```bash
terraform init
```

```text saída
Initializing the backend...
Initializing provider plugins...
- Finding hashicorp/random versions matching "~> 3.9"...
- Using hashicorp/random v3.9.1
Terraform has created a lock file .terraform.lock.hcl to record the provider
Terraform has been successfully initialized!
```

O que apareceu na pasta:

| Item | O que é |
| --- | --- |
| `.terraform/` | Providers e módulos baixados |
| `.terraform.lock.hcl` | As [versões exatas](/conceitos/versoes-e-lock-do-terraform) |

## Quando rodar de novo

```ramos
O que mudou?
Um provider ou a versão dele -> init
Um bloco module novo -> init
O bloco backend -> init com -migrate-state ou -reconfigure
Você acabou de clonar o projeto -> init
Só recursos e variáveis -> Não precisa
```

Se esquecer, ele lembra você:

```text terraform plan, depois de usar um provider novo
│ Error: Inconsistent dependency lock file
│ 
│ The following dependency selections recorded in the lock file are
│ inconsistent with the current configuration:
│   - provider registry.terraform.io/hashicorp/local: required by this configuration but no version is selected
│ 
│ To update the locked dependency selections to match a changed
│ configuration, run:
│   terraform init -upgrade
╵
```

## Opções úteis

| Opção | Para quê |
| --- | --- |
| `-upgrade` | Buscar versões mais novas, dentro da faixa permitida |
| `-migrate-state` | Mudei o backend; **leve** o estado junto |
| `-reconfigure` | Mudei o backend; **ignore** o anterior |
| `-backend=false` | Só baixar, sem ligar o estado. Bom para validar no CI |
| `-backend-config=arq` | Completar o backend com valores de fora |
| `-input=false` | Não perguntar nada. Para robôs |

> [!nao] `-reconfigure` quando queria migrar
>
> Ele começa com o estado **vazio** no lugar novo. O próximo plano quer criar tudo outra vez. Se você ainda quer os recursos, é `-migrate-state`.

> [!atencao] Pasta pesada?
>
> Cada projeto baixa a sua cópia dos providers, e o da AWS tem centenas de MB. A variável `TF_PLUGIN_CACHE_DIR` aponta uma pasta comum a todos os projetos.
