> [!definicao]
>
> Em um sistema com vários serviços, a API precisa falar com o estoque. As [tarefas do ECS](/conceitos/cluster-task-definition-e-service-no-ecs) nascem e morrem, e o IP muda a cada vez. A **descoberta de serviços** é o que transforma um nome fixo no endereço de quem está vivo agora. No ECS, o caminho atual se chama **Service Connect**.

> [!analogia] A agenda telefônica do prédio
>
> No prédio, ninguém decora ramal. Aperta "**Estoque**" no aparelho, e ele toca. O aparelho recebe a agenda atualizada, sabe quem está de férias e, se a primeira pessoa não atende, **tenta a segunda** sozinho. Antes disso havia uma lista impressa na parede: certa no dia em que foi impressa.

```animacao
agenda-do-predio-aws
```

## As três formas

| | Nome no DNS (Cloud Map) | Balanceador interno | Service Connect |
| --- | --- | --- | --- |
| Quem escolhe a cópia | O cliente, com o que o DNS disse | O [ALB](/conceitos/application-load-balancer-alb) | Um proxy ao lado do cliente |
| Cópia morreu | O cliente pode insistir no IP velho | Sai da lista em segundos | Sai da lista, e o pedido tenta outra |
| Métricas por serviço | Não | Sim | Sim |
| Custo fixo | Pequeno | Cerca de US$ 25 por mês em São Paulo | A CPU e a memória do proxy |
| Quem pode chamar | Qualquer coisa na VPC | Qualquer coisa na VPC | Só tarefas do ECS no mesmo *namespace* |

O problema da primeira coluna é a **memória do cliente**. Muitos programas perguntam o endereço uma vez e guardam. Aqui, uma imitação: três cópias, e a que o cliente guardou sai do ar.

```py endereco.py
import itertools
vivas = {"10.0.1.7": True, "10.0.2.4": True, "10.0.3.9": True}

guardado = "10.0.1.7"                                   # perguntou uma vez, ao ligar
def pelo_dns():
    return "ok" if vivas[guardado] else "ERRO: sem resposta"

roda = itertools.cycle(vivas)
def pelo_proxy():
    for tentativa in range(1, 4):
        ip = next(roda)
        if vivas[ip]:
            return f"ok em {ip}" + (f", na {tentativa}ª tentativa" if tentativa > 1 else "")

print("todas vivas:    dns", pelo_dns(), "| proxy", pelo_proxy())
vivas["10.0.1.7"] = vivas["10.0.2.4"] = False           # publicação: duas cópias trocadas
for _ in range(2):
    print("duas saíram:    dns", pelo_dns(), "| proxy", pelo_proxy())
```

O resultado:

```text saída
todas vivas:    dns ok | proxy ok em 10.0.1.7
duas saíram:    dns ERRO: sem resposta | proxy ok em 10.0.3.9, na 2ª tentativa
duas saíram:    dns ERRO: sem resposta | proxy ok em 10.0.3.9, na 3ª tentativa
```

## Ligar

Primeiro, a porta ganha um **nome** na task definition do estoque:

```json estoque.json
{
  "family": "quitanda-estoque",
  "requiresCompatibilities": ["FARGATE"],
  "networkMode": "awsvpc",
  "cpu": "512",
  "memory": "1024",
  "containerDefinitions": [
    {
      "name": "estoque",
      "image": "123456789012.dkr.ecr.sa-east-1.amazonaws.com/quitanda/estoque:3.1.0",
      "essential": true,
      "portMappings": [
        { "name": "http", "containerPort": 8080, "appProtocol": "http" }
      ]
    }
  ]
}
```

Depois, o serviço diz com que nome quer ser achado:

```json conectar.json
{
  "enabled": true,
  "namespace": "quitanda",
  "services": [
    {
      "portName": "http",
      "clientAliases": [{ "port": 80, "dnsName": "estoque" }],
      "timeout": { "perRequestTimeoutSeconds": 5 }
    }
  ]
}
```

```bash criar.sh
aws ecs create-cluster --cluster-name quitanda \
  --service-connect-defaults namespace=quitanda --query cluster.status --output text
aws ecs register-task-definition --cli-input-json file://estoque.json \
  --query 'taskDefinition.containerDefinitions[0].portMappings[0].[name,appProtocol]' --output text

REDES=$(aws ec2 describe-subnets --query 'Subnets[].SubnetId' --output text | tr '\t' ',')
aws ecs create-service --cluster quitanda --service-name estoque \
  --task-definition quitanda-estoque --desired-count 2 --launch-type FARGATE \
  --network-configuration "awsvpcConfiguration={subnets=[$REDES]}" \
  --service-connect-configuration file://conectar.json \
  --query 'service.[serviceName,status]' --output text
```

