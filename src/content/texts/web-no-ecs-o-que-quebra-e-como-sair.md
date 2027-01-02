> [!definicao]
>
> Todo sistema quebra. O que separa um susto de um desastre é saber **qual sinal olhar** e ter o próximo passo escrito. Esta página é o roteiro de plantão do projeto.

> [!analogia] O cartaz ao lado do quadro de luz
>
> Na quitanda, há um cartaz: "Caiu a luz? 1. Olhe a rua. 2. Escura: ligue para a companhia. 3. Clara: suba o disjuntor **uma** vez. 4. Caiu de novo: não insista, ligue para o Nelson." Quem está assustado não raciocina bem. Lê e faz.

```animacao
cartaz-do-disjuntor-aws
```

## Os primeiros cinco minutos

```ramos
O que mudou na última hora?
Uma publicação -> volte para a definição anterior e investigue depois
Nada, e o movimento subiu -> olhe o banco: conexões, processador, consultas lentas
Nada, e só uma zona sofre -> tire a zona do balanceador e espere
Nada, e tudo sofre -> painel de saúde da AWS e, em seguida, o DNS e o certificado
```

## Oito defeitos e seus sinais

| O que quebrou | O que o cliente vê | O que acontece sozinho | O que você faz |
|---|---|---|---|
| Versão nova não liga | nada | o disjuntor volta a anterior | ler o motivo da parada |
| Uma tarefa trava | uma visita falha | o balanceador a tira, o ECS repõe | nada na hora |
| Uma zona cai | um minuto de falhas | a outra zona atende, a escala repõe | conferir se coube |
| O banco troca de máquina | 1 a 2 minutos sem comprar | a cópia assume o mesmo endereço | conferir se a API reconectou |
| O cache cai | site mais lento, e pedem login de novo | a cópia assume | vigiar o banco |
| A senha do banco trocou | erros ao ligar tarefas ou reconectar | nada | forçar nova implantação |
| A fila de conexões enche | lentidão geral | nada | achar a consulta lenta |
| Certificado venceu | aviso do navegador | renova, **se** o registro de DNS existe | recriar o registro |

## Os comandos, na ordem

```bash por que a tarefa parou
aws ecs describe-tasks --cluster quitanda --tasks "$(aws ecs list-tasks --cluster quitanda \
  --desired-status STOPPED --query 'taskArns[0]' --output text)" \
  --query 'tasks[0].[stoppedReason,containers[0].reason,containers[0].exitCode]'
```

```bash o que o serviço anda dizendo
aws ecs describe-services --cluster quitanda --services api --query 'services[0].events[:5].message'
```

```bash começar tudo de novo, sem mudar a versão
aws ecs update-service --cluster quitanda --service api --force-new-deployment
```

O motivo da parada aponta a causa:

| Motivo | Causa provável |
|---|---|
| `CannotPullContainerError` | imagem não existe, ou a sub-rede não chega ao ECR |
| `ResourceInitializationError` | não conseguiu ler o segredo ou abrir o log |
| `OutOfMemoryError`, código 137 | faltou memória |
| `Task failed ELB health checks` | o programa ligou, mas `/saude` não respondeu a tempo |
| `Essential container exited`, código 1 | erro ao ligar: o motivo está no log |

As tarefas paradas somem da lista em cerca de uma hora. Copie o motivo **antes** de sair mexendo.

## Uma decisão escondida na checagem de saúde

O `/saude` deste projeto **não** consulta o banco. Se consultasse, no minuto em que o banco trocasse de máquina **todas** as tarefas pareceriam doentes, o ECS mataria todas, e o site voltaria frio, vários minutos depois. A checagem responde "este programa está vivo?". Se o banco está vivo é assunto do alarme do banco.

O contrário também foi testado: com a API desligada, a página do front devolve erro, mas o `/saude` dele continua em 200. Uma parte doente não leva a outra junto.

## O ensaio

```bash trocar a máquina do banco de propósito
aws rds reboot-db-instance --db-instance-identifier quitanda --force-failover
```

Faça em um ambiente de teste, depois em produção, em horário calmo e com aviso. Anote quanto tempo a API levou para voltar. É o único jeito de saber se o Multi-AZ que você paga **funciona com o seu código**: muitos programas ficam presos ao endereço IP antigo até serem reiniciados.

## Como saber que acabou

Erros no zero por 15 minutos, p95 no normal e uma compra de teste completa. Depois, um texto curto e sem culpados: o que houve, o que o cliente sentiu, o que muda. O modelo está em [pós-mortem](/conceitos/blameless-postmortem).

Fecha aqui o primeiro projeto. O seguinte troca os contêineres por funções: [front no S3, API em Lambda](/conceitos/spa-com-lambda-o-caso).

> [!atencao] Investigar com o site no chão
>
> A equipe passa 40 minutos lendo log para entender o erro da versão nova, e o cliente esperando. **Volte a versão primeiro**: leva dois minutos. O log continua lá, e a causa pode ser estudada com café.
