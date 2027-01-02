> [!definicao]
>
> **Landing zone** ("área de pouso") é a **fundação** de uma empresa na AWS: contas separadas, login único, registros guardados, rede planejada, regras e alertas de gasto. Não é um serviço. É um **desenho**, que você pode montar à mão, com Terraform ou com o [Control Tower](/conceitos/aws-control-tower).

> [!analogia] O terreno antes da casa
>
> Antes de erguer parede, vem o que ninguém fotografa: água, esgoto, luz, muro, endereço. Quem constrói primeiro e depois pensa no esgoto quebra o piso da sala. A landing zone é esse encanamento. Ela fica invisível quando está certa.

```animacao
terreno-encanado-aws
```

## As seis camadas

**Nesta ordem**

```fluxo
Contas | Gestão, registros, segurança, produção, testes
Acesso | Identity Center, MFA, nenhum usuário do IAM
Registros | Trilha da organização em uma conta que ninguém apaga
Regras | Algumas SCPs, políticas declarativas, Config
Rede | Faixas de endereço que não se repetem
Dinheiro | Orçamentos, alertas e etiquetas obrigatórias
```

A rede vem perto do fim e precisa ser **pensada no começo**. Duas contas com a mesma faixa `10.0.0.0/16` nunca poderão conversar sem gambiarra. Uma [planilha de endereços](/conceitos/planejar-os-enderecos-na-aws) no primeiro dia evita isso.

## A versão pequena, para a quitanda

Quatro pessoas, um sistema. A Jandira não precisa de um projeto de seis meses:

| Camada | Decisão | Tempo |
| --- | --- | --- |
| Contas | Gestão, registros, produção, testes | 1 hora |
| Acesso | Identity Center com dois grupos: `administra` e `olha` | 1 hora |
| Registros | Trilha da organização, bucket com trava de exclusão | 1 hora |
| Regras | 3 SCPs: região, não desligar registros, não sair da organização | 1 hora |
| Rede | `10.10.0.0/16` para produção, `10.20.0.0/16` para testes | meia hora |
| Dinheiro | Um orçamento por conta, aviso em 80% | meia hora |

Um dia de trabalho. A versão de um banco tem as mesmas seis camadas, com mais gavetas em cada uma.

## Em código desde o primeiro dia

O miolo cabe em um arquivo de [Terraform](/conceitos/o-que-e-o-terraform):

```hcl fundacao.tf
resource "aws_organizations_organization" "quitanda" {
  feature_set = "ALL"
  aws_service_access_principals = [
    "cloudtrail.amazonaws.com", "config.amazonaws.com",
    "guardduty.amazonaws.com", "sso.amazonaws.com", "ram.amazonaws.com",
  ]
  enabled_policy_types = ["SERVICE_CONTROL_POLICY", "RESOURCE_CONTROL_POLICY", "TAG_POLICY"]
}

locals {
  raiz = aws_organizations_organization.quitanda.roots[0].id
  contas = {
    registros = aws_organizations_organizational_unit.seguranca.id
    producao  = aws_organizations_organizational_unit.cargas.id
    testes    = aws_organizations_organizational_unit.cargas.id
  }
}

resource "aws_organizations_organizational_unit" "seguranca" {
  name      = "Seguranca"
  parent_id = local.raiz
}

resource "aws_organizations_organizational_unit" "cargas" {
  name      = "Cargas"
  parent_id = local.raiz
}

resource "aws_organizations_account" "conta" {
  for_each  = local.contas
  name      = "quitanda-${each.key}"
  email     = "aws+${each.key}@quitanda.com.br"
  parent_id = each.value

  lifecycle { prevent_destroy = true }
}
```

```bash
terraform validate
terraform plan | grep -E 'will be created|^Plan'
```

```text saída
Success! The configuration is valid.

  # aws_organizations_account.conta["producao"] will be created
  # aws_organizations_account.conta["registros"] will be created
  # aws_organizations_account.conta["testes"] will be created
  # aws_organizations_organization.quitanda will be created
  # aws_organizations_organizational_unit.cargas will be created
  # aws_organizations_organizational_unit.seguranca will be created
Plan: 6 to add, 0 to change, 0 to destroy.
```

`prevent_destroy` está ali de propósito. Apagar a linha da conta `producao` não pode significar fechar a conta `producao`.

## O que cada conta nova recebe

Chama-se *baseline*, o enxoval da conta. Aplicado por [StackSets](/conceitos/publicar-em-varias-contas-na-aws), por Terraform ou pelo Control Tower:

- Bloqueio de acesso público do S3 ligado na conta.
- Criptografia padrão dos discos EBS ligada, **em cada região** usada.
- VPC padrão removida.
- Papel do pipeline e papel de [emergência](/conceitos/conta-de-emergencia-break-glass-na-aws).
- Orçamento com alerta, e contatos de segurança e cobrança preenchidos.

Muita coisa dessa lista virou [política declarativa](/conceitos/politicas-declarativas-na-aws): declara-se uma vez na raiz, e a conta já nasce certa.

## Montar à mão ou usar o Control Tower

| | Control Tower | Terraform próprio |
| --- | --- | --- |
| Tempo até funcionar | Horas | Dias |
| Quem conserta quando muda | A AWS, em parte | Você |
| Liberdade | Média | Total |
| Bom para | Primeira estrutura, equipe pequena | Quem já tem Terraform em tudo |

Há ainda o caminho do meio: Organizations em Terraform e **só os controles** do Control Tower.

## Quanto custa a fundação

Contas, Organizations, Identity Center, SCPs e políticas declarativas: **zero**. Pagam-se o Config, o armazenamento dos registros, o GuardDuty e a rede. Em uma empresa pequena, a fundação costuma custar menos que um [NAT Gateway](/conceitos/nat-gateway-na-aws).

> [!nao] A referência da AWS
>
> O documento *AWS Security Reference Architecture* desenha qual serviço de segurança mora em qual conta. Use como mapa, e não como lista de compras.

> [!atencao] Fundação não é desculpa
>
> É comum o projeto "landing zone" consumir meio ano sem nenhum sistema no ar. Monte a versão de um dia, ponha o primeiro sistema em cima e melhore a base com o que doer.
