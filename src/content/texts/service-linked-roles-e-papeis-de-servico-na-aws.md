> [!definicao]
>
> Muitos serviços precisam mexer na sua conta para trabalhar: o Auto Scaling **liga instâncias**, o balanceador **cria interfaces de rede**. Há dois jeitos de autorizar. No **papel de serviço**, você escreve as permissões. No **service-linked role**, a própria AWS cria o papel, escreve as permissões e é a única que pode usá-lo.

> [!analogia] O técnico da companhia de água
>
> Um pedreiro que você chama recebe de você a chave do portão, e você decide onde ele entra. O técnico da companhia de água tem um acesso previsto no **contrato**: só ao hidrômetro, com a chave padrão da companhia. Você pode rescindir o contrato, mas não redesenhar a chave.

```animacao
tecnico-do-hidrometro-aws
```

## Lado a lado

| | Papel de serviço | Service-linked role |
| --- | --- | --- |
| Quem cria | Você | O serviço, no primeiro uso |
| Quem escreve as permissões | Você | A AWS, e pode mudar com o tempo |
| Dá para editar? | Sim | Só a descrição |
| Nome | O que você quiser | `AWSServiceRoleFor…` |
| Caminho | Qualquer um | `/aws-service-role/…` |
| Precisa de `iam:PassRole`? | Sim | Não |
| SCP limita? | Sim | **Não** |

O papel de execução da [Lambda](/conceitos/papeis-para-ec2-ecs-e-lambda) é um papel de serviço. O `AWSServiceRoleForAutoScaling` é do segundo tipo.

## Encontrar os que já existem

```bash
aws iam create-role --role-name quitanda-recibos --assume-role-policy-document file://confianca.json >/dev/null
aws iam list-roles --query 'Roles[].Path' --output table
```

```text saída
--------------------------------------------------
|                    ListRoles                   |
+------------------------------------------------+
|  /aws-service-role/autoscaling.amazonaws.com/  |
|  /                                             |
+------------------------------------------------+
```

O caminho separa os seus dos da AWS. Para uma auditoria, liste só os seus excluindo `/aws-service-role/`.

A política de confiança mostra por que não há perigo em um papel que ninguém criou:

```bash
aws iam list-roles --path-prefix /aws-service-role/ \
  --query 'Roles[0].AssumeRolePolicyDocument.Statement[0].Principal' --output text
```

```text saída
SERVICE	autoscaling.amazonaws.com
```

Só o próprio serviço consegue vesti-lo. Nem o administrador da conta assume esse papel.

## O erro na primeira vez

Uma pessoa com permissões apertadas cria o primeiro balanceador da conta e recebe:

```text formato da mensagem na AWS
User: arn:aws:sts::123456789012:assumed-role/equipe-entregas/ana is not authorized
to perform: iam:CreateServiceLinkedRole on resource: …/AWSServiceRoleForElasticLoadBalancing
```

No segundo balanceador isso não aconteceria, porque o papel já existiria. A permissão certa é estreita:

```json pode-ligar-o-balanceador.json
{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Action": "iam:CreateServiceLinkedRole",
    "Resource": "arn:aws:iam::*:role/aws-service-role/elasticloadbalancing.amazonaws.com/*",
    "Condition": { "StringEquals": { "iam:AWSServiceName": "elasticloadbalancing.amazonaws.com" } }
  }]
}
```

Outra saída é criar o papel **antes**, no preparo da conta. No Terraform, `aws_iam_service_linked_role`. Se ele já existir, o `apply` falha com `has been taken in this account`, e aí se importa.

## Apagar

Só dá depois que o serviço **parou de usar**. Com um balanceador ligado, a AWS recusa. A remoção é um pedido que fica em andamento, e não uma ação imediata:

```bash
aws iam delete-service-linked-role --role-name AWSServiceRoleForAutoScaling
```

Apagar por engano não é tragédia. Ele renasce no próximo uso, ou com `create-service-linked-role`.

## O detalhe de governança

[SCPs](/conceitos/o-que-e-uma-scp) não valem para service-linked roles. Uma SCP que nega `ec2:RunInstances` impede pessoas e programas, e o Auto Scaling **continua** subindo máquinas, porque quem pede é o papel dele. Para impedir, negue a criação do grupo de Auto Scaling.

Isso explica também por que GuardDuty, Config e Backup seguem trabalhando em contas muito trancadas. É proposital.

> [!nao] No CloudTrail
>
> Ações desses papéis aparecem com `AWSServiceRoleFor…` na identidade, e às vezes com `invokedBy`. Não são invasão. Antes de abrir um incidente por "instância criada de madrugada", olhe quem assinou.

> [!atencao] Papel padrão que o console cria
>
> Papéis com nome parecido com `service-role/quitanda-role-x7k2p`, criados por um assistente do console, são **papéis de serviço comuns**. São seus. Ninguém vai apertar as permissões deles por você.
