> [!definicao]
>
> Uma **RCP** (*Resource Control Policy*) diz o **máximo** de acesso que os **recursos** das suas contas podem conceder. Mesmo que alguém escreva uma política de bucket abrindo para o mundo, a RCP corta. Ela é a irmã da [SCP](/conceitos/o-que-e-uma-scp), olhando a porta pelo outro lado.

> [!analogia] A regra das portas da galeria
>
> O condomínio já proibiu os **funcionários** das lojas de certas coisas. Faltava a outra metade: um lojista distraído que deixa a porta dos fundos aberta para **qualquer um da rua**. A nova regra é da porta: "porta dos fundos só abre para quem tem crachá da galeria", não importa o que o lojista escreveu no cartaz.

```animacao
porta-dos-fundos-aws
```

## Qual das duas

| | SCP | RCP |
| --- | --- | --- |
| Olha para | **Quem** pede, se for da sua organização | **O que** é pedido, se for seu |
| Barra gente de fora lendo o seu bucket | Não | **Sim** |
| Barra a sua gente lendo bucket alheio | **Sim** | Não |
| Serviços cobertos | Todos | Uma lista |
| Política inicial | `FullAWSAccess`, editável | `RCPFullAWSAccess`, que não sai |
| O que você escreve | Negação ou permissão | Só **negação** |
| Vale na conta de gestão | Não | Não |

A lista de serviços começou com S3, STS, KMS, SQS e Secrets Manager, em 2024. Hoje inclui também ECR, DynamoDB, Cognito, CloudWatch Logs, SNS e EventBridge, entre outros. Confira a página de RCPs antes de contar com um.

## A regra que vale o artigo

"Os dados da quitanda só saem para identidades da quitanda."

```json so-da-casa.json
{
  "Version": "2012-10-17",
  "Statement": [{
    "Sid": "SoIdentidadesDaOrganizacao",
    "Effect": "Deny",
    "Principal": "*",
    "Action": ["s3:*", "sqs:*", "secretsmanager:*"],
    "Resource": "*",
    "Condition": {
      "StringNotEqualsIfExists": { "aws:PrincipalOrgID": "o-quitanda123" },
      "BoolIfExists": { "aws:PrincipalIsAWSService": "false" }
    }
  }]
}
```

As duas condições fazem trabalhos diferentes. A primeira barra quem **não é** da organização. A segunda abre exceção para **serviços da AWS**: o CloudTrail gravando no seu bucket não pertence a organização nenhuma.

Os `IfExists` cobrem o visitante **anônimo**, que não traz a informação. Sem eles, justamente o anônimo escaparia.

Quatro pedidos ao mesmo bucket, cuja política foi escrita errada e diz `"Principal": "*"`:

```text quem consegue ler o bucket
de fora, sem a RCP           PERMITIDO
de fora, com a RCP           NEGADO
anônimo, com a RCP           NEGADO
da casa, com a RCP           PERMITIDO
serviço da AWS, com a RCP    PERMITIDO
```

O resultado vem da [calculadora de decisões](/conceitos/como-a-aws-decide-permitir-ou-negar). O erro na política do bucket **continua lá**, e deixou de ser um vazamento.

## Pendurar

```bash
RAIZ=$(aws organizations list-roots --query 'Roots[0].Id' --output text)
aws organizations enable-policy-type --root-id $RAIZ --policy-type RESOURCE_CONTROL_POLICY >/dev/null
aws organizations create-policy --type RESOURCE_CONTROL_POLICY --name so-da-casa \
  --description "Recursos so para a organizacao" --content file://so-da-casa.json \
  --query 'Policy.PolicySummary.[Name,Type]' --output text
```

```text saída
so-da-casa	RESOURCE_CONTROL_POLICY
```

## Outras boas RCPs

- Recusar conexão sem HTTPS, com `aws:SecureTransport`.
- Exigir versão mínima do TLS no S3, com `s3:TlsVersion`.
- Em `sts:AssumeRoleWithWebIdentity`, aceitar só os tokens do GitHub da **sua** organização. Protege contra um papel com [condição larga demais](/conceitos/oidc-acesso-sem-chave-para-o-github-actions-na-aws).

Antes, cada bucket repetia essas frases na própria política, e sempre havia um esquecido.

## Antes de ligar

O perigo é o **parceiro legítimo**. Um fornecedor que lê o seu bucket toda noite vai parar.

1. Liste os acessos externos com o [Access Analyzer](/conceitos/iam-access-analyzer). É gratuito e faz exatamente isso.
2. Ponha uma exceção para as contas dos parceiros, com `aws:PrincipalAccount`.
3. Pendure em uma OU pequena. Espere um ciclo completo: dia, semana e **fechamento do mês**.

> [!nao] O que escapa
>
> RCPs não limitam [service-linked roles](/conceitos/service-linked-roles-e-papeis-de-servico-na-aws) nem as chaves do KMS que a própria AWS gerencia. E não valem para recursos da conta de gestão. Mais um motivo para não guardar dados nela.

> [!atencao] As duas juntas
>
> SCP sozinha deixa a porta aberta para os de fora. RCP sozinha deixa a sua gente levar dados para outra conta. O par, com a rede, forma o [perímetro de dados](/conceitos/perimetro-de-dados-identidade-recurso-e-rede-na-aws).
