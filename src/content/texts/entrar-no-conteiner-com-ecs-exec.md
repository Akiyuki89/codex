> [!definicao]
>
> Às vezes os registros não bastam, e é preciso **olhar lá dentro**: o arquivo de configuração chegou? O nome do banco resolve? No [Fargate](/conceitos/containers-sem-servidor-aws-fargate) não há máquina para acessar. O **ECS Exec** abre um terminal no contêiner que está rodando, pelo mesmo mecanismo do [Session Manager](/conceitos/conectar-com-session-manager-no-ec2).

> [!analogia] A janela da cozinha
>
> O cliente jura que o bolo está cru. A cozinha é fechada, e ninguém entra pela porta dos fundos. Mas há uma **janelinha** que o gerente pode abrir, com o nome anotado no caderno, para espiar o forno e fazer uma pergunta. Ele não fica morando ali, e não muda a receita pela janela: o próximo bolo sai da **ficha**, e não do que ele cochichou.

```animacao
janela-da-cozinha-aws
```

## Habilitar

São três coisas. Faltando uma, nada funciona.

**1. O papel da tarefa.** É o do [programa](/conceitos/cluster-task-definition-e-service-no-ecs), e não o de execução:

```json janela.json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "ssmmessages:CreateControlChannel",
        "ssmmessages:CreateDataChannel",
        "ssmmessages:OpenControlChannel",
        "ssmmessages:OpenDataChannel"
      ],
      "Resource": "*"
    }
  ]
}
```

**2. O serviço**, com uma publicação nova. A janela é instalada quando a tarefa **nasce**:

```bash
aws ecs update-service --cluster quitanda --service api \
  --enable-execute-command --force-new-deployment
```

**3. No seu computador**, a AWS CLI v2 e o *Session Manager plugin*.

## Entrar

```bash
aws ecs execute-command --cluster quitanda --task ID_DA_TAREFA \
  --container api --interactive --command "/bin/sh"
```

Um comando só, sem abrir terminal: troque por `--command "cat /app/config.json"`. Imagem pequena costuma não ter `bash`. Use `/bin/sh`. Imagem sem nenhum terminal, do tipo *distroless*, não abre sessão interativa.

Estas são as perguntas que a janela responde bem:

| Pergunta | Comando, lá dentro |
| --- | --- |
| As variáveis chegaram? | `env \| cut -d= -f1 \| sort` |
| O nome resolve? | `getent hosts banco.interno` |
| A porta do banco abre? | `nc -zv banco.interno 5432` |
| Quem a AWS acha que eu sou? | `wget -qO- $ECS_CONTAINER_METADATA_URI_V4/task` |
| O disco encheu? | `df -h` |

O primeiro mostra só os **nomes**. Com os valores, as senhas vão parar na gravação da sessão.

## Quando não entra

```text O erro mais visto
An error occurred (InvalidParameterException) when calling the ExecuteCommand operation:
The execute command failed because execute command was not enabled when the task was run
or the execute command agent isn't running. Wait and try again or run a new task with
execute command enabled and try again.
```

A tarefa nasceu **antes** de habilitar. Outro erro, `TargetNotConnectedException`, aponta para o agente, que não está rodando, ou para uma permissão que falta. Veja o estado dele:

```bash
aws ecs describe-tasks --cluster quitanda --tasks ID_DA_TAREFA \
  --query 'tasks[0].[enableExecuteCommand,containers[0].managedAgents]'
```

```ramos
O agente não está RUNNING?
enableExecuteCommand é false -> Habilite e publique de novo
Papel da tarefa sem as quatro permissões -> Corrija e publique de novo
Sub-rede sem internet -> Crie o endpoint ssmmessages
readonlyRootFilesystem é true -> Não há suporte. Use uma tarefa de teste à parte
Está PENDING -> Espere uns segundos
```

A AWS mantém um roteiro que confere tudo isso sozinho, o `amazon-ecs-exec-checker`.

## É root, e deixa rastro

Mesmo que a imagem diga `USER node`, a sessão entra como **root**. Um arquivo criado por você ali pode não ser lido pelo programa. E quem tem essa permissão lê o que o programa lê: variáveis, segredos, dados de clientes.

Por isso a autorização fica restrita. Esta política libera só tarefas com a etiqueta `ambiente=teste`, e nega a porta lateral, que não registra nada:

```json quem-entra.json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": "ecs:ExecuteCommand",
      "Resource": [
        "arn:aws:ecs:sa-east-1:123456789012:cluster/quitanda",
        "arn:aws:ecs:sa-east-1:123456789012:task/quitanda/*"
      ],
      "Condition": { "StringEquals": { "aws:ResourceTag/ambiente": "teste" } }
    },
    {
      "Effect": "Deny",
      "Action": "ssm:StartSession",
      "Resource": "arn:aws:ecs:sa-east-1:123456789012:task/quitanda/*"
    }
  ]
}
```

A etiqueta precisa estar no cluster **e** na tarefa, porque os dois são conferidos. Produção fica para um grupo pequeno, com gravação. O cluster manda a transcrição para um grupo de registros:

```bash gravar.sh
aws ecs create-cluster --cluster-name quitanda --configuration '{
  "executeCommandConfiguration": {
    "logging": "OVERRIDE",
    "logConfiguration": {
      "cloudWatchLogGroupName": "/quitanda/janela",
      "cloudWatchEncryptionEnabled": true
    }}}' --query 'cluster.configuration.executeCommandConfiguration.logging' --output text
```

```text saída, de um emulador
OVERRIDE
```

Para gravar, a imagem precisa ter os programas `script` e `cat`, e o papel da tarefa, licença para escrever no grupo. O *CloudTrail* anota quem abriu e quando, mesmo sem a gravação.

## O que não fazer pela janela

Corrigir. Um arquivo mudado ali vale para **uma** das cópias, até ela morrer. Depois o erro volta, e ninguém entende por quê. Descobriu a causa, mude a imagem e publique.

E a janela não serve para contêiner que **morre ao ligar**. Não dá tempo. Nesse caso, ligue uma tarefa avulsa com o comando trocado por `sleep 3600` e entre nela. O passo a passo está em [a task sobe e morre](/conceitos/ecs-a-task-sobe-e-morre).

| | ECS Exec | Registros | Rastreamento |
| --- | --- | --- | --- |
| Responde | O que há lá dentro agora | O que aconteceu | Onde o tempo foi gasto |
| Precisa de preparo | Sim, antes | Sim, antes | Sim, antes |
| Uso diário | Não | Sim | Sim |

Não há cobrança própria. O agente usa um pouco da CPU e da memória da tarefa. O texto desta página segue a documentação, sem sessão real.

> [!nao] Sessão parada cai
>
> São 20 minutos sem digitar, e o valor não muda. Se fechar a janela do terminal sem sair, processos podem ficar para trás. Saia com `exit`.

> [!atencao] Use como termômetro
>
> Se o time entra em produção toda semana, falta informação nos [registros](/conceitos/logs-e-logs-insights-no-cloudwatch) e nas métricas. Anote o que foi procurado lá dentro e faça o programa contar sozinho.
