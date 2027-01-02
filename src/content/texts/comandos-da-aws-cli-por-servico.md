> [!definicao]
>
> Uma folha para copiar e adaptar. O formato é sempre o mesmo: `aws`, o **serviço**, a **ação** e as opções. Para aprender do começo, veja [instalar e entrar](/conceitos/instalar-e-entrar-com-sso-na-aws-cli).

> [!analogia] O chaveiro etiquetado
>
> O zelador não decora qual chave abre o quê. Ele tem um chaveiro com etiquetas: "bomba", "telhado", "portão". Quando a bomba para às três da manhã, ele lê a etiqueta e vai. Esta página é o chaveiro.

## Antes de tudo

```bash
aws sts get-caller-identity
aws configure list-profiles
aws login
aws sso login --profile trabalho
```

O primeiro diz **em qual conta** você está. Rode-o antes de qualquer comando que apague. Os dois últimos abrem o navegador para entrar; veja [instalar e entrar com SSO](/conceitos/instalar-e-entrar-com-sso-na-aws-cli).

## Opções que servem para todos

| Opção | O que faz |
|---|---|
| `--profile trabalho` | usa outra identidade |
| `--region us-east-1` | fala com outra região |
| `--output table` | tabela; também `json`, `text` e `yaml` |
| `--query 'Campo[].Sub'` | mostra só um pedaço |
| `--no-cli-pager` | não abre a tela de rolagem |
| `--dry-run` | no EC2: confere a permissão, sem fazer |
| `--generate-cli-skeleton` | imprime o modelo do pedido |
| `--debug` | mostra a conversa inteira; **cuidado**: pode expor dados |

Cada comando tem ajuda própria: `aws ec2 run-instances help`.

## S3

```bash
aws s3 ls
aws s3 ls s3://quitanda-fotos/2027/ --human-readable --summarize
aws s3 cp nota.pdf s3://quitanda-notas/2027/
aws s3 sync ./dist s3://quitanda-site --delete
aws s3 presign s3://quitanda-notas/2027/nota.pdf --expires-in 600
aws s3 rm s3://quitanda-fotos/rascunho/ --recursive
```

O `sync --delete` e o `rm --recursive` **apagam**. Rode antes com `--dryrun` (no S3, é tudo junto).

```text o ensaio de um envio
(dryrun) delete: s3://quitanda-site/antigo.js
(dryrun) upload: dist/app.js to s3://quitanda-site/app.js
(dryrun) upload: dist/index.html to s3://quitanda-site/index.html
```

## EC2

```bash
aws ec2 describe-instances --filters Name=instance-state-name,Values=running \
  --query 'Reservations[].Instances[].[InstanceId,InstanceType,PrivateIpAddress]' --output table
aws ec2 start-instances --instance-ids i-0abc123def4567890
aws ec2 stop-instances --instance-ids i-0abc123def4567890
aws ec2 describe-instance-status --instance-ids i-0abc123def4567890
aws ec2 get-console-output --instance-id i-0abc123def4567890 --latest
aws ssm start-session --target i-0abc123def4567890
```

O `get-console-output` é o que salva quando a máquina não liga. O último entra nela **sem SSH** ([Session Manager](/conceitos/session-manager-no-systems-manager)).

## Rede

```bash
aws ec2 describe-vpcs --query 'Vpcs[].[VpcId,CidrBlock]' --output table
aws ec2 describe-subnets --filters Name=vpc-id,Values=vpc-0abc123def4567890
aws ec2 describe-security-groups --group-ids sg-0abc123def4567890
aws ec2 describe-route-tables --filters Name=vpc-id,Values=vpc-0abc123def4567890
aws ec2 describe-addresses --query 'Addresses[?AssociationId==null].PublicIp'
```

O último lista endereços públicos **sem uso**, que também são cobrados.

## IAM

```bash
aws iam list-users --query 'Users[].[UserName,PasswordLastUsed]' --output table
aws iam list-attached-role-policies --role-name quitanda-api
aws iam simulate-principal-policy --policy-source-arn arn:aws:iam::123456789012:role/quitanda-api \
  --action-names s3:GetObject --resource-arns 'arn:aws:s3:::quitanda-notas/*'
aws iam list-access-keys --user-name bia
aws iam update-access-key --user-name bia --access-key-id CHAVE_ANTIGA --status Inactive
```

Vazou uma chave? O último **desliga** sem apagar. É o primeiro passo.

