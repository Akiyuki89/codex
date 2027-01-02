> [!definicao]
>
> O **SAM** tem duas metades. Uma é um jeito curto de escrever [CloudFormation](/conceitos/aws-cloudformation) para aplicações feitas de funções Lambda. A outra é a **SAM CLI**, um programa que monta o pacote, testa no seu computador e publica.

> [!analogia] O bolo de caixinha
>
> Na caixa, três passos: junte ovos, leite e leve ao forno. Dentro do pacote já estão a farinha, o fermento e o açúcar na medida. O bolo que sai é **bolo mesmo**, igual ao feito do zero. Quem quer mudar o açúcar abre o livro de receitas e mistura as duas coisas na mesma tigela.

```animacao
bolo-de-caixinha-aws
```

## O modelo curto

```yaml template.yaml
AWSTemplateFormatVersion: "2010-09-09"
Transform: AWS::Serverless-2016-10-31

Globals:
  Function:
    Runtime: python3.13
    Architectures: [arm64]
    Timeout: 10
    MemorySize: 256

Resources:
  Recibo:
    Type: AWS::Serverless::Function
    Properties:
      CodeUri: recibo/
      Handler: app.handler
      Environment: { Variables: { TABELA: !Ref Pedidos } }
      Policies:
        - DynamoDBCrudPolicy: { TableName: !Ref Pedidos }
      Events:
        Criar:
          Type: HttpApi
          Properties: { Path: /recibos, Method: post }

  Pedidos:
    Type: AWS::Serverless::SimpleTable
```

A linha `Transform` é a senha. Ela manda a AWS abrir os atalhos antes de criar. `Globals` evita repetir o mesmo em cada função.

## O que há dentro da caixa

```bash
sam validate --lint
```

```text o modelo aberto pelo tradutor do próprio SAM
2 recursos no modelo curto viraram 6 no CloudFormation:
  AWS::Lambda::Function         Recibo
  AWS::IAM::Role                ReciboRole
  AWS::Lambda::Permission       ReciboCriarPermission
  AWS::ApiGatewayV2::Api        ServerlessHttpApi
  AWS::ApiGatewayV2::Stage      ServerlessHttpApiApiGatewayDefaultStage
  AWS::DynamoDB::Table          Pedidos
```

O papel do IAM, a permissão para a API chamar a função e o estágio da API vieram de graça. Você pode pôr qualquer recurso comum do CloudFormation no mesmo arquivo, ao lado dos atalhos.

## Permissão pronta

`DynamoDBCrudPolicy` é um **modelo de política**: ler e gravar naquela tabela e em nenhuma outra. Há dezenas. Os mais usados:

| Modelo | Libera |
|---|---|
| `DynamoDBReadPolicy` | só ler a tabela |
| `SQSPollerPolicy` | consumir uma fila |
| `SQSSendMessagePolicy` | mandar para uma fila |
| `S3ReadPolicy` | ler um balde |
| `AWSSecretsManagerGetSecretValuePolicy` | ler um segredo |

## O ciclo

**Do código ao ar**

```fluxo
sam init | cria a pasta a partir de um exemplo
sam build | junta código e dependências em .aws-sam
sam local invoke | roda a função em um contêiner, no seu computador
sam deploy --guided | pergunta, publica e grava as respostas
sam logs --tail | acompanha os logs
sam delete | apaga tudo
```

```bash
sam build
```

```text saída, resumida
Building codeuri: recibo runtime: python3.13 architecture: arm64 functions: Recibo
 Running PythonPipBuilder:CopySource
Build Succeeded
Built Artifacts  : .aws-sam/build
Built Template   : .aws-sam/build/template.yaml
```

Se a função tem bibliotecas com parte compilada, use `sam build --use-container`. Ela monta dentro de uma imagem igual à da Lambda, e evita o pacote do Windows que não abre no Linux.

## Testar sem publicar

O evento é um JSON. Como a função é Python comum, também dá para chamá-la direto:

```bash
python3 -c '
from recibo.app import handler
print(handler({"body": "{\"id\": \"812\"}"}, None))'
```

```text saída
{'statusCode': 201, 'body': '{"recibo": "812", "tabela": null}'}
```

O `sam local invoke Recibo -e evento.json` faz o mesmo **dentro** de um contêiner parecido com o da Lambda, com o tempo limite e a memória do modelo. Pede Docker. O assunto completo está em [testar funções no computador](/conceitos/testar-funcoes-no-computador-na-lambda).

## sync e deploy

| | `sam sync --watch` | `sam deploy` |
|---|---|---|
| Velocidade | segundos: troca só o código | minutos: passa pelo CloudFormation |
| Segurança | escreve por fora da pilha | conjunto de mudanças, e volta se falhar |
| Onde | sua pilha de desenvolvimento | teste e produção |

As respostas do `--guided` ficam em `samconfig.toml`, que vai para o Git:

```toml samconfig.toml
version = 1.0

[default.deploy.parameters]
stack_name = "quitanda-recibos-teste"
region = "sa-east-1"
capabilities = "CAPABILITY_IAM"
resolve_s3 = true

[producao.deploy.parameters]
stack_name = "quitanda-recibos"
region = "sa-east-1"
capabilities = "CAPABILITY_IAM"
resolve_s3 = true
confirm_changeset = true
```

Depois, `sam deploy --config-env producao`.

## Publicar aos poucos

Duas linhas na função mandam 10% dos pedidos para a versão nova e voltam sozinhas se o alarme tocar:

```yaml trecho
      AutoPublishAlias: atual
      DeploymentPreference:
        Type: Canary10Percent5Minutes
        Alarms: [!Ref MuitosErros]
```

Por trás, quem conduz é o [CodeDeploy](/conceitos/aws-codedeploy). O conceito está em [versões e aliases](/conceitos/versoes-aliases-e-publicacao-gradual-na-lambda).

## Quanto custa

SAM e SAM CLI são gratuitos. Sobram centavos do balde com os pacotes. Uma aplicação com 1 milhão de pedidos no mês:

```text Conta do mês, São Paulo, janeiro de 2027
chamadas da API           1.000.000 chamadas  US$      1,59
chamadas da função        1.000.000 chamadas  US$      0,20
tempo, 100 ms com 256 MB         25.000 GB-s  US$      0,33
gravações                 1.000.000 escritas  US$      0,94
-----------------------------------------------------------
Total do mês                                  US$      3,06
```

O nível gratuito da Lambda não foi descontado.

## Quando não usar

- A aplicação tem rede, banco relacional e contêineres: [CDK](/conceitos/aws-cdk) ou Terraform são mais confortáveis.
- A equipe prefere programar a escrever YAML: CDK. E a SAM CLI testa funções de um projeto CDK também.
- Mais de uma nuvem: Terraform.

> [!atencao] O sync na produção
>
> `sam sync` troca o código da função sem passar pela pilha. O CloudFormation continua achando que a versão antiga está no ar, e a próxima publicação pode não mudar nada, ou voltar atrás. Use `sync` só na sua pilha pessoal e negue a permissão na conta de produção.
