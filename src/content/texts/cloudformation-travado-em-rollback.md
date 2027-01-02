> [!definicao]
>
> O CloudFormation cria um conjunto de recursos, a **pilha** (*stack*), seguindo um arquivo. Se um falha, ele tenta **desfazer** tudo para voltar ao estado anterior. Isso é o **rollback**. Às vezes o desfazer também falha, e a pilha fica parada, recusando qualquer ordem nova.

> [!analogia] A mudança que voltou no meio
>
> O caminhão leva os móveis, e a geladeira não passa na porta. O combinado era: se algo der errado, **volta tudo** para a casa antiga. Só que alguém já trocou a fechadura de lá. O caminhão fica na rua, com os móveis dentro. Não adianta mandar novos móveis. Alguém precisa resolver **a fechadura**.

```animacao
caminhao-na-rua-aws
```

## Achar o erro de verdade

Esta pilha liga uma fila a uma função que não existe:

```yaml pilha.yaml
Resources:
  Fila:
    Type: AWS::SQS::Queue
    Properties:
      QueueName: quitanda-pedidos
  Ligacao:
    Type: AWS::Lambda::EventSourceMapping
    Properties:
      EventSourceArn: !GetAtt Fila.Arn
      FunctionName: quitanda-cobrar
```

```bash primeiro-erro.sh
aws cloudformation describe-stack-events --stack-name quitanda --output text \
  --query 'reverse(StackEvents)[?contains(ResourceStatus, `FAILED`)].[LogicalResourceId, ResourceStatus, ResourceStatusReason] | [0]'
```

Criamos a pilha em um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack), e o comando achou a causa:

```text saída
Ligacao
CREATE_FAILED
Resource provider operation failed: An error occurred (InvalidParameterValueException) 
when calling the CreateEventSourceMapping operation: Function does not exist
```

Repare no `reverse(...)`. O console mostra o mais **novo** em cima, e as linhas de cima são consequências. Quando um recurso falha, os que estavam no meio são interrompidos e aparecem como falhas também:

```text a frase que engana
Resource creation cancelled
```

Essa linha nunca é a causa. Desça até a **primeira** falha com outro texto. Na AWS, desde o fim de 2025 há um comando que já filtra:

```bash exemplo para a sua conta
aws cloudformation describe-events --stack-name quitanda --filters FailedEvents=true
```

## O que cada estado permite

| Estado | O que houve | O que dá para fazer |
|---|---|---|
| `ROLLBACK_COMPLETE` | a **criação** falhou, e tudo foi desfeito | só apagar e criar de novo |
| `ROLLBACK_FAILED` | a criação falhou, e o desfazer também | apagar, talvez retendo recursos |
| `UPDATE_ROLLBACK_COMPLETE` | a atualização falhou e voltou | tudo normal; corrija e tente de novo |
| `UPDATE_ROLLBACK_FAILED` | a volta falhou | **nada**, até você continuar a volta |
| `DELETE_FAILED` | um recurso não deixou ser apagado | resolver e apagar de novo |
| `..._IN_PROGRESS` há horas | espera algo que não responde | ver o recurso que está esperando |

O emulador não passa por todos esses estados do mesmo jeito. A tabela e os comandos a seguir são da documentação.

## ROLLBACK_COMPLETE: apague

É a primeira surpresa de todo mundo. O nome parece bom, e a próxima tentativa diz que a pilha "não pode ser atualizada". Ela nunca chegou a existir direito. Apague e recrie.

Para não perder vinte minutos por tentativa enquanto ajusta uma pilha nova:

```bash exemplo para a sua conta
aws cloudformation create-stack --stack-name quitanda --template-body file://pilha.yaml \
  --on-failure DO_NOTHING
```

O que funcionou fica de pé, e você investiga o que falhou. No CDK, é `cdk deploy --no-rollback`.

## UPDATE_ROLLBACK_FAILED: continue a volta

Aconteceu porque algo **mudou por fora**: alguém apagou a fila à mão, e o CloudFormation quer voltar a uma fila que não existe.

**A ordem do conserto**

```fluxo
Achar o recurso em UPDATE_FAILED | o evento diz qual e por quê
Consertar o mundo | recriar a fila com o mesmo nome, devolver a permissão
Continuar a volta | continue-update-rollback
Voltou a UPDATE_ROLLBACK_COMPLETE | agora a pilha aceita ordens
Corrigir o arquivo e publicar | a mudança que você queria
```

```bash exemplo para a sua conta
aws cloudformation continue-update-rollback --stack-name quitanda

# último recurso: fingir que este deu certo
aws cloudformation continue-update-rollback --stack-name quitanda --resources-to-skip Fila
```

Pular deixa a pilha **mentindo**: ela acha que a fila está de um jeito, e a realidade é outra. Acerte isso antes da próxima atualização, ou ela falha de novo.

## DELETE_FAILED: quem está segurando?

```ramos
O que não quis ser apagado?
Um bucket do S3 -> tem arquivos dentro; esvazie, com as versões antigas
Um security group -> alguma interface de rede ainda o usa
Uma VPC ou sub-rede -> sobrou algo dentro: NAT, endpoint, balanceador
Um recurso com proteção -> desligue a proteção, depois de ter certeza
Uma exportação em uso -> outra pilha depende do valor; mude a outra antes
```

Se quer ficar com o recurso e se livrar da pilha:

```bash exemplo para a sua conta
aws cloudformation delete-stack --stack-name quitanda --retain-resources Fotos
```

O recurso fica órfão: existe, cobra, e nenhuma pilha cuida dele. Anote.

## Parada há horas

Três casos conhecidos:

- **Serviço do ECS**: o CloudFormation espera as tasks ficarem saudáveis, e elas [sobem e morrem](/conceitos/ecs-a-task-sobe-e-morre). Ligue o disjuntor.
- **Recurso personalizado**: uma Lambda sua deveria responder, e quebrou antes. Ele espera até uma hora. Ponha um `try` em volta de tudo e responda `FAILED`.
- **CloudFront e bancos**: demoram mesmo. Vinte minutos é comum.

Para desistir de uma atualização em andamento, há o `cancel-update-stack`.

## Evitar a próxima

1. Peça um [change set](/conceitos/change-sets-drift-e-volta-atras-no-cloudformation) e **leia**. A palavra `Replacement: True` ao lado de um banco merece um café antes do sim.
2. Ponha `DeletionPolicy: Retain` e `UpdateReplacePolicy: Retain` no que guarda dados.
3. Divida: rede, dados e aplicação em pilhas separadas. Um erro na aplicação não encosta no banco.
4. Não mexa à mão no que a pilha criou. Use a detecção de **drift** para achar quem mexeu.

> [!atencao] Apagar a pilha para destravar
>
> Na pressa, apagar tudo e criar de novo parece um atalho. Se o banco está na mesma pilha, e sem `Retain`, ele **vai junto**. Antes de qualquer `delete-stack`, liste os recursos com `describe-stack-resources` e procure tudo que guarda dados.
