> [!definicao]
>
> Uma **pilha** só, com tudo dentro, começa bem e vira um peso: demora, trava a equipe e põe o banco em risco por causa de uma função. A saída é **dividir**. Aí surge a segunda pergunta: como a pilha da loja descobre o nome da tabela que está na pilha dos dados?

> [!analogia] O registro de cada andar
>
> No prédio antigo, há **um** registro de água. Consertar a torneira do terceiro andar deixa todo mundo seco. No prédio novo, cada andar tem o seu. O encanador fecha só o que precisa. Mas o cano que sobe é comum, e ninguém tira o cano enquanto houver andar usando.

```animacao
registros-por-andar-aws
```

## Onde cortar

**Do que quase não muda ao que muda todo dia**

```fluxo
Rede | VPC e sub-redes: uma vez por ano
Dados | tabelas e baldes: de vez em quando, com medo
Plataforma | filas e barramento de eventos: todo mês
Aplicação | funções, API e alarmes: todo dia
```

```ramos
Estes dois recursos ficam na mesma pilha?
Mudam juntos e nascem juntos -> sim
Um guarda dado e o outro não -> não
Têm donos diferentes -> não
Um falhar não pode travar o outro -> não
```

O erro comum é cortar por **tipo**: a pilha das filas, a pilha das funções, a pilha dos papéis. Toda mudança passa a mexer em três. Corte por **assunto**: pedidos, entregas, pagamento.

Três a oito pilhas atendem a maioria dos sistemas. Cinquenta pilhas de dois recursos são outro problema.

## Jeito 1: exportar e importar

```yaml dados.yaml
Resources:
  Pedidos:
    Type: AWS::DynamoDB::Table
    DeletionPolicy: Retain
    UpdateReplacePolicy: Retain
    Properties:
      BillingMode: PAY_PER_REQUEST
      AttributeDefinitions: [{ AttributeName: id, AttributeType: S }]
      KeySchema: [{ AttributeName: id, KeyType: HASH }]
Outputs:
  Tabela:
    Value: !Ref Pedidos
    Export:
      Name: quitanda-tabela-pedidos
```

```yaml loja.yaml
Resources:
  Configuracao:
    Type: AWS::SSM::Parameter
    Properties:
      Name: /quitanda/loja/tabela
      Type: String
      Value: !ImportValue quitanda-tabela-pedidos
```

```bash
aws cloudformation list-exports --query 'Exports[].[Name, Value]' --output text
aws ssm get-parameter --name /quitanda/loja/tabela --query Parameter.Value --output text
```

```text saída
quitanda-tabela-pedidos	quitanda-dados-Pedidos-ca7d5fb7
quitanda-dados-Pedidos-ca7d5fb7
```

A pilha da loja recebeu o nome que a outra inventou. (Pilhas de um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack).)

Essa referência é **forte**: enquanto alguém importa, a AWS recusa apagar ou mudar o valor exportado. Vale dentro de uma conta e de uma região.

## Jeito 2: ler a saída de outra pilha

`Fn::GetStackOutput` lê a saída direto, sem `Export`, e alcança **outra conta e outra região**:

```yaml trecho
      Value:
        Fn::GetStackOutput:
          StackName: quitanda-dados
          OutputName: Tabela
          Region: sa-east-1
```

É uma referência **fraca**. O valor é lido na hora da publicação. Se a tabela mudar depois, ninguém avisa a loja.

## Jeito 3: Parameter Store

A pilha dos dados grava o nome em um [parâmetro](/conceitos/parameter-store-na-aws), e qualquer um lê: outra pilha, o Terraform, um roteiro ou o próprio programa ao iniciar. É o melhor caminho entre **ferramentas** diferentes. Também é fraca.

## Jeito 4: pilhas aninhadas

Uma pilha principal contém as outras e passa valores por parâmetro. Publica-se tudo junto, com uma volta atrás só. Ajuda a furar o teto de 500 recursos, mas não dá independência.

| | Exportar | GetStackOutput | Parameter Store | Aninhada |
|---|---|---|---|---|
| Protege contra apagar | sim | não | não | sim |
| Outra conta ou região | não | sim | com trabalho | não |
| Fora do CloudFormation | não | não | sim | não |
| Publicar em separado | sim | sim | sim | não |

## No CDK

Uma classe recebe o objeto da outra, e o CDK escreve a referência. Hoje dá para escolher a força:

```ts app.ts
import { App, Stack } from "aws-cdk-lib";
import { TableV2, AttributeType } from "aws-cdk-lib/aws-dynamodb";
import { Function, Runtime, Code } from "aws-cdk-lib/aws-lambda";

const app = new App();
const env = { account: "123456789012", region: "sa-east-1" };

const dados = new Stack(app, "QuitandaDados", { env });
const pedidos = new TableV2(dados, "Pedidos", {
  partitionKey: { name: "id", type: AttributeType.STRING },
});

const loja = new Stack(app, "QuitandaLoja", { env });
new Function(loja, "Recibo", {
  runtime: Runtime.PYTHON_3_13,
  handler: "index.handler",
  code: Code.fromInline("def handler(e, c): pass"),
  environment: { TABELA: pedidos.tableName },      // atravessa de uma pilha para a outra
});
```

```text a mesma aplicação, com as duas opções
strong  exporta? True   a loja usa Fn::ImportValue
weak    exporta? False  a loja usa Fn::GetStackOutput
```

A opção fica em `cdk.json`, na chave `@aws-cdk/core:defaultCrossStackReferences`. O valor `both` serve para passar de uma para a outra sem queda.

## O nó que trava a equipe

A função deixou de usar a tabela. Você publica tudo, e a pilha dos dados falha: `Export … cannot be deleted as it is in use by QuitandaLoja`. A ordem está trocada. Os dados tentam tirar a exportação **antes** de a loja parar de importar.

**Desatar em duas publicações**

```fluxo
Primeira | a loja para de usar; os dados mantêm a exportação
Segunda | os dados tiram a exportação
```

## Mudar um recurso de pilha

Recortar e colar entre arquivos **apaga e cria**. Para mover sem recriar, o CloudFormation tem a **refatoração de pilhas**: você manda os arquivos novos, ele mostra a lista de movimentos e troca só o dono. Pela linha de comando, vale para até 5 pilhas de uma vez.

## Custo e quando não dividir

Pilha não é cobrada. Parâmetro comum do Parameter Store também não. Sistema com vinte recursos e uma pessoa cuidando? **Uma** pilha para dados e outra para o resto já é suficiente.

> [!atencao] O nome escrito à mão nas duas pontas
>
> `TableName: pedidos` em uma pilha e `"pedidos"` na outra parece mais direto que tudo isso. Funciona até alguém criar o ambiente de teste na mesma conta e os dois brigarem pelo nome. Ou pior: o teste gravar na tabela da produção. Passe o valor, não repita o texto.
