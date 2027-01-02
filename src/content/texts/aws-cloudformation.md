> [!definicao]
>
> O **CloudFormation** lê um arquivo que descreve filas, tabelas e permissões, e cria tudo na sua conta. O conjunto criado se chama **pilha** (*stack*). Mudou o arquivo? Ele altera só a diferença. Apagou a pilha? Some tudo que ela criou.

> [!analogia] O montador de móveis
>
> A Jandira entrega ao montador a **folha do projeto**: seis prateleiras, duas portas, aqui a gaveta. Ele decide por onde começar, porque a lateral vem antes da prateleira. Se falta uma peça no meio, ele **desmonta o que fez** e leva tudo de volta. Não fica meio armário na sala.

```animacao
montador-de-moveis-aws
```

## O arquivo

```yaml loja.yaml
AWSTemplateFormatVersion: "2010-09-09"
Description: Fila de recibos e tabela de pedidos

Parameters:
  Ambiente:
    Type: String
    AllowedValues: [teste, producao]
    Default: teste

Conditions:
  EhProducao: !Equals [!Ref Ambiente, producao]

Resources:
  Pedidos:
    Type: AWS::DynamoDB::Table
    DeletionPolicy: Retain
    UpdateReplacePolicy: Retain
    Properties:
      BillingMode: PAY_PER_REQUEST
      AttributeDefinitions: [{ AttributeName: id, AttributeType: S }]
      KeySchema: [{ AttributeName: id, KeyType: HASH }]

  Fila:
    Type: AWS::SQS::Queue
    Properties:
      VisibilityTimeout: !If [EhProducao, 120, 30]

  FilaParada:
    Type: AWS::CloudWatch::Alarm
    Condition: EhProducao
    Properties:
      Namespace: AWS/SQS
      MetricName: ApproximateAgeOfOldestMessage
      Dimensions: [{ Name: QueueName, Value: !GetAtt Fila.QueueName }]
      Statistic: Maximum
      Period: 300
      EvaluationPeriods: 1
      Threshold: 600
      ComparisonOperator: GreaterThanThreshold

Outputs:
  EnderecoDaFila:
    Value: !Ref Fila
  TabelaDePedidos:
    Value: !Ref Pedidos
```

| Parte | Serve para |
|---|---|
| `Parameters` | o que muda de um ambiente para outro |
| `Conditions` | criar ou não, conforme o parâmetro |
| `Resources` | o que será criado. É a única parte obrigatória |
| `Outputs` | o que a pilha devolve: endereços e nomes |

| Função | Devolve |
|---|---|
| `!Ref Fila` | o identificador principal do recurso, ou o valor do parâmetro |
| `!GetAtt Fila.QueueName` | outro dado do recurso |
| `!Sub "recibos-${Ambiente}"` | um texto com os valores trocados |

O `!GetAtt Fila.QueueName` no alarme faz dois trabalhos: pega o nome e avisa que **a fila vem antes do alarme**. É assim que a ordem aparece, sem você escrevê-la.

Repare que a fila não tem nome. O CloudFormation inventa um, único. Nome fixo impede duas cópias na mesma conta e atrapalha trocas.

## Conferir antes de mandar

```bash
cfn-lint loja.yaml && echo "nenhum problema"
sed 's/VisibilityTimeout/VisibilityTimeOut/' loja.yaml > erro.yaml
cfn-lint erro.yaml | head -2
```

```text saída
nenhum problema
E3002 Additional properties are not allowed ('VisibilityTimeOut' was unexpected. Did you mean 'VisibilityTimeout'?)
erro.yaml:26:7
```

O `cfn-lint` achou uma letra maiúscula errada, no seu computador, em um segundo. A AWS também passou a validar antes de criar: nome de campo, nome repetido e limite da conta são conferidos no início.

## Criar

```bash trecho
aws cloudformation deploy \
  --stack-name quitanda-recibos-teste \
  --template-file loja.yaml \
  --parameter-overrides Ambiente=teste
```

