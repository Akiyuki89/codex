> [!definicao]
>
> O **ECS** (*Elastic Container Service*) roda [contêineres](/conceitos/docker-kubernetes-serverless) na AWS. Você descreve **o que** quer rodar e **quantas cópias**. Ele escolhe onde, liga, vigia e repõe as que caírem. É o serviço da própria AWS para isso, sem a complexidade do [Kubernetes](/conceitos/o-que-e-kubernetes).

> [!analogia] O balcão de saladas
>
> Na cozinha há uma **ficha** com a receita da salada. Cada prato montado a partir dela é **uma salada**. E há o gerente, com uma ordem só: "sempre três saladas no balcão". Alguém comeu uma? Ele manda fazer outra. Mudou a ficha? Ele vai trocando os pratos, sem deixar o balcão vazio.

```animacao
balcao-de-saladas-aws
```

## As peças

| Peça | Na cozinha | O que é |
| --- | --- | --- |
| **Task definition** | A ficha | Arquivo que descreve imagem, processador, memória, portas e papéis |
| **Task** (tarefa) | O prato | Uma cópia rodando. Pode ter mais de um contêiner |
| **Service** (serviço) | O gerente | Mantém N tarefas no ar e cuida da troca de versão |
| **Cluster** | A cozinha | O agrupamento onde tudo isso vive |

Um contêiner que cai, a tarefa cai com ele, e o serviço põe outra no lugar. Uma tarefa ligada sem serviço roda uma vez e acaba. Isso é útil para um relatório.

## A receita

```json api.json
{
  "family": "quitanda-api",
  "requiresCompatibilities": ["FARGATE"],
  "networkMode": "awsvpc",
  "cpu": "256",
  "memory": "512",
  "runtimePlatform": { "cpuArchitecture": "ARM64", "operatingSystemFamily": "LINUX" },
  "executionRoleArn": "arn:aws:iam::123456789012:role/quitanda-execucao",
  "taskRoleArn": "arn:aws:iam::123456789012:role/quitanda-api",
  "containerDefinitions": [
    {
      "name": "api",
      "image": "123456789012.dkr.ecr.sa-east-1.amazonaws.com/quitanda/api:1.4.0",
      "essential": true,
      "portMappings": [{ "containerPort": 8080 }],
      "logConfiguration": {
        "logDriver": "awslogs",
        "options": {
          "awslogs-group": "/quitanda/api",
          "awslogs-region": "sa-east-1",
          "awslogs-stream-prefix": "api"
        }
      }
    }
  ]
}
```

`cpu: 256` são 0,25 de um processador: a conta é 1.024 por vCPU. `essential: true` quer dizer que, se este contêiner cair, a tarefa inteira acaba.

## Os dois papéis

Este é o ponto em que quase todos tropeçam:

| | Papel de **execução** | Papel da **tarefa** |
| --- | --- | --- |
| Quem usa | O ECS, antes de o seu programa ligar | O seu programa, enquanto roda |
| Para quê | Baixar a imagem, ler segredos, mandar registros | Ler o S3, gravar no DynamoDB |
| Sintoma se falta | A tarefa **não liga** | O programa liga e recebe `AccessDenied` |

Dê ao programa só o papel da tarefa com o que ele usa. Dar tudo ao papel de execução "resolve" nada e confunde a próxima pessoa. O artigo sobre [papéis](/conceitos/papeis-para-ec2-ecs-e-lambda) mostra as políticas.

## Registrar e pôr no ar

```bash publicar.sh
aws ecs create-cluster --cluster-name quitanda \
  --query 'cluster.[clusterName,status]' --output text

aws ecs register-task-definition --cli-input-json file://api.json \
  --query 'taskDefinition.[family,revision,cpu,memory]' --output text

REDES=$(aws ec2 describe-subnets --query 'Subnets[].SubnetId' --output text | tr '\t' ',')
aws ecs create-service --cluster quitanda --service-name api \
  --task-definition quitanda-api:1 --desired-count 3 --launch-type FARGATE \
  --network-configuration "awsvpcConfiguration={subnets=[$REDES],assignPublicIp=ENABLED}" \
  --query 'service.[serviceName,desiredCount,runningCount]' --output text
```

