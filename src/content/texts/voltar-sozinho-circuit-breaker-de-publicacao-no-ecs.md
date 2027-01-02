> [!definicao]
>
> Uma versão nova não liga: faltou uma variável. O ECS liga a tarefa, ela morre, ele liga outra. **Para sempre**, porque o trabalho dele é manter tarefas de pé. O **circuit breaker** (disjuntor) conta essas falhas. Passou do limite, ele marca a publicação como falha e, se você pediu, volta sozinho para a anterior.

> [!analogia] O disjuntor da casa
>
> Você liga o chuveiro novo, e ele está em curto. Sem disjuntor, o fio esquenta até pegar fogo. Com ele, a chave **cai**, e o resto da casa continua com luz. O disjuntor não conserta o chuveiro. Ele só impede que o defeito insista. E não reage a um pico de um segundo: espera passar do **limite**.

```animacao
disjuntor-da-casa-aws
```

## Ligar

```bash ligar.sh
aws ecs create-cluster --cluster-name quitanda --query cluster.status --output text
aws ecs register-task-definition --family quitanda-api --cpu 512 --memory 1024 \
  --network-mode awsvpc --requires-compatibilities FARGATE \
  --container-definitions '[{"name":"api","image":"quitanda/api:1","essential":true}]' \
  --query taskDefinition.revision --output text

REDES=$(aws ec2 describe-subnets --query 'Subnets[].SubnetId' --output text | tr '\t' ',')
aws ecs create-service --cluster quitanda --service-name api \
  --task-definition quitanda-api --desired-count 6 --launch-type FARGATE \
  --network-configuration "awsvpcConfiguration={subnets=[$REDES]}" \
  --deployment-configuration \
    'deploymentCircuitBreaker={enable=true,rollback=true},minimumHealthyPercent=100,maximumPercent=200' \
  --query 'service.[serviceName,status,desiredCount]' --output text
```

```text saída, de um emulador
ACTIVE
1
api	ACTIVE	6
```

O emulador faz o cadastro, e não liga tarefa nem mede falha. O comportamento descrito aqui vem da documentação.

O `minimumHealthyPercent=100` é metade da proteção: as seis tarefas antigas **continuam atendendo** enquanto as novas tentam ligar. Um cliente nem percebe a publicação que falhou.

Num serviço que já existe, os mesmos campos vão em `update-service`. Em projeto novo, ligue no primeiro dia.

## Quantas falhas

O limite padrão é 50% das tarefas desejadas, arredondado para cima, entre 3 e 200:

```py limite.py
import math
def limite(desejadas, valor=50, tipo="BOUNDED_PERCENT"):
    if tipo == "COUNT": return valor
    n = math.ceil(desejadas * valor / 100)
    return min(200, max(3, n)) if tipo == "BOUNDED_PERCENT" else n

for n in (1, 6, 25, 800):
    print(f"{n:>4} tarefas: desiste com {limite(n):>3} falhas")
print("   COUNT com valor 2:", limite(6, 2, "COUNT"), "falhas")
```

O resultado:

```text saída
   1 tarefas: desiste com   3 falhas
   6 tarefas: desiste com   3 falhas
  25 tarefas: desiste com  13 falhas
 800 tarefas: desiste com 200 falhas
   COUNT com valor 2: 2 falhas
```

O número importa pelo **tempo**. Cada tentativa leva o tempo de baixar a imagem, ligar e ser reprovada no teste de saúde. Com 90 segundos por tentativa, três falhas são cinco minutos. E com 25 tarefas, são bem mais, mesmo com várias ligando juntas.

Para apertar ou afrouxar, use `thresholdConfiguration={type=COUNT,value=2}` dentro do disjuntor. Os tipos são `COUNT`, `BOUNDED_PERCENT` e `UNBOUNDED_PERCENT`, este sem piso nem teto.

## O que conta como falha

**As duas perguntas do disjuntor**

```fluxo
A tarefa chegou a RUNNING? | não chegou: soma uma falha
Alguma chegou | passa à segunda pergunta
Ela passa no teste de saúde? | trocada por reprovação: soma uma falha
Uma ficou saudável | a conta volta a zero
```