## Lambda

```bash
aws lambda list-functions --query 'Functions[].[FunctionName,Runtime,MemorySize]' --output table
aws lambda invoke --function-name quitanda-pedidos --cli-binary-format raw-in-base64-out \
  --payload '{"id": 814}' resposta.json
aws lambda update-function-code --function-name quitanda-pedidos --zip-file fileb://pacote.zip
aws lambda update-function-configuration --function-name quitanda-pedidos --memory-size 512
```

O `fileb://`, com **b**, é para arquivo binário. Esquecer a letra é o erro mais comum.

## Registros e métricas

```bash
aws logs tail /aws/lambda/quitanda-pedidos --follow --since 10m
aws logs tail /aws/lambda/quitanda-pedidos --since 1h --filter-pattern ERROR
aws logs put-retention-policy --log-group-name /aws/lambda/quitanda-pedidos --retention-in-days 30
aws cloudwatch describe-alarms --state-value ALARM --query 'MetricAlarms[].AlarmName'
aws cloudtrail lookup-events --lookup-attributes AttributeKey=EventName,AttributeValue=DeleteBucket
```

## Contêineres

```bash
aws ecr get-login-password | docker login --username AWS --password-stdin 123456789012.dkr.ecr.sa-east-1.amazonaws.com
aws ecs describe-services --cluster quitanda --services api \
  --query 'services[0].[runningCount,desiredCount,events[0].message]'
aws ecs update-service --cluster quitanda --service api --force-new-deployment
aws ecs update-service --cluster quitanda --service api --desired-count 4
aws ecs execute-command --cluster quitanda --task ID_DA_TAREFA --container api --interactive --command sh
aws eks update-kubeconfig --name quitanda
```

O serviço não estabiliza? O `events[0].message` costuma dizer por quê.

## Bancos e filas

```bash
aws rds describe-db-instances --query 'DBInstances[].[DBInstanceIdentifier,DBInstanceStatus,MultiAZ]' --output table
aws rds create-db-snapshot --db-instance-identifier quitanda --db-snapshot-identifier antes-da-mudanca
aws dynamodb get-item --table-name pedidos --key '{"id": {"S": "814"}}'
aws dynamodb query --table-name pedidos --key-condition-expression 'cliente = :c' \
  --expression-attribute-values '{":c": {"S": "duda"}}'
aws sqs get-queue-attributes --queue-url URL_DA_FILA --attribute-names ApproximateNumberOfMessages
aws sqs start-message-move-task --source-arn arn:aws:sqs:sa-east-1:123456789012:pedidos-mortos
```

O último devolve à fila principal o que foi para a [fila de mortos](/conceitos/dead-letter-queue-no-sqs).

## Segredos, distribuição e infraestrutura

```bash
aws secretsmanager get-secret-value --secret-id quitanda/banco --query SecretString --output text
aws ssm get-parameters-by-path --path /quitanda/api --recursive --with-decryption
aws cloudfront create-invalidation --distribution-id E1ABCDEF --paths '/index.html'
aws cloudformation deploy --stack-name quitanda --template-file modelo.yaml --capabilities CAPABILITY_IAM
aws cloudformation describe-stack-events --stack-name quitanda --max-items 10
```

Os dois primeiros imprimem **segredos** na tela. Não os rode em uma tela compartilhada.

## Quanto gastei?

```bash
aws ce get-cost-and-usage --time-period Start=2027-01-01,End=2027-02-01 --granularity MONTHLY \
  --metrics UnblendedCost --group-by Type=DIMENSION,Key=SERVICE
```

Cada consulta dessas é cobrada: um centavo de dólar.

## Três formas de cortar a resposta

```bash corta.sh
aws ec2 describe-availability-zones --query 'AvailabilityZones[].ZoneName' --output text
aws ec2 describe-availability-zones --query 'AvailabilityZones[0].[ZoneName,State]' --output text
aws ec2 describe-availability-zones --query "AvailabilityZones[?ends_with(ZoneName, 'c')].ZoneId" --output text
```

```text uma lista, o primeiro e um filtro
sa-east-1a	sa-east-1b	sa-east-1c
sa-east-1a	available
sae1-az3
```

> [!atencao] O comando certo na conta errada
>
> Quase todo desastre com a CLI é isto: a pessoa achava que estava em testes. Ponha o nome do perfil no seu terminal, e dê ao perfil de produção só **leitura**. Para mudar produção, o caminho é a esteira.
