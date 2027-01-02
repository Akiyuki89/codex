> [!definicao]
>
> O **CDK** é uma biblioteca para descrever a infraestrutura em uma linguagem comum: TypeScript, Python, Java, C# ou Go. Ao rodar, seu programa **gera** um arquivo do [CloudFormation](/conceitos/aws-cloudformation), e a AWS cria os recursos a partir dele.

> [!analogia] A arquiteta e a planta
>
> A Jandira diz: "quero uma cozinha com pia perto do fogão". A **arquiteta** desenha a planta, com cano, ralo e tomada na altura certa. O pedreiro só lê a planta. A Jandira não precisou saber a bitola do cano. Mas a planta existe, está na mesa, e dá para conferir antes de quebrar a parede.

```animacao
arquiteta-e-planta-aws
```

## O programa

Uma fila de recibos, uma função que a lê e uma tabela:

```ts app.ts
import { App, Stack, Duration, RemovalPolicy, CfnOutput } from "aws-cdk-lib";
import { TableV2, AttributeType } from "aws-cdk-lib/aws-dynamodb";
import { Queue } from "aws-cdk-lib/aws-sqs";
import { Function, Runtime, Code } from "aws-cdk-lib/aws-lambda";
import { SqsEventSource } from "aws-cdk-lib/aws-lambda-event-sources";

const app = new App();
const pilha = new Stack(app, "QuitandaRecibos", {
  env: { account: "123456789012", region: "sa-east-1" },
});

const pedidos = new TableV2(pilha, "Pedidos", {
  partitionKey: { name: "id", type: AttributeType.STRING },
  removalPolicy: RemovalPolicy.RETAIN,
});

const fila = new Queue(pilha, "Fila", {
  visibilityTimeout: Duration.seconds(60),
  deadLetterQueue: { queue: new Queue(pilha, "Mortas"), maxReceiveCount: 3 },
});

const recibo = new Function(pilha, "Recibo", {
  runtime: Runtime.PYTHON_3_13,
  handler: "app.handler",
  code: Code.fromAsset("recibo"),
  timeout: Duration.seconds(10),
  environment: { TABELA: pedidos.tableName },
});

recibo.addEventSource(new SqsEventSource(fila, { reportBatchItemFailures: true }));
pedidos.grantWriteData(recibo);
new CfnOutput(pilha, "EnderecoDaFila", { value: fila.queueUrl });
```

Duas linhas fazem o trabalho chato. `addEventSource` liga a fila à função **e** dá a permissão de ler. `grantWriteData` cria a política só para aquela tabela.

## Gerar a planta

```json cdk.json
{ "app": "node app.ts" }
```

```bash
npx cdk synth --quiet
```

```text o que há dentro de cdk.out
32 linhas de TypeScript viraram 250 linhas de CloudFormation
  AWS::DynamoDB::GlobalTable          Pedidos
  AWS::SQS::Queue                     Mortas
  AWS::SQS::Queue                     Fila
  AWS::IAM::Role                      ReciboServiceRole
  AWS::IAM::Policy                    ReciboServiceRoleDefaultPolicy
  AWS::Lambda::Function               Recibo
  AWS::Lambda::EventSourceMapping     ReciboSqsEventSourceQuitandaRecibosFila371FCFB1
```

Você não pediu papel nem política, e eles estão lá. Veja a permissão que o `grant` escreveu:

```text ações liberadas para a função
- sqs:ReceiveMessage, sqs:ChangeMessageVisibility, sqs:GetQueueUrl, sqs:DeleteMessage, sqs:GetQueueAttributes
- dynamodb:BatchWriteItem, dynamodb:PutItem, dynamodb:UpdateItem, dynamodb:DeleteItem, dynamodb:DescribeTable
```

Leia sempre o que foi gerado. Ali há ações que talvez você não use, e a responsabilidade continua sua.

## O ciclo de trabalho

**Da mudança ao ar**

```fluxo
cdk synth | gera o modelo, no seu computador
cdk diff | compara com o que está no ar
Revisar | atenção a permissão nova e a troca de recurso
cdk deploy | envia e acompanha
cdk destroy | apaga a pilha
```

O `diff` é o passo que salva. Mudando o tempo da fila para 90 segundos e o nome da chave da tabela:

```bash
npx cdk diff --template antes.json
```

```text saída
Stack QuitandaRecibos
Resources
[~] AWS::DynamoDB::GlobalTable QuitandaRecibos/Pedidos Pedidos75CD35AA replace
 ├─ [~] AttributeDefinitions
 │   └─ @@ -1,6 +1,6 @@
 │      [ ] [
 │      [ ]   {
 │      [-]     "AttributeName": "id",
 │      [+]     "AttributeName": "numero",
 │      [ ]     "AttributeType": "S"
 │      [ ]   }
 │      [ ] ]
 └─ [~] KeySchema (requires replacement)
     └─ @@ -1,6 +1,6 @@
        [ ] [
        [ ]   {
        [-]     "AttributeName": "id",
        [+]     "AttributeName": "numero",
        [ ]     "KeyType": "HASH"
        [ ]   }
        [ ] ]
[~] AWS::SQS::Queue QuitandaRecibos/Fila Fila686068E9
 └─ [~] VisibilityTimeout
     ├─ [-] 60
     └─ [+] 90
✨  Number of stacks with differences: 1
```

A palavra a procurar é **replace**. Trocar a chave cria **outra tabela**, vazia. O tempo da fila muda no lugar, sem susto.

## Antes do primeiro deploy

Cada conta e região passa por `cdk bootstrap` uma vez. Está em [preparação do ambiente](/conceitos/preparacao-do-ambiente-na-aws). É preciso ter Node.js 22 ou mais novo, mesmo para quem programa em Python ou Java.

| Comando útil | Faz |
|---|---|
| `cdk watch` | publica a cada vez que você salva. Só em desenvolvimento |
| `cdk drift` | mostra o que alguém mudou por fora |
| `cdk import` | adota um recurso que já existe |
| `cdk refactor` | muda nomes no código sem recriar. Está em prévia |

## O nome que não pode mudar

O segundo parâmetro (`"Pedidos"`) vira o **nome interno** do recurso no CloudFormation. Trocar `"Pedidos"` por `"Encomendas"` parece limpeza de código. Para o CloudFormation, é apagar uma tabela e criar outra. O mesmo acontece ao mover a tabela para dentro de outra classe.

## Custo e quando não usar

O CDK é gratuito e de código aberto. Você paga os recursos e alguns centavos do balde de pacotes.

- Pouca coisa e equipe que não programa: YAML do CloudFormation.
- Só funções, com teste local: [SAM](/conceitos/aws-sam).
- Mais de uma nuvem: Terraform. A versão do CDK para Terraform foi encerrada pela HashiCorp.

> [!atencao] Código esperto demais
>
> Como é programação de verdade, dá vontade de fazer laços, heranças e leituras de banco no meio. O resultado muda conforme o dia, e ninguém sabe o que será criado. Regra da casa: o mesmo código gera **sempre** o mesmo modelo. Valor que muda entra por configuração, à vista de todos.
