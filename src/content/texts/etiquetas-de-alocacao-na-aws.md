> [!definicao]
>
> Uma **etiqueta** (*tag*) é um par de nome e valor colado em um recurso: `equipe = loja`. Ela vira **etiqueta de alocação** quando você a ativa na tela de cobrança. A partir daí, a fatura sabe separar os gastos por ela.

> [!analogia] O nome na marmita
>
> A geladeira do trabalho tem trinta potes iguais. Na sexta, alguém pergunta de quem é o pote azul, e ninguém responde. A regra nova cabe em uma linha: **pote sem nome vai embora na sexta**. Em duas semanas, todo pote tem nome. E descobriu-se que nove eram da mesma pessoa.

```animacao
nome-na-marmita-aws
```

## Dois passos, e o segundo é esquecido

**Do recurso à fatura**

```fluxo
Etiquetar o recurso | equipe = loja
Esperar | até 24 horas para a chave aparecer na tela de cobrança
Ativar | Billing → Cost allocation tags, na conta de gestão
Esperar de novo | os custos novos passam a sair separados
```

```bash
aws ce update-cost-allocation-tags-status \
  --cost-allocation-tags-status TagKey=equipe,Status=Active
```

Ativou tarde? Há um **preenchimento para trás** (*backfill*) de até 12 meses. Ele ativa a chave nos meses passados. Não inventa etiqueta: o dia em que o recurso estava sem nome continua sem nome.

## Quais etiquetas

| Chave | Exemplo | Responde |
|---|---|---|
| `equipe` | `loja` | quem paga e quem resolve |
| `sistema` | `pedidos` | de que produto é |
| `ambiente` | `producao`, `teste` | pode desligar à noite? |
| `origem` | `terraform` | quem criou, e dá para recriar? |

Quatro obrigatórias. O resto é opcional. Uma tabela com vinte chaves obrigatórias é preenchida com "x".

Nunca ponha dado pessoal ou segredo em etiqueta. Ela aparece na fatura, nos registros e para quase todo mundo da conta.

## Colar sem depender de memória

No Terraform, um bloco no provedor vale para tudo:

```hcl main.tf
terraform {
  required_providers { aws = { source = "hashicorp/aws" } }
}
provider "aws" {
  default_tags {
    tags = {
      equipe   = "loja"
      sistema  = "pedidos"
      ambiente = "teste"
      origem   = "terraform"
    }
  }
}

resource "aws_sqs_queue" "pedidos" {
  name = "quitanda-pedidos"
}

resource "aws_ebs_volume" "relatorios" {
  availability_zone = "sa-east-1a"
  size              = 20
  type              = "gp3"
  tags              = { equipe = "relatorios" }
}
```

```text o que o plano vai colar em cada recurso
  # aws_ebs_volume.relatorios will be created
          + "equipe" = "relatorios"
      + tags_all          = {
          + "ambiente" = "teste"
          + "equipe"   = "relatorios"
          + "origem"   = "terraform"
          + "sistema"  = "pedidos"
  # aws_sqs_queue.pedidos will be created
      + tags_all                          = {
          + "ambiente" = "teste"
          + "equipe"   = "loja"
          + "origem"   = "terraform"
          + "sistema"  = "pedidos"
```

O disco trocou a equipe e **herdou** o resto. Em um Auto Scaling group, marque também `propagate_at_launch`, ou as máquinas nascem sem nome.

## Achar os sem nome

```bash sem-nome.sh
aws ec2 create-volume --availability-zone sa-east-1a --size 20 --volume-type gp3 \
  --tag-specifications 'ResourceType=volume,Tags=[{Key=equipe,Value=loja}]' >/dev/null
aws ec2 create-volume --availability-zone sa-east-1a --size 300 --volume-type gp3 >/dev/null
aws ec2 create-volume --availability-zone sa-east-1a --size 80 --volume-type gp3 \
  --tag-specifications 'ResourceType=volume,Tags=[{Key=Equipe,Value=Loja}]' >/dev/null

aws ec2 describe-volumes --output table \
  --query 'Volumes[?!not_null(Tags[?Key==`equipe`].Value | [0])].{tamanho_gb: Size, estado: State, tem: Tags[0].Key}'
```

```text saída
---------------------------------------
|           DescribeVolumes           |
+-----------+--------------+----------+
|  estado   | tamanho_gb   |   tem    |
+-----------+--------------+----------+
|  available|  300         |  None    |
|  available|  80          |  Equipe  |
+-----------+--------------+----------+
```

Apareceram **dois**. O de 300 GB não tem etiqueta nenhuma. O de 80 GB tem `Equipe`, com maiúscula, e para a AWS essa é outra chave. Na fatura, `equipe=loja` e `Equipe=Loja` viram duas colunas diferentes.

Para todos os serviços de uma vez, use o **Tag Editor**, no console, ou o [AWS Config](/conceitos/o-que-o-aws-config-registra) com a regra `required-tags`.

## Obrigar

| Ferramenta | Faz | Não faz |
|---|---|---|
| **Política de etiquetas** | define a grafia e os valores aceitos | por padrão, não obriga a ter |
| **[SCP](/conceitos/o-que-e-uma-scp)** | recusa criar sem a etiqueta | só nos serviços que aceitam a etiqueta na criação |
| **Verificação no Terraform** | barra antes de publicar | não vê o que foi feito à mão |
| **Relatório semanal** | mostra os sem dono, por conta | não corrige |

Comece pelo relatório. Depois a verificação. A recusa por último, ou você para o time inteiro em uma terça-feira.

## O que não aceita etiqueta

Parte da conta fica sem dono: tráfego entre zonas, suporte, impostos, e alguns tipos de chamada. Uma meta boa é **90% do dinheiro** com etiqueta, em vez de 90% dos recursos. O que sobra é dividido por uma [regra combinada](/conceitos/custo-por-time-e-por-cliente-na-aws).

Conta separada também é etiqueta, e das melhores: **ninguém esquece** de colocar. Se o time tem a sua própria conta, metade do problema acabou.

> [!atencao] A etiqueta que apaga a produção
>
> Alguém automatizou: "tudo com `ambiente=teste` morre à noite". Uma máquina de produção foi copiada de um modelo de teste e trouxe a etiqueta junto. Etiqueta usada para **apagar** exige duas confirmações, como a conta certa **e** a etiqueta. E quem pode mudar etiqueta passou a ter poder de desligar.
