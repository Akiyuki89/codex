> [!definicao]
>
> Escalar no Kubernetes são **duas** decisões. Quantas cópias do programa? Isso é com o [HPA](/conceitos/hpa). Onde elas cabem? Isso é com quem cuida dos nós: o [Auto Mode](/conceitos/node-groups-fargate-e-auto-mode), o [Karpenter](/conceitos/karpenter) ou o Cluster Autoscaler. Um não sabe do outro. Eles conversam por um sinal só: o pod **sem lugar**.

> [!analogia] Garçons e mesas
>
> O salão enche. O gerente chama mais **garçons**. Só que não há onde atender: faltam mesas. Ao ver garçom parado de bandeja na mão, o dono abre o **segundo salão**, e isso leva uns minutos. À noite, quando esvazia, juntam todos em um salão e apagam a luz do outro. Quem abre salão olha os garçons parados, e não a fila na rua.

```animacao
garcons-e-mesas-aws
```

## A corrente inteira

**Do pico ao alívio**

```fluxo
A CPU sobe | o metrics-server mede a cada 15 segundos
O HPA faz a conta | pede 9 pods em vez de 4
Cabem nos nós? | os que não cabem ficam Pending
O nó é pedido | o Auto Mode escolhe a máquina e liga
O pod liga | baixa a imagem, passa no teste de prontidão
O balanceador aprova | só agora chega o primeiro cliente
```

Os primeiros passos levam segundos. Ligar a máquina leva perto de um minuto, e a imagem e o programa somam o resto. Um pico de trinta segundos termina **antes** de a ajuda chegar. Para esse, é preciso folga.

## A conta do HPA

```py hpa.py
import math
def desejado(atuais, medido, alvo, tolerancia=0.1):
    razao = medido / alvo
    if abs(razao - 1) <= tolerancia: return atuais
    return math.ceil(atuais * razao)

for atuais, medido in [(4, 130), (4, 65), (9, 58), (9, 20)]:
    print(f"{atuais} pods a {medido:>3}% do request, alvo 60%: quer {desejado(atuais, medido, 60)}")
```

```text A mesma fórmula da documentação do Kubernetes
4 pods a 130% do request, alvo 60%: quer 9
4 pods a  65% do request, alvo 60%: quer 4
9 pods a  58% do request, alvo 60%: quer 9
9 pods a  20% do request, alvo 60%: quer 3
```

O 130% não é erro. A porcentagem é sobre o **request**, e o pod pode usar mais que o pedido. Por isso o request manda em tudo: pedido alto demais, o HPA nunca se mexe. Ausente, aparece `<unknown>/60%`, e ele para. Ajuste com base no uso real, como em [requests e limits](/conceitos/requests-e-limits).

```yaml hpa.yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: api
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: api
  minReplicas: 3
  maxReplicas: 30
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 60
  behavior:
    scaleDown:
      stabilizationWindowSeconds: 300
      policies:
        - type: Percent
          value: 25
          periodSeconds: 60
```

Sobe rápido, desce devagar: cinco minutos de calma, e no máximo um quarto por minuto. Descer depressa e ter de subir de novo é o que mais derruba sistemas em dia de promoção. O passo a passo está em [configurar o HPA](/conceitos/configurar-o-hpa).

## Quem compra os nós

| | Auto Mode | Karpenter por sua conta | Cluster Autoscaler |
| --- | --- | --- | --- |
| Escolhe o tipo da máquina | Sim, pelo pod | Sim, pelo pod | Não. Só aumenta grupos prontos |
| Quem instala e atualiza | AWS | Você | Você |
| Junta pods e devolve máquinas | Sim | Sim | Só as quase vazias |
| Taxa | Cerca de 12% da máquina | Nenhuma | Nenhuma |

Em cluster novo, Auto Mode ou Karpenter. O Cluster Autoscaler faz sentido em quem já o tem, ou precisa de grupos de tamanho fixo.

Por que o encaixe importa: pedidos de CPU que não combinam com a máquina viram sobra paga.

```py encaixe.py
import math
def nos(pods, pede, maquina, sistema=0.2):
    por_no = math.floor((maquina - sistema) / pede + 1e-9)
    n = math.ceil(pods / por_no)
    return n, 100 * pods * pede / (n * maquina)

for pede in (0.5, 0.6, 1.0):
    for maquina in (2, 4):
        n, uso = nos(12, pede, maquina)
        print(f"12 pods de {pede} vCPU em máquinas de {maquina}: {n:>2} nós, {uso:.0f}% reservado")
```

