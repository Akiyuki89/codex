> [!definicao]
>
> Na [atualização comum](/conceitos/escalar-e-atualizar-um-servico-no-ecs), as tarefas novas entram aos poucos e **já recebem clientes**. No **blue/green**, a versão nova (verde) sobe inteira ao lado da antiga (azul), é testada às escondidas, e só então o tráfego vira. No **canário**, primeiro vira uma fatia pequena. Os dois vêm prontos no ECS.

> [!analogia] A ponte nova ao lado da velha
>
> Trocar a ponte com os carros em cima é arriscado. Constrói-se a nova **ao lado**. Os engenheiros passam primeiro, com um caminhão de areia. Depois, desvia-se a pista. A velha **não é demolida** na mesma tarde: fica uma semana fechada, inteira. Se a nova balançar, o desvio volta em um minuto. Custa manter as duas por uns dias.

```animacao
ponte-nova-aws
```

## As estratégias

| `strategy` | O que os clientes veem | Volta atrás |
| --- | --- | --- |
| `ROLLING` | Mistura, trocando aos poucos | Publicar a antiga de novo. Minutos |
| `BLUE_GREEN` | 0% e depois 100% | Virar a chave. Segundos |
| `CANARY` | 10%, espera, 100% | Virar a chave, e só 10% sofreram |
| `LINEAR` | 10%, 20%, 30%… com pausa em cada um | Idem |

## O que é preciso ter

```arvore
balanceador
├── regra-de-produção # caminho normal, vai para quem está no ar
├── regra-de-teste # só com o cabeçalho x-teste, vai para a versão nova
├── grupo-azul # tarefas da versão 1
└── grupo-verde # tarefas da versão 2
```

Dois *target groups* e duas regras. O ECS muda os pesos das regras com um papel de infraestrutura. Serve também com [Service Connect](/conceitos/service-connect-e-descoberta-de-servicos-no-ecs), sem balanceador.

```json publicar.json
{
  "cluster": "quitanda",
  "service": "api",
  "taskDefinition": "quitanda-api:2",
  "deploymentConfiguration": {
    "strategy": "CANARY",
    "canaryConfiguration": { "canaryPercent": 10, "canaryBakeTimeInMinutes": 15 },
    "bakeTimeInMinutes": 30,
    "maximumPercent": 200,
    "minimumHealthyPercent": 100,
    "alarms": { "alarmNames": ["quitanda-5xx"], "enable": true, "rollback": true },
    "lifecycleHooks": [
      {
        "targetType": "AWS_LAMBDA",
        "hookTargetArn": "arn:aws:lambda:sa-east-1:123456789012:function:quitanda-ensaio",
        "roleArn": "arn:aws:iam::123456789012:role/quitanda-publicacao",
        "lifecycleStages": ["POST_TEST_TRAFFIC_SHIFT"]
      }
    ]
  },
  "loadBalancers": [
    {
      "targetGroupArn": "arn:aws:elasticloadbalancing:sa-east-1:123456789012:targetgroup/azul/1111111111111111",
      "containerName": "api",
      "containerPort": 8080,
      "advancedConfiguration": {
        "alternateTargetGroupArn": "arn:aws:elasticloadbalancing:sa-east-1:123456789012:targetgroup/verde/2222222222222222",
        "productionListenerRule": "arn:aws:elasticloadbalancing:sa-east-1:123456789012:listener-rule/app/q/1/2/3",
        "testListenerRule": "arn:aws:elasticloadbalancing:sa-east-1:123456789012:listener-rule/app/q/1/2/4",
        "roleArn": "arn:aws:iam::123456789012:role/quitanda-infra"
      }
    }
  ]
}
```

O arquivo vai em `aws ecs update-service --cli-input-json file://publicar.json`. A própria CLI confere nomes e tipos antes de enviar. Um campo trocado aparece assim:

```text Com "porcentagem" no lugar de canaryPercent
aws: [ERROR]: An error occurred (ParamValidation): Parameter validation failed:
Unknown parameter in deploymentConfiguration.canaryConfiguration: "porcentagem", must be one of: canaryPercent, canaryBakeTimeInMinutes
```

## As etapas

**Uma publicação em canário**

