> [!definicao]
>
> **Drift** (desvio) é quando a infraestrutura real ficou diferente do código, quase sempre porque alguém mexeu no painel. Aqui está como achar e resolver.

> [!analogia] A planta e a parede nova
>
> A planta mostra quatro cômodos. Alguém ergueu uma parede no fim de semana. Antes de derrubar, pergunte: **era necessária**? Se sim, corrija a planta. Se não, a parede sai.

```animacao
parede-fora-da-planta-terraform
```

## O cenário

```hcl main.tf
terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
  }
}

resource "aws_ssm_parameter" "limite" {
  name  = "/loja/limite-de-pedidos"
  type  = "String"
  value = "100"
}
```

Na Black Friday, alguém aumentou no painel:

```bash
aws ssm put-parameter --name /loja/limite-de-pedidos --value 500 --overwrite
```

## Descobrir

```bash
terraform plan -refresh-only
```

```text saída
Note: Objects have changed outside of Terraform
  # aws_ssm_parameter.limite has changed
      ~ value           = (sensitive value)
      ~ version         = 1 -> 2
```

O `-refresh-only` mostra **só** o que mudou por fora, sem misturar com o que você editou. O valor aparece escondido porque o provider trata todo parâmetro como sensível. Para ver:

```text aws ssm get-parameter
500
```

## Decidir

```ramos
Quem está certo?
O código -> terraform apply desfaz a mudança do painel
O painel -> Escreva o valor novo no código e aplique
Um programa muda isso de propósito -> ignore_changes
Não sei -> Pergunte a quem mudou, antes de tudo
```

Aqui, o painel estava certo. Atualizo o código para `500`:

```text terraform plan
No changes. Your infrastructure matches the configuration.
```

Uma verdade só outra vez.

## O perigo do apply distraído

Se alguém rodasse `apply` por outro motivo naquela sexta, o limite voltaria para 100 **no meio da Black Friday**. O plano avisaria, em uma linha entre outras vinte.

## Descobrir cedo

```bash
terraform plan -detailed-exitcode
```

| Código | Significa |
| --- | --- |
| 0 | Tudo igual |
| 1 | Erro |
| 2 | Há diferença |

Com ele, um robô [confere toda noite](/conceitos/drift-com-agendamento) e avisa.

## Diminuir na origem

- **Painel só para olhar.** Em produção, as pessoas têm acesso de leitura.
- **Uma porta de emergência.** Um acesso temporário, registrado, para quando o prédio pega fogo.
- **O combinado depois do incêndio:** quem mexeu abre o pull request no dia seguinte.

> [!nao] Apagar a mudança de outra pessoa sem perguntar
>
> Ela pode ter resolvido um problema que você não conhece.

> [!atencao] O que o Terraform não vê
>
> Ele só relê o que está **no estado**. Um servidor inteiro criado à mão não aparece em plano nenhum. Para isso, compare com o inventário da nuvem, ou procure o que não tem a etiqueta `criado-por`.