```text O efeito do tamanho
12 pods de 0.5 vCPU em máquinas de 2:  4 nós, 75% reservado
12 pods de 0.5 vCPU em máquinas de 4:  2 nós, 75% reservado
12 pods de 0.6 vCPU em máquinas de 2:  4 nós, 90% reservado
12 pods de 0.6 vCPU em máquinas de 4:  2 nós, 90% reservado
12 pods de 1.0 vCPU em máquinas de 2: 12 nós, 50% reservado
12 pods de 1.0 vCPU em máquinas de 4:  4 nós, 75% reservado
```

Um pod de 1 vCPU em máquina de 2 desperdiça metade, porque o sistema já ocupa um pedaço. Deixar o escolhedor de máquinas livre, com várias famílias e tamanhos, resolve isso melhor do que acertar à mão.

## Escalar pela fila

Um consumidor de fila passa o tempo esperando o banco. A CPU fica baixa, e a fila cresce. O certo é olhar a **fila**, e quem faz isso é o KEDA, um add-on de código aberto:

```yaml consumidor.yaml
apiVersion: keda.sh/v1alpha1
kind: ScaledObject
metadata:
  name: consumidor
spec:
  scaleTargetRef:
    name: consumidor
  minReplicaCount: 0
  maxReplicaCount: 20
  triggers:
    - type: aws-sqs-queue
      metadata:
        queueURL: https://sqs.sa-east-1.amazonaws.com/123456789012/pedidos
        queueLength: "50"
        awsRegion: sa-east-1
      authenticationRef:
        name: acesso-aws
```

`queueLength` é quantas mensagens cabem a **cada** pod, e as que estão sendo processadas também contam. Com 400, oito pods. Com zero, nenhum, e os nós também vão embora. O `acesso-aws` é um `TriggerAuthentication`, com `podIdentity` de `provider: aws`.

## Folga comprada

Para o primeiro minuto de pico, um truque conhecido: pods que só ocupam espaço, com prioridade menor que zero.

```yaml folga.yaml
apiVersion: scheduling.k8s.io/v1
kind: PriorityClass
metadata:
  name: folga
value: -10
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: folga
spec:
  replicas: 2
  selector:
    matchLabels: { app: folga }
  template:
    metadata:
      labels: { app: folga }
    spec:
      priorityClassName: folga
      containers:
        - name: pausa
          image: registry.k8s.io/pause:3.10
          resources:
            requests: { cpu: "1", memory: 2Gi }
```

Chegou um pod de verdade, o Kubernetes **expulsa** a folga e o põe no lugar, em segundos. A folga vai para Pending e chama um nó novo, com calma. Custa dois vCPUs ligados o mês todo.

## O que dá errado

| Sintoma | Causa |
| --- | --- |
| `<unknown>/60%` | Falta o request, ou o metrics-server |
| Pods Pending e nenhum nó novo | `limits` do NodePool atingido, cota da conta, ou exigência que nenhuma máquina atende |
| Nó quase vazio que não sai | Um pod com [PDB](/conceitos/poddisruptionbudget) de zero, ou a anotação `karpenter.sh/do-not-disrupt` |
| Sobe e desce sem parar | Janela de descida curta, ou HPA e outro regulador mexendo no mesmo Deployment |
| Escalou, e o banco caiu | 30 cópias com 20 conexões cada são 600. Limite o máximo |

A última linha é a mais cara. O `maxReplicas` protege quem vem **depois** na corrente.

Não use o HPA e o VPA pela mesma métrica: um aumenta o request, o outro lê a porcentagem dele, e os dois brigam.

> [!nao] A taxa do Auto Mode
>
> O custo por máquina e a diferença entre os modos estão em [node groups, Fargate e Auto Mode](/conceitos/node-groups-fargate-e-auto-mode). Os tempos desta página são ordens de grandeza, e não medições feitas aqui.

> [!atencao] Ensaie o pico
>
> Rode um teste de carga no ambiente de teste e anote quanto tempo passa entre o aumento e o primeiro pod novo atendendo. Esse número decide o mínimo de cópias e o tamanho da folga.