O `deploy` cria se não existe e atualiza se existe. Se o modelo criar papéis do IAM, acrescente `--capabilities CAPABILITY_IAM`: é a sua assinatura de que sabe disso.

```bash
aws cloudformation describe-stack-resources --stack-name quitanda-recibos-teste \
  --query 'StackResources[].[LogicalResourceId, ResourceType, ResourceStatus]' --output text
```

```text saída
Fila	AWS::SQS::Queue	CREATE_COMPLETE
Pedidos	AWS::DynamoDB::Table	CREATE_COMPLETE
```

O alarme não apareceu, porque o ambiente é `teste`. (A pilha foi criada em um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack).)

## Quando falha

Este modelo cria um aviso e uma função cujo pacote não existe:

```yaml falha.yaml
Resources:
  Avisos:
    Type: AWS::SNS::Topic
  Funcao:
    Type: AWS::Lambda::Function
    DependsOn: Avisos
    Properties:
      Runtime: python3.13
      Handler: app.handler
      Role: arn:aws:iam::123456789012:role/recibo
      Code: { S3Bucket: quitanda-pacotes-antigos, S3Key: recibo.zip }
```

```text os eventos, do primeiro ao último
Avisos	CREATE_IN_PROGRESS
Avisos	CREATE_COMPLETE
Funcao	CREATE_IN_PROGRESS
Funcao	CREATE_FAILED	An error occurred (InvalidParameterValueException) when calling the CreateFunction operation: Error occurred while GetObject. S3 Error Code: NoSuchBucket. S3 Error Message: The specified bu
```

Procure sempre o **primeiro** `CREATE_FAILED`. Os seguintes são consequência. Na AWS, a pilha passa então por `ROLLBACK_IN_PROGRESS`, apaga o aviso que tinha criado e termina em `ROLLBACK_COMPLETE`.

| Estado | O que fazer |
|---|---|
| `CREATE_COMPLETE`, `UPDATE_COMPLETE` | pronto |
| `ROLLBACK_COMPLETE` | a criação falhou. Essa pilha só aceita ser **apagada** |
| `UPDATE_ROLLBACK_COMPLETE` | a mudança falhou e voltou. Conserte e tente de novo |
| `UPDATE_ROLLBACK_FAILED` | nem a volta deu certo. Resolva a causa e continue a volta |
| `DELETE_FAILED` | algo impede, como um balde com arquivos |

## Proteger o que tem dado

`DeletionPolicy: Retain` mantém a tabela quando a pilha é apagada. `UpdateReplacePolicy: Retain` mantém a antiga quando uma mudança obriga a criar outra. São **duas** proteções, para dois acidentes. Some `aws cloudformation update-termination-protection` na produção.

Algumas mudanças trocam o recurso. Mudar a chave de uma tabela cria outra, vazia. O [change set](/conceitos/change-sets-drift-e-volta-atras-no-cloudformation) avisa antes.

## Limites e custo

- Até **500** recursos por pilha, 200 parâmetros e 200 saídas.
- O arquivo enviado direto tem até 51.200 bytes. Pelo S3, até 1 MB.
- Não há cobrança pelos recursos `AWS::*`. Os de terceiros custam US$ 0,0009 por operação, depois das primeiras 1.000 do mês.
- O **modo expresso** (`--deployment-config '{"mode": "EXPRESS"}'`) termina sem esperar tudo estabilizar. É para o desenvolvimento.

## Quando não usar

Escrever YAML à mão cansa depois de uns cem recursos: o [CDK](/conceitos/aws-cdk) gera esse mesmo arquivo. Para mais de uma nuvem, Terraform. Já tem coisas criadas no console? O **gerador de IaC** lê a conta e escreve o modelo inicial.

> [!atencao] Mexer por fora
>
> Alguém aumenta o tempo da fila no console, de madrugada. O arquivo não sabe. Na próxima publicação, o valor antigo pode voltar, ou não, e ninguém entende. Mudou no susto? Leve a mudança para o arquivo no mesmo dia.
