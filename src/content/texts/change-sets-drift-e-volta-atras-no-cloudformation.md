> [!definicao]
>
> **Change set** é a lista do que uma atualização vai fazer, escrita **antes** de fazer. **Drift** é a diferença que aparece quando alguém muda um recurso por fora do [CloudFormation](/conceitos/aws-cloudformation). **Volta atrás** (*rollback*) é desfazer uma atualização que falhou. Os três existem para a mesma coisa: não ter surpresa.

> [!analogia] O orçamento do pedreiro
>
> Antes de quebrar, o pedreiro entrega um papel: "pinto a sala, troco a porta e **derrubo a estante**". Você lê e diz: "a estante não!". Sem o papel, a descoberta vem com o pó no chão. E se você mudou um cano por conta própria no mês passado, é bom contar **antes** de ele seguir a planta antiga.

```animacao
orcamento-do-pedreiro-aws
```

## Ver antes

A pilha tem uma fila e um aviso. O arquivo novo muda o nome da fila e o nome de exibição do aviso:

```yaml v1.yaml
Resources:
  Fila:
    Type: AWS::SQS::Queue
    Properties:
      QueueName: quitanda-recibos
  Avisos:
    Type: AWS::SNS::Topic
    Properties:
      DisplayName: Quitanda
```

```bash
aws cloudformation create-change-set --stack-name quitanda \
  --change-set-name nomes-novos --template-body file://v2.yaml --query StackId --output text | cut -d/ -f2

aws cloudformation describe-change-set --stack-name quitanda --change-set-name nomes-novos \
  --query 'Changes[].ResourceChange.[Action, LogicalResourceId, Replacement]' --output text
```

```text saída
quitanda
Modify	Avisos	False
Modify	Fila	True
```

As duas linhas dizem `Modify`, e o que importa é a **terceira coluna**. O aviso muda no lugar. A fila sai com `True`: o CloudFormation cria outra e apaga a antiga, com as mensagens que estavam lá. (Pilha de um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack).)

| `Replacement` | Significa |
|---|---|
| `False` | muda no lugar |
| `Conditional` | depende. Leia os detalhes |
| `True` | **outro recurso**. O antigo é apagado, a não ser que haja `UpdateReplacePolicy: Retain` |

O change set não mexeu em nada. Para valer, `execute-change-set`. Para desistir, `delete-change-set`. O `aws cloudformation deploy` cria e executa de uma vez; com `--no-execute-changeset`, ele para no meio e espera alguém ler.

Um aviso honesto: change set aprovado não garante sucesso. Ele confere nomes, campos e cotas, e a permissão de um papel ou o código de uma função ainda podem falhar.

## Descobrir o que mudaram por fora

```bash trecho
id=$(aws cloudformation detect-stack-drift --stack-name quitanda --query StackDriftDetectionId --output text)
aws cloudformation describe-stack-drift-detection-status --stack-drift-detection-id "$id"
aws cloudformation describe-stack-resource-drifts --stack-name quitanda \
  --stack-resource-drift-status-filters MODIFIED DELETED
```

A resposta traz, para cada recurso, o valor esperado e o valor encontrado. Três limites:

- Só confere propriedade **escrita** no arquivo. O que ficou no padrão não é vigiado.
- Alguns tipos de recurso não têm conferência e voltam como `NOT_CHECKED`.
- Pilhas aninhadas são conferidas uma por uma.

Este trecho é para a sua conta: o emulador não faz a conferência.

## Consertar o drift

O change set comum compara o arquivo novo com o arquivo **anterior**. Se alguém mudou por fora, ele não sabe. O change set que **considera o drift** compara três coisas:

**A comparação de três pontas**

```fluxo
O que está no ar | lido na hora, pelas APIs
O último arquivo publicado | o que deveria estar
O arquivo novo | o que você quer
```

```bash trecho
aws cloudformation create-change-set --stack-name quitanda \
  --change-set-name alinhar --template-body file://v2.yaml \
  --deployment-mode REVERT_DRIFT
```

Ele mostra o que a publicação vai **sobrescrever**. Se a mudança feita no susto estava certa, leve-a para o arquivo antes. Se a publicação falhar, os recursos voltam ao que estavam de fato, e não ao arquivo velho.

## Voltar sozinho

Publicar sem erro não quer dizer que o sistema está bem. Um **gatilho de volta** liga a atualização a um alarme:

```bash trecho
aws cloudformation update-stack --stack-name quitanda --template-body file://v2.yaml \
  --rollback-configuration '{"MonitoringTimeInMinutes": 15,
    "RollbackTriggers": [{"Type": "AWS::CloudWatch::Alarm",
      "Arn": "arn:aws:cloudwatch:sa-east-1:123456789012:alarm:muitos-erros"}]}'
```

Cabem até **5** alarmes e até **180** minutos de vigia. Durante esse tempo a pilha fica ocupada, e nenhuma outra publicação entra. Alarme que não existe faz a operação falhar.

## Quando a volta emperra

`UPDATE_ROLLBACK_FAILED` quer dizer que nem desfazer deu certo. O motivo comum: um recurso foi apagado à mão.

```ramos
Como sair de UPDATE_ROLLBACK_FAILED?
O recurso existe e falta permissão -> corrija a permissão e rode continue-update-rollback
O recurso foi apagado por fora -> recrie igual, ou pule com --resources-to-skip
Você pulou um recurso -> alinhe o arquivo com a realidade antes da próxima mudança
É ROLLBACK_COMPLETE, na primeira criação -> só resta apagar a pilha e criar de novo
```

O passo a passo está em [CloudFormation travado em rollback](/conceitos/cloudformation-travado-em-rollback).

Em desenvolvimento, `--disable-rollback` guarda o que já deu certo. Você conserta a parte que falhou e continua, sem recomeçar do zero.

## Impedir antes

| Defesa | O que segura |
|---|---|
| `UpdateReplacePolicy: Retain` | a troca apaga o recurso antigo |
| `DeletionPolicy: Retain` ou `Snapshot` | a pilha é apagada, e o dado fica |
| Proteção contra término | ninguém apaga a pilha sem desligar antes |
| Política de pilha | nega atualização em recursos escolhidos |
| Permissão no IAM | na produção, só a esteira publica |

Nada disso é cobrado. Change set, drift e volta atrás são parte do CloudFormation.

> [!atencao] O drift consertado no susto
>
> Alguém viu o drift, publicou o arquivo antigo para "arrumar" e desfez a correção feita às 3h da manhã durante a queda. O site caiu de novo. Antes de apagar uma diferença, pergunte **por que** ela existe. O [CloudTrail](/conceitos/quem-fez-o-que-na-conta-no-cloudtrail) diz quem foi e a que horas.
