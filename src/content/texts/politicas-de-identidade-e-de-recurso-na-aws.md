> [!definicao]
>
> **Política de identidade** é grudada em **quem pede**: usuário, grupo ou papel. **Política de recurso** é grudada no **que é pedido**: um bucket, uma fila, uma chave. A segunda tem um campo a mais, o `Principal`, que diz **quem** ela está recebendo.

> [!analogia] O crachá e a lista do porteiro
>
> Para entrar no galpão, vale o **crachá** que diz "acesso ao galpão", ou estar na **lista do porteiro**. Para gente da casa, qualquer um dos dois serve. Para o motorista de **outra empresa**, não: a empresa dele precisa mandá-lo, e o nome tem de estar na lista.

```animacao
cracha-ou-lista-aws
```

## Lado a lado

| | De identidade | De recurso |
| --- | --- | --- |
| Mora em | Usuário, grupo, papel | Bucket, fila, tópico, chave, segredo, função |
| Responde | "O que **ele** pode?" | "**Quem** pode **aqui**?" |
| Tem `Principal`? | Não, é o dono dela | Sim, obrigatório |
| Tem `Resource`? | Sim | Sim, o próprio recurso |

Nem todo serviço aceita a segunda. S3, SQS, SNS, KMS, Lambda, Secrets Manager, ECR, DynamoDB e EventBridge aceitam. EC2 e RDS, não.

## Uma política de recurso

Esta vai grudada na fila `quitanda-pedidos`, e deixa um tópico do SNS colocar mensagens nela:

```json fila.json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "OTopicoEntrega",
      "Effect": "Allow",
      "Principal": { "Service": "sns.amazonaws.com" },
      "Action": "sqs:SendMessage",
      "Resource": "arn:aws:sqs:sa-east-1:123456789012:quitanda-pedidos",
      "Condition": {
        "ArnEquals": { "aws:SourceArn": "arn:aws:sns:sa-east-1:123456789012:quitanda-vendas" }
      }
    }
  ]
}
```

Os tipos de `Principal`:

| Escrita | Quem é |
| --- | --- |
| `{"AWS": "arn:aws:iam::123456789012:role/quitanda-api"}` | Um papel exato |
| `{"AWS": "arn:aws:iam::210987654321:root"}` | A **conta** inteira, e ela decide quem lá dentro. Não é só o usuário root |
| `{"Service": "sns.amazonaws.com"}` | Um serviço da AWS |
| `{"Federated": "…"}` | Um login de fora, por OIDC ou SAML |
| `"*"` | **Qualquer pessoa do mundo** |

Com serviço no `Principal`, ponha sempre `aws:SourceArn` ou `aws:SourceAccount`. O motivo está em [representante confuso](/conceitos/o-problema-do-representante-confuso-e-o-external-id-na-aws).

## As duas juntas

Este é o resumo que mais evita noite em claro:

```ramos
Quem pede e o recurso são da mesma conta?
Sim, mesma conta -> Uma das duas permitindo já vale
Não, contas diferentes -> As DUAS precisam permitir
Uma delas tem Deny -> Negado, em qualquer caso
```

Há duas exceções famosas: a **chave do KMS** e a **política de confiança de um papel**. Nelas, a política do recurso precisa participar mesmo dentro da mesma conta. Uma chave cuja política não cita ninguém fica [inalcançável até para o administrador](/conceitos/politicas-e-rotacao-de-chaves-no-kms).

## Gerenciada ou embutida

Nas políticas de identidade, há ainda a escolha de **onde guardar o texto**:

```bash
aws iam create-role --role-name quitanda-api --query Role.Arn --output text \
  --assume-role-policy-document file://confianca.json
aws iam put-role-policy --role-name quitanda-api --policy-name ler-pedidos --policy-document file://ler.json
aws iam attach-role-policy --role-name quitanda-api \
  --policy-arn arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole
aws iam list-role-policies --role-name quitanda-api --output text
aws iam list-attached-role-policies --role-name quitanda-api --query 'AttachedPolicies[].PolicyName' --output text
```

```text saída
arn:aws:iam::123456789012:role/quitanda-api
POLICYNAMES	ler-pedidos
AWSLambdaBasicExecutionRole
```

| Tipo | Quando usar |
| --- | --- |
| **Embutida** (*inline*, `put-role-policy`) | Permissão exata de **um** papel. Morre junto com ele |
| **Gerenciada por você** | A mesma lista para vários papéis, com até 5 versões guardadas |
| **Gerenciada pela AWS** | Para começar. Ela cresce sozinha quando a AWS muda o serviço, e costuma ser larga |

## O erro comum

Uma equipe de outra conta pede acesso ao bucket. Você acrescenta a conta dela na política do bucket, testa, e continua `Access Denied`. Falta o outro lado: o papel **dela** também precisa de uma política de identidade com `s3:GetObject` nesse bucket.

Se os arquivos forem criptografados com chave própria do KMS, há uma **terceira** porta: a política da chave.

> [!nao] Limite do bucket
>
> A política de um bucket tem no máximo 20 KB. Se você está escrevendo cem papéis nela, o caminho é usar uma condição, como `aws:PrincipalOrgID`, no lugar da lista.

> [!atencao] Principal com asterisco
>
> `"Principal": "*"` sem condição deixa a porta aberta para a internet. No S3, o [bloqueio de acesso público](/conceitos/politicas-de-bucket-e-bloqueio-de-acesso-publico-no-s3) segura esse erro. Fila, tópico e função não têm a mesma rede.
