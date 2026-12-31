> [!definicao]
>
> Um **ambiente** é uma cópia completa do sistema para um fim: desenvolver, testar ou atender clientes. No Terraform, é o **mesmo código** com valores e estados diferentes.

> [!analogia] O ensaio geral
>
> A peça estreia no sábado. Na sexta, há um ensaio com o **mesmo cenário** e a plateia vazia. Se a porta do cenário emperra, emperra na sexta. Ensaiar em uma garagem não revela a porta.

```animacao
ensaio-geral-terraform
```

## Os três de costume

| Ambiente | Para quê | Tamanho |
| --- | --- | --- |
| **Desenvolvimento** | Experimentar, quebrar | O mínimo |
| **Homologação** (*staging*) | O ensaio geral | Mesma forma, menor |
| **Produção** | Os clientes | Completo |

Uma pessoa com um site pequeno pode começar só com produção e outro ambiente.

## Iguais em quê?

**Iguais na forma:** a mesma rede, os mesmos tipos de peça, as mesmas permissões, a mesma versão.

**Diferentes no tamanho:** máquinas menores, uma cópia em vez de três, backup mais curto.

```hcl main.tf
variable "ambiente" {
  type = string
  validation {
    condition     = contains(["dev", "homologacao", "producao"], var.ambiente)
    error_message = "Use dev, homologacao ou producao."
  }
}

locals {
  tamanhos = {
    dev         = { copias = 1, memoria = 512, backup_dias = 1 }
    homologacao = { copias = 2, memoria = 512, backup_dias = 1 }
    producao    = { copias = 3, memoria = 2048, backup_dias = 30 }
  }
  t = local.tamanhos[var.ambiente]
}

output "resumo" {
  value = "${local.t.copias} cópias de ${local.t.memoria} MB, backup de ${local.t.backup_dias} dias"
}
```

```text cada ambiente
dev: 1 cópias de 512 MB, backup de 1 dias
homologacao: 2 cópias de 512 MB, backup de 1 dias
producao: 3 cópias de 2048 MB, backup de 30 dias
```

## O que nunca se divide

- **Estado.** Um arquivo por ambiente. Um erro no teste não pode tocar a produção.
- **Senhas.** Cada ambiente com as suas.
- **Conta na nuvem**, de preferência. É a parede mais forte que existe.

## Como organizar

```ramos
Qual jeito?
Poucos ambientes, que duram -> Pastas por ambiente
Mesmo código, só mudam valores -> Um código e um tfvars por ambiente
Cópias temporárias para teste -> Workspaces
Muitos ambientes, contas e regiões -> Terragrunt ou Stacks
```

> [!sim] Promova, não copie
>
> A mudança passa por dev, depois homologação, depois produção, sempre com o **mesmo commit**.

> [!nao] `if` por ambiente espalhado pelo código
>
> `count = var.ambiente == "producao" ? 1 : 0` em vinte lugares faz a homologação deixar de ser um ensaio. Concentre as diferenças em um `locals`, como acima.

> [!atencao] Dados de clientes no teste
>
> Não copie o banco de produção para a homologação sem trocar nomes, e-mails e documentos. Pela [LGPD](/conceitos/lgpd-para-quem-desenvolve), dado pessoal exige proteção em qualquer ambiente.