```fluxo
Subir a verde | inteira, sem nenhum cliente
Tráfego de teste | quem manda o cabeçalho x-teste vê a nova
Gancho | uma função sua testa e responde passou ou não
10% | por 15 minutos, com o alarme ligado
100% | a azul fica ligada, sem receber ninguém
Bake time | 30 minutos de observação
Fim | a azul é desligada
```

Em qualquer etapa, alarme tocando ou gancho reprovando **volta tudo** para a azul. O [disjuntor de publicação](/conceitos/voltar-sozinho-circuit-breaker-de-publicacao-no-ecs) não entra aqui: ele só funciona com `ROLLING`.

## O gancho que testa

O **lifecycle hook** é uma [Lambda](/conceitos/gatilhos-da-lambda) que o ECS chama em uma etapa. Ela responde `SUCCEEDED`, `FAILED` ou `IN_PROGRESS` ("me chame de novo daqui a pouco"). Esta faz três pedidos pela porta de teste:

```py ensaio.py
import json, os, urllib.request

CASOS = [("/saude", 200), ("/precos/manga", 200), ("/precos/nada", 404)]

def codigo(caminho):
    pedido = urllib.request.Request(os.environ["ENDERECO"] + caminho, headers={"x-teste": "1"})
    try:
        return urllib.request.urlopen(pedido, timeout=3).status
    except urllib.error.HTTPError as erro:
        return erro.code

def handler(evento, contexto):
    for caminho, esperado in CASOS:
        veio = codigo(caminho)
        print(caminho, "esperado", esperado, "veio", veio)
        if veio != esperado:
            return {"hookStatus": "FAILED"}
    return {"hookStatus": "SUCCEEDED"}
```

```text Rodada aqui contra dois servidores de exemplo
versão boa:
  /saude esperado 200 veio 200
  /precos/manga esperado 200 veio 200
  /precos/nada esperado 404 veio 404
  resposta: {"hookStatus": "SUCCEEDED"}
versão quebrado:
  /saude esperado 200 veio 200
  /precos/manga esperado 200 veio 500
  resposta: {"hookStatus": "FAILED"}
```

Há também o gancho do tipo `PAUSE`. A publicação **para** e espera uma pessoa chamar `aws ecs continue-service-deployment`, com a ação de seguir ou de voltar. Serve para aprovação manual, com prazo de até 14 dias e uma ação se ninguém responder.

## Números para escolher

| | Comece com | Por quê |
| --- | --- | --- |
| `canaryPercent` | 10 | Menos que isso, com pouco movimento, não mostra nada |
| `canaryBakeTimeInMinutes` | 10 a 15 | Os alarmes precisam de alguns minutos de dado |
| `bakeTimeInMinutes` | 15 a 60 | O tempo em que a volta é imediata |

Conta honesta: com 200 pedidos por hora, 10% por 15 minutos são **cinco pedidos**. Um erro em cada cem não vai aparecer. Nesse movimento, use `BLUE_GREEN` com um bom gancho de teste.

## O custo das duas pontes

Seis tarefas de 0,5 vCPU e 1 GB em dobro por uma hora, quarenta publicações no mês:

```text O que se paga a mais
Fargate, CPU (ARM)      120 vCPU-hora  US$      6,68
Fargate, memória (ARM)    240 GB-hora  US$      1,47
----------------------------------------------------
Total do mês                           US$      8,15
```

É pouco, e raramente pesa na decisão. O que pesa é a **cota**: as duas versões precisam caber no limite de vCPUs da conta, e o dobro de conexões, no banco. Preços de 1º de janeiro de 2027.

## ECS ou CodeDeploy

Até 2025, blue/green no ECS exigia o [CodeDeploy](/conceitos/aws-codedeploy). O nativo tem o mesmo resultado com menos peças, e aceita vários balanceadores, Service Connect e serviços sem balanceador. Para projeto novo, use o nativo. Quem já tem o CodeDeploy funcionando pode migrar sem pressa.

> [!nao] NLB demora mais
>
> Com *Network Load Balancer*, cada virada soma cerca de dez minutos, porque o ECS espera a troca se espalhar com segurança.

> [!atencao] O banco não tem azul e verde
>
> As duas versões usam o **mesmo** banco. Se a verde apagou uma coluna, a azul não volta a funcionar. Primeiro acrescente, publique, e só apague na publicação seguinte.