```text saída, do emulador
ACTIVE
http	http
estoque	ACTIVE
```

A API, que só chama, leva `{"enabled": true, "namespace": "quitanda"}`, sem a lista de serviços. Dentro dela, o endereço é `http://estoque`. Aqui só o cadastro foi feito, em um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack).

## Por dentro

**Um pedido da API ao estoque**

```fluxo
A API chama http://estoque | um nome que existe só dentro da tarefa
Proxy da API | é um Envoy, posto ali pelo ECS
Escolha | reveza entre as cópias e evita as que falharam
Estoque | o pedido chega ao proxy dele, e depois ao programa
Falhou? | o proxy tenta outra cópia
```

O nome `estoque` é ensinado a cada tarefa, e não a um DNS que todos consultam. Por isso ele não funciona no seu computador, nem em uma Lambda, nem em uma EC2 ao lado. Para esses, use o balanceador interno.

O *namespace* é um agrupamento do **Cloud Map**. Use um por ambiente. Os serviços podem estar em clusters diferentes da mesma região.

## O que costuma dar errado

| Sintoma | Causa |
| --- | --- |
| `Could not resolve host: estoque` | O cliente foi publicado **antes** do servidor. Publique-o de novo |
| Resolve e dá `503` | Nenhuma cópia saudável, ou o firewall do estoque não aceita o da API |
| Cai depois de 15 segundos | É o tempo padrão por pedido HTTP. Ajuste `perRequestTimeoutSeconds` |
| Conexão parada some | Há um limite de ociosidade, `idleTimeoutSeconds` |
| `portName` não encontrado | O nome da porta na task definition é outro |

O primeiro pega todo mundo. A agenda de cada tarefa é montada quando ela nasce. Um serviço **novo** no namespace só é visto por quem nascer depois. Mudança de cópias em serviços já conhecidos chega sozinha.

## Firewall continua valendo

O nome não abre porta. O *security group* do estoque precisa aceitar a porta 8080 vinda do *security group* da API, como em [rede e balanceamento](/conceitos/rede-e-balanceamento-no-ecs).

O Service Connect também pode **criptografar** a conversa entre os proxies, com certificados emitidos e trocados sozinhos. Isso usa uma autoridade privada do ACM, que tem preço mensal próprio. Veja [certificados privados](/conceitos/certificados-privados-e-mtls-na-aws) antes de ligar.

## Quanto custa

A AWS recomenda somar **256 unidades de CPU e 64 MB** à tarefa, para o proxy. Em seis tarefas ARM, só essa parte:

```text O peso do proxy em seis tarefas
Fargate, CPU (ARM)      1.095 vCPU-hora  US$     60,99
Fargate, memória (ARM)   273,75 GB-hora  US$      1,68
------------------------------------------------------
Total do mês                             US$     62,67
```

```text Um balanceador interno, sem contar o uso
Application Load Balancer, ligado  730 horas  US$     24,82
-----------------------------------------------------------
Total do mês                                  US$     24,82
```

Preços de São Paulo em 1º de janeiro de 2027. O proxy não é de graça: com muitas tarefas pequenas, **um** balanceador interno compartilhado por todos os serviços sai mais barato. Com poucas, não.

```ramos
Qual usar?
Tarefas do ECS falando entre si -> Service Connect
Uma Lambda ou EC2 precisa chamar -> Balanceador interno
Chamada que pode esperar -> Uma fila, e ninguém precisa achar ninguém
Kubernetes -> O DNS dele já faz isso
```

> [!nao] App Mesh acabou
>
> O AWS App Mesh, que fazia papel parecido, foi encerrado em setembro de 2026. Tutorial que pede `appmesh` está vencido. O sucessor no ECS é o Service Connect.

> [!atencao] Nova tentativa não é mágica
>
> O proxy repete um pedido que falhou. Se ele era "cobrar o cartão", e a primeira tentativa chegou a cobrar, são duas cobranças. Ponha um [número único](/conceitos/idempotencia-em-funcoes-na-lambda) em todo pedido que muda alguma coisa.
