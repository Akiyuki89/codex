> [!definicao]
>
> As duas descrevem infraestrutura em arquivo e criam tudo com um comando. O **CDK** é programação que vira CloudFormation, só para a AWS. O **Terraform** é uma linguagem própria, a HCL, que fala com a AWS e com centenas de outros serviços. Nenhuma está errada. A pergunta é qual combina com a sua equipe.

> [!analogia] A oficina e a concessionária
>
> A **concessionária** atende uma marca só, conhece cada parafuso e guarda a ficha do carro. A **oficina do bairro** mexe em todas as marcas, e a ficha fica com você, na gaveta. Quem tem três carros de marcas diferentes vai à oficina. Quem tem um, da marca, pode gostar da concessionária. Levar o mesmo carro às duas na mesma semana é pedir confusão.

```animacao
oficina-ou-concessionaria-aws
```

## Lado a lado

| | CDK | Terraform |
|---|---|---|
| Linguagem | TypeScript, Python, Java, C#, Go | HCL |
| Alcance | AWS | AWS, Cloudflare, GitHub, Datadog, outras nuvens |
| Estado | na AWS, dentro da pilha | um arquivo seu, em um [balde](/conceitos/estado-do-terraform) |
| Falhou no meio | desfaz sozinho | **para** onde está. Você corrige e aplica de novo |
| Mudança feita por fora | só aparece se você pedir | aparece em todo `plan` |
| Serviço lançado ontem | quando chegar ao CloudFormation | quando o *provider* for atualizado |
| Limite | 500 recursos por pilha | nenhum fixo; muito grande fica lento |
| Preparo | `cdk bootstrap` por conta e região | balde para o estado |
| Preço | gratuito | gratuito na linha de comando |
| Licença | Apache 2.0 | BSL. O OpenTofu é a versão aberta |

## A diferença que mais pesa

É o que acontece quando alguém mexe pelo console. Uma fila criada pelo Terraform com 60 segundos:

```hcl main.tf
terraform {
  required_providers {
    aws = { source = "hashicorp/aws" }
  }
}

provider "aws" {
  region = "sa-east-1"
}

resource "aws_sqs_queue" "recibos" {
  name                       = "quitanda-recibos"
  visibility_timeout_seconds = 60
}
```

De madrugada, alguém muda para 300 no console. No dia seguinte:

```bash
terraform plan | grep -E '^ +[~+-] (resource|visibility)|^Plan'
```

```text saída
  ~ resource "aws_sqs_queue" "recibos" {
      ~ visibility_timeout_seconds        = 300 -> 60
Plan: 0 to add, 1 to change, 0 to destroy.
```

O Terraform foi olhar a fila **de verdade**, viu 300 e propõe voltar a 60. O `cdk diff` compara o seu código com o **modelo** publicado e responde que não há diferença. Para o CDK enxergar, existe um comando à parte, `cdk drift`. (Fila de um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack).)

E o oposto: se a criação falha no quarto recurso de dez, o CloudFormation apaga os três primeiros. O Terraform deixa os três e marca o que falta. Um protege de ambiente pela metade; o outro não joga fora o banco que levou 20 minutos para subir.

## Escolher

```ramos
Qual é a sua situação?
Você usa Cloudflare, GitHub ou outra nuvem junto -> Terraform
A equipe é de programadores e só usa AWS -> CDK
Há uma equipe de infraestrutura separada -> Terraform, que é o mais conhecido nessa área
Quer que ninguém cuide de arquivo de estado -> CDK
A empresa já tem um dos dois funcionando -> o que já existe
```

O último ramo ganha quase sempre. Trocar de ferramenta custa meses e não entrega nada ao cliente.

## Usar os dois sem briga

Dá certo quando cada um tem o seu **território**. Um arranjo comum:

```arvore
quitanda/
├── plataforma/ # Terraform: contas, rede, DNS, banco
│   └── saidas # grava os nomes no Parameter Store
└── loja/ # CDK: funções, filas, API
    └── leitura # lê os nomes do Parameter Store
```

O [Parameter Store](/conceitos/dividir-em-stacks-e-passar-valores-na-aws) é a ponte. Nenhum dos dois edita o que é do outro.

## E o CDK para Terraform?

Existiu o **CDKTF**, que escrevia Terraform em TypeScript. A HashiCorp encerrou o projeto em 10 de dezembro de 2025 e arquivou o código. Há uma continuação mantida pela comunidade. Para projeto novo, escolha um dos dois caminhos.

Outros nomes que aparecem: **Pulumi**, com linguagens comuns e várias nuvens, e **Ansible**, para configurar o que há **dentro** do servidor. A comparação deles está em [Terraform, CloudFormation, Pulumi e Ansible](/conceitos/terraform-cloudformation-pulumi-e-ansible).

## Mudar de um para outro

Recurso criado não precisa ser recriado. O Terraform adota com o bloco `import`; o CDK, com `cdk import`. A ordem segura: marque o recurso para ser **mantido** na ferramenta velha, tire-o de lá, adote na nova e confira se o plano sai **vazio**.

## Quanto custa

As duas são gratuitas para usar pela linha de comando. O que custa é gente: aprender, manter módulos e atualizar versões. Serviço pago de estado e execução, como o HCP Terraform, é opcional.

> [!atencao] Duas ferramentas, um recurso
>
> A etiqueta da fila é posta pelo Terraform e tirada pelo CDK, toda noite. Cada uma acha que a outra errou. Antes de criar, procure se o recurso já tem dono: as pilhas do CloudFormation deixam a etiqueta `aws:cloudformation:stack-name`.
