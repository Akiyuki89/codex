> [!definicao]
>
> Cada envio de código para a [Lambda](/conceitos/gatilhos-da-lambda) substitui o anterior, na hora, para todo mundo. Para não publicar no escuro, há dois recursos. **Versão** é uma fotografia da função, com número, que não muda mais. **Alias** é um apelido, como `producao`, que aponta para uma versão e pode ser mudado.

> [!analogia] A receita impressa e a placa da porta
>
> A cozinheira tem um **caderno** em que rabisca todo dia. Quando a receita fica boa, ela **imprime e numera**: receita 7, receita 8. Os impressos não mudam mais. Na porta há uma placa: "hoje servimos a **7**". Para trocar o prato, ninguém reimprime nada. Vira-se a placa. Se a 8 desandar, vira-se de volta.

```animacao
receita-impressa-aws
```

## Publicar duas versões

```py funcao.py
def handler(evento, contexto):
    frete = 9.90
    return {"versao": contexto.function_version, "frete": frete}
```

```bash publicar.sh
F=quitanda-frete
aws lambda publish-version --function-name $F --description "frete 9,90" \
  --query Version --output text

sed -i 's/9.90/7.50/' funcao.py && zip -q funcao.zip funcao.py
aws lambda update-function-code --function-name $F --zip-file fileb://funcao.zip >/dev/null
aws lambda wait function-updated-v2 --function-name $F
aws lambda publish-version --function-name $F --description "frete 7,50" \
  --query Version --output text
```

```text saída
1
2
```

Agora existem a 1, a 2 e o rascunho. Falta a placa na porta, que é o que os clientes chamam.

## 10% primeiro

```bash canario.sh
aws lambda create-alias --function-name quitanda-frete --name producao \
  --function-version 1 --routing-config '{"AdditionalVersionWeights":{"2":0.1}}' \
  --query '[AliasArn,RoutingConfig.AdditionalVersionWeights]'

python3 contar.py 200          # chama o alias 200 vezes e conta quem respondeu
```

```text saída
[
    "arn:aws:lambda:sa-east-1:123456789012:function:quitanda-frete:producao",
    {
        "2": 0.1
    }
]
versão 1: 188 de 200 chamadas
versão 2: 12 de 200 chamadas
```

O alias aponta para a 1 e manda 10% para a 2. Se ele já existir, o comando é `update-alias`, com as mesmas opções. Cada chamada é um **sorteio**, e a contagem quase nunca dá os 20 exatos. Com pouco movimento, 10% de quase nada não ensina coisa alguma. Trinta chamadas por hora deixam três na versão nova, e um erro em cem nunca apareceria. Ou se espera mais, ou se aumenta o peso.

## Concluir ou voltar

```bash concluir.sh
aws lambda update-alias --function-name quitanda-frete --name producao \
  --function-version 2 --routing-config '{"AdditionalVersionWeights":{}}' \
  --query FunctionVersion --output text
python3 contar.py 20

# arrependeu-se? é o mesmo comando, com o número antigo
aws lambda update-alias --function-name quitanda-frete --name producao \
  --function-version 1 --query FunctionVersion --output text
python3 contar.py 20
```

```text saída
2
versão 2: 20 de 20 chamadas
1
versão 1: 20 de 20 chamadas
```

Voltar não recompila nem reenvia nada. As saídas vêm de um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack) que executa a função. Na AWS, a troca do alias alcança todas as chamadas em poucos segundos.

Esquecer o `--routing-config` vazio ao concluir é um tropeço comum: a versão principal muda, e o peso antigo **continua** mandando parte das chamadas para a outra.

## Automático, com alarme

Ninguém quer vigiar isso à mão. O [CodeDeploy](/conceitos/aws-codedeploy) muda o peso e observa um alarme. No [SAM](/conceitos/aws-sam):

```yaml template.yaml
AWSTemplateFormatVersion: "2010-09-09"
Transform: AWS::Serverless-2016-10-31

Resources:
  Frete:
    Type: AWS::Serverless::Function
    Properties:
      CodeUri: .
      Handler: funcao.handler
      Runtime: python3.13
      Architectures: [arm64]
      AutoPublishAlias: producao
      DeploymentPreference:
        Type: Canary10Percent10Minutes
        Alarms:
          - !Ref FreteComErro

  FreteComErro:
    Type: AWS::CloudWatch::Alarm
    Properties:
      Namespace: AWS/Lambda
      MetricName: Errors
      Dimensions:
        - { Name: FunctionName, Value: !Ref Frete }
        - { Name: Resource, Value: !Sub "${Frete}:producao" }
      Statistic: Sum
      Period: 60
      EvaluationPeriods: 1
      Threshold: 1
      ComparisonOperator: GreaterThanOrEqualToThreshold
      TreatMissingData: notBreaching
```

```text sam validate
template.yaml is a valid SAM Template
```

**O que acontece a cada publicação**

```fluxo
Publica a versão | a partir do código enviado
10% por 10 minutos | o alias divide as chamadas
Alarme tocou? | volta tudo para a versão anterior, sozinho
Silêncio | passa para 100%
```

## As regras da divisão

- São no máximo **duas** versões no mesmo alias.
- As duas precisam ter o mesmo papel de execução e a mesma DLQ.
- `$LATEST` não participa.
- O sorteio é por **chamada**, e não por pessoa. A mesma cliente pode ver o frete novo e depois o antigo.

## Chame o alias, sempre

```text Quatro endereços, quatro comportamentos
…:function:quitanda-frete              o rascunho, sem garantia nenhuma
…:function:quitanda-frete:$LATEST      o mesmo rascunho, dito por extenso
…:function:quitanda-frete:2            a 2, para sempre
…:function:quitanda-frete:producao     o que a placa disser
```

API Gateway, fila e agenda devem apontar para o último. A licença também é por endereço: uma permissão dada à função sem o alias **não vale** para `:producao`, e o sintoma é um erro 500 no API Gateway.

| | Rascunho | Versão |
| --- | --- | --- |
| Código e configuração | Mudam | Congelados, com as variáveis de ambiente |
| [SnapStart](/conceitos/cold-start-da-lambda) e provisionada | Não | Sim |
| [URL de função](/conceitos/url-de-funcao-e-resposta-em-streaming-na-lambda) | Sim | Só por alias |

> [!nao] Versões ocupam espaço
>
> Cada uma guarda o pacote inteiro, e o total por região é limitado. Um time que publica dez vezes ao dia enche a cota em meses. Apague as antigas que nenhum alias usa.

> [!atencao] Só o código volta
>
> Se a versão 2 mudou o formato dos dados no banco, voltar para a 1 encontra dados que ela não entende. Mude o banco de forma que **as duas** funcionem, e limpe depois.