A última linha é o padrão, `resetOnHealthyTask=true`: só falhas **seguidas** derrubam a chave. Uma versão que às vezes liga e às vezes não pode enganá-lo. Com `false`, toda falha se acumula.

| Situação | O disjuntor vê? |
| --- | --- |
| Imagem não existe, segredo sem permissão | Sim |
| O programa quebra ao ligar | Sim |
| Liga e reprova no teste de saúde | Sim |
| Liga, `/saude` dá 200, e `/pagar` dá erro | **Não** |
| Ficou três vezes mais lento | **Não** |

## O alarme completa

Para as duas últimas linhas, ligue a publicação a um [alarme](/conceitos/alarmes-do-cloudwatch) de erros:

```json com-alarme.json
{
  "deploymentCircuitBreaker": { "enable": true, "rollback": true },
  "alarms": {
    "enable": true,
    "rollback": true,
    "alarmNames": ["quitanda-api-5xx", "quitanda-api-lenta"]
  },
  "minimumHealthyPercent": 100,
  "maximumPercent": 200
}
```

Um alarme que já está tocando **antes** da publicação não serve: deixe-o calibrado para ficar quieto nos dias normais. Para testar com uma fração dos clientes, o caminho é o [canário](/conceitos/publicacao-blue-green-e-canario-no-ecs). O disjuntor só funciona na estratégia `ROLLING`.

## O CI que mente

Este é o erro clássico:

```bash
aws ecs update-service --cluster quitanda --service api --task-definition quitanda-api:43
aws ecs wait services-stable --cluster quitanda --services api
echo "publicado!"
```

A versão 43 quebrou, o disjuntor voltou para a 42, e o serviço ficou **estável**. O `wait` termina sem erro. O CI fica verde, e todos procuram a novidade que não está lá. Falta perguntar **quem** ficou no ar:

```bash conferir.sh
pedida=$1
no_ar=$(aws ecs describe-services --cluster quitanda --services api \
  --query 'services[0].deployments[?status==`PRIMARY`].taskDefinition' --output text)
case "$no_ar" in
  *:"$pedida") echo "no ar: versão $pedida" ;;
  *) echo "pedi a $pedida, e está no ar a ${no_ar##*:}. Houve volta."; exit 1 ;;
esac
```

```text Pedindo a 2 quando a 1 é que está no ar
pedi a 2, e está no ar a 1. Houve volta.
```

## Achar o motivo

Depois da volta, o serviço está bem, e a prova do crime some em cerca de uma hora. Olhe logo:

```bash
aws ecs list-service-deployments --cluster quitanda --service api
aws ecs list-tasks --cluster quitanda --service-name api --desired-status STOPPED
aws ecs describe-tasks --cluster quitanda --tasks ID \
  --query 'tasks[0].[stoppedReason,containers[0].[exitCode,reason]]'
```

O campo `rolloutState` da publicação vai de `IN_PROGRESS` a `COMPLETED` ou `FAILED`. O `rolloutStateReason` diz por quê. Para ser avisado sem ficar olhando, crie uma regra no EventBridge para `SERVICE_DEPLOYMENT_FAILED`. A lista de motivos está em [a task sobe e morre](/conceitos/ecs-a-task-sobe-e-morre).

## Limites

| | |
| --- | --- |
| Primeira publicação do serviço | Não há para onde voltar. Ela só para, como `FAILED` |
| Migração de banco já aplicada | Não volta. A versão antiga precisa conviver com ela |
| Receita que aponta para `:latest` | A "antiga" baixa a imagem nova. Use etiqueta fixa ou o resumo `sha256` |
| Mudança no balanceador ou no firewall | Fora do alcance |

O disjuntor não tem custo. As tarefas que ligam e morrem são cobradas, com mínimo de um minuto cada. Seis tentativas por hora durante uma noite inteira, sem ele, somam pouco dinheiro e muito registro. O prejuízo maior é a versão que ninguém percebeu que não entrou.

> [!nao] rollback desligado também serve
>
> Com `enable=true` e `rollback=false`, a publicação para e fica como está. Em ambiente de teste ajuda a investigar. Em produção, ligue os dois.

> [!atencao] A volta é um curativo
>
> O serviço voltou, e a próxima publicação vai falhar igual. Trate cada volta como um defeito com dono e prazo, e acrescente ao CI o teste que teria pego antes.