```text saída
quitanda	ACTIVE
quitanda-api	1	256	512
api	3	0
```

Três pedidas e **zero** rodando: na AWS, esse é o retrato do primeiro segundo. As tarefas passam por `PROVISIONING`, `PENDING` e `RUNNING`, em algo entre vinte segundos e dois minutos. Aqui quem respondeu foi um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack), que só guarda o cadastro e não liga contêiner.

## Uma versão nova

```bash versao.sh
sed 's/1.4.0/1.5.0/' api.json > nova.json
aws ecs register-task-definition --cli-input-json file://nova.json \
  --query 'taskDefinition.[family,revision]' --output text
aws ecs update-service --cluster quitanda --service api --task-definition quitanda-api:2 \
  --query 'service.serviceName' --output text
aws ecs list-task-definitions --family-prefix quitanda-api \
  --query 'taskDefinitionArns' --output text | tr '\t' '\n' | cut -d/ -f2
```

```text saída
quitanda-api	2
api
quitanda-api:1
quitanda-api:2
```

A revisão 1 não foi apagada. Voltar atrás é mandar o serviço usar `quitanda-api:1` de novo. Isso só funciona porque cada revisão cita uma **versão fixa** da imagem. Com `latest` nas duas, as duas revisões são a mesma coisa.

## O que há por dentro

**Quem faz o quê**

```fluxo
Plano de controle | recebe o pedido e guarda o que você quer
Agendador | compara o que quer com o que existe, sem parar
Capacidade | Fargate, Managed Instances ou as suas EC2
Agente | no lugar escolhido, baixa a imagem e liga o contêiner
Serviço | registra a tarefa no balanceador quando ela está saudável
```

Essa comparação contínua explica uma cena comum: você para uma tarefa à mão, e ela **volta**. Para parar de verdade, mude a quantidade para zero.

## Onde rodar

| | Quem cuida da máquina | Preço | Bom para |
| --- | --- | --- | --- |
| [Fargate](/conceitos/containers-sem-servidor-aws-fargate) | A AWS | Por tarefa | Começar, e quase tudo |
| [Managed Instances](/conceitos/ecs-managed-instances) | A AWS, em EC2 na sua conta | Máquina mais taxa | Uso alto e constante, placa de vídeo |
| EC2 sua | Você | Máquina | Necessidade muito específica |

Quem ainda não quer ver nenhuma destas peças pode começar pelo [ECS Express Mode](/conceitos/ecs-express-mode-do-conteiner-ao-endereco), que pede só a imagem e cria o resto.

## Quando a tarefa não fica de pé

O motivo está escrito na própria tarefa, no campo `stoppedReason`:

```bash
aws ecs describe-tasks --cluster quitanda --tasks ID_DA_TAREFA \
  --query 'tasks[0].[stoppedReason,containers[0].exitCode]'
```

| O que aparece | O que é |
| --- | --- |
| `CannotPullContainerError` | Imagem inexistente, rede sem saída ou papel de execução |
| `Essential container in task exited`, código 1 | O programa caiu. Veja os registros |
| `exitCode: 137` com `OutOfMemoryError` | Faltou memória |
| `exec format error` | Imagem x86 em processador ARM, ou o contrário |

O roteiro completo está em [a task sobe e morre](/conceitos/ecs-a-task-sobe-e-morre).

> [!nao] Um contêiner por tarefa, quase sempre
>
> Ponha dois juntos só quando um não vive sem o outro, como o programa e o coletor de registros dele. API e banco são serviços separados: eles crescem em ritmos diferentes.

> [!atencao] A receita fica no Git
>
> Editar pelo console cria revisões que ninguém sabe explicar. Guarde o arquivo no repositório, e deixe o CI registrar.
