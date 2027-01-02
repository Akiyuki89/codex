> [!definicao]
>
> A forma mais segura de escrever SCPs é a **lista de proibições**: deixa-se a `FullAWSAccess` no lugar e pendura-se, ao lado, uma política que só **nega**. O contrário, listar o que é permitido, também existe, e costuma quebrar algo toda semana.

> [!analogia] O portão antes da festa
>
> Você não entrega a cada convidado a lista do que ele **pode** fazer na festa. Cola três avisos: não mexer no quadro de luz, não sair pelos fundos, não soltar rojão. Antes da festa, chama dois amigos e pede que **tentem** tudo. Descobrir que o banheiro ficava atrás da porta proibida é melhor com dois do que com cem.

```animacao
avisos-da-festa-aws
```

## As três primeiras

```json primeira-scp.json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "SoEstasRegioes",
      "Effect": "Deny",
      "NotAction": [
        "iam:*", "sts:*", "organizations:*", "account:*", "support:*",
        "cloudfront:*", "route53:*", "route53domains:*", "wafv2:*", "shield:*",
        "acm:*", "kms:*", "budgets:*", "ce:*", "billing:*", "health:*", "s3:ListAllMyBuckets"
      ],
      "Resource": "*",
      "Condition": {
        "StringNotEquals": { "aws:RequestedRegion": ["sa-east-1", "us-east-1"] },
        "ArnNotLike": { "aws:PrincipalArn": "arn:aws:iam::*:role/quitanda-emergencia" }
      }
    },
    {
      "Sid": "ORegistroFica",
      "Effect": "Deny",
      "Action": ["cloudtrail:StopLogging", "cloudtrail:DeleteTrail", "config:StopConfigurationRecorder",
                 "config:DeleteConfigurationRecorder", "guardduty:DeleteDetector"],
      "Resource": "*"
    },
    {
      "Sid": "NinguemSaiDaOrganizacao",
      "Effect": "Deny",
      "Action": "organizations:LeaveOrganization",
      "Resource": "*"
    }
  ]
}
```

## A primeira frase, devagar

Ela tem três negativas, e merece ser lida em voz alta: "**negue** tudo que **não** seja estes serviços, quando a região **não** for São Paulo nem Virgínia".

| Pedaço | Por que está ali |
| --- | --- |
| `NotAction` | Serviços **globais**. O IAM e o CloudFront respondem em `us-east-1` e não têm região própria |
| `us-east-1` na lista | O certificado do CloudFront e várias métricas vivem lá |
| `ArnNotLike` | O papel de [emergência](/conceitos/conta-de-emergencia-break-glass-na-aws) continua funcionando |

`NotAction` com `Deny` é o uso correto dele. Com `Allow` seria um [furo](/conceitos/anatomia-de-uma-politica-em-json-na-aws).

## Testar antes de pendurar

```bash testes.sh
testa() { python3 decide.py $1 "*" --scp scp.json --identidade admin.json \
  --contexto aws:RequestedRegion=$2 --contexto aws:PrincipalArn=arn:aws:iam::210987654321:role/$3; }
testa ec2:RunInstances          sa-east-1 pipeline
testa ec2:RunInstances          eu-west-1 pipeline
testa ec2:RunInstances          eu-west-1 quitanda-emergencia
testa iam:CreateRole            eu-west-1 pipeline
testa cloudtrail:StopLogging    sa-east-1 quitanda-emergencia
```

```text saída
PERMITIDO  ec2:RunInstances em *
NEGADO     ec2:RunInstances em *
           Deny explícito em scp.json (scp)
PERMITIDO  ec2:RunInstances em *
PERMITIDO  iam:CreateRole em *
NEGADO     cloudtrail:StopLogging em *
           Deny explícito em scp.json (scp)
```

O `scp.json` do teste é a política de cima somada à `FullAWSAccess`, como ficaria na OU. A última linha mostra uma decisão de projeto: nem a emergência desliga o registro.

Guarde esse arquivo de testes ao lado da política. Quem for mexer daqui a um ano saberá o que não pode quebrar.

## Pendurar

```hcl scp.tf
resource "aws_organizations_policy" "base" {
  name    = "base-das-contas"
  type    = "SERVICE_CONTROL_POLICY"
  content = jsonencode(jsondecode(file("${path.module}/primeira-scp.json")))
}

resource "aws_organizations_policy_attachment" "ensaio" {
  policy_id = aws_organizations_policy.base.id
  target_id = var.ou_ensaio
}

variable "ou_ensaio" { type = string }
```

```text terraform validate
Success! The configuration is valid.
```

O truque do `jsonencode(jsondecode(…))` tira os espaços. O limite é de 10.240 caracteres, e a API **conta** os espaços.

## A ordem de subida

**Do menor estrago para o maior**

```fluxo
Calculadora | Os casos que você previu
Conta de ensaio | Um dia com o sistema rodando lá
OU de testes | Uma semana, com os times avisados
Produção | Em horário comercial, com a volta pronta
```

Antes da produção, procure no [CloudTrail](/conceitos/investigar-uma-mudanca-no-cloudtrail) o que já acontece fora das regiões permitidas. Sempre há um relatório esquecido em Oregon.

## Depois das três

Boas candidatas para a segunda leva:

- Negar instâncias grandes em testes, com `ec2:InstanceType`.
- Negar criação de usuário do IAM e chave fixa, onde já há Identity Center.
- Negar ao **root** das contas qualquer ação, com `aws:PrincipalArn` igual a `arn:aws:iam::*:root`.

Bloquear bucket público e exigir IMDSv2 ficam melhores como [política declarativa](/conceitos/politicas-declarativas-na-aws): menos texto, e cobre o que a AWS inventar depois.

> [!nao] E se eu me trancar?
>
> A conta de gestão não obedece a SCPs. Entre nela e tire a política. É a rede de segurança, e mais um motivo para quase ninguém ter acesso a ela.

> [!atencao] Cuidado com o Deny sem Resource
>
> Desde setembro de 2025, SCPs aceitam a linguagem completa do IAM, com condições em `Allow` e ARNs específicos. Mas **todo** statement precisa de `Resource` ou `NotResource`, e a mensagem de erro não diz qual faltou.
