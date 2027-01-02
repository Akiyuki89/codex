> [!definicao]
>
> O **Kubernetes** mantém cópias da sua API rodando em várias máquinas. Uma caiu? Ele liga outra. Versão nova? Ele troca **aos poucos**. Para o ASP.NET, quase nada muda no código. Mudam os cuidados: agora há **várias cópias**, e qualquer uma pode sumir.

> [!analogia] A rede de quiosques
>
> O gerente quer **três quiosques** abertos, sempre. Um pegou fogo? Abre outro na esquina. Uniforme novo? Troca um de cada vez, e a fila anda. Mas, se cada quiosque anota os pontos do cliente em um **caderno próprio**, quem volta em outro perdeu os pontos.

```animacao
rede-de-quiosques-cs
```

## O arquivo

```yaml lavanderia.yaml
apiVersion: apps/v1
kind: Deployment
metadata: { name: lavanderia }
spec:
  replicas: 3
  selector: { matchLabels: { app: lavanderia } }
  strategy:
    rollingUpdate: { maxUnavailable: 0, maxSurge: 1 }     # liga a nova antes de tirar a velha
  template:
    metadata: { labels: { app: lavanderia } }
    spec:
      terminationGracePeriodSeconds: 45
      securityContext: { runAsNonRoot: true }
      containers:
        - name: api
          image: ghcr.io/minha-loja/api:9c1f2e7
          ports: [{ containerPort: 8080 }]
          envFrom: [{ secretRef: { name: lavanderia } }]
          resources:
            requests: { cpu: 200m, memory: 256Mi }
            limits: { memory: 512Mi }
          startupProbe:   { httpGet: { path: /vivo, port: 8080 }, periodSeconds: 2, failureThreshold: 30 }
          livenessProbe:  { httpGet: { path: /vivo, port: 8080 }, periodSeconds: 10 }
          readinessProbe: { httpGet: { path: /pronto, port: 8080 }, periodSeconds: 5 }
          lifecycle: { preStop: { sleep: { seconds: 5 } } }
          securityContext: { allowPrivilegeEscalation: false, readOnlyRootFilesystem: true }
---
apiVersion: v1
kind: Service
metadata: { name: lavanderia }
spec:
  selector: { app: lavanderia }
  ports: [{ port: 80, targetPort: 8080 }]
```

```bash terminal
kubectl apply -f lavanderia.yaml
kubectl rollout status deployment/lavanderia
kubectl rollout undo deployment/lavanderia        # voltar atrás
```

## O que cada cuidado evita

| Linha | Sem ela |
| --- | --- |
| `maxUnavailable: 0` | Faltam cópias durante a troca |
| `readinessProbe` | Clientes caem em uma cópia que ainda está ligando |
| `preStop` | Os últimos pedidos chegam em uma cópia já fechada |
| `limits.memory` | Uma cópia com vazamento derruba as vizinhas |
| `runAsNonRoot` | Uma falha na API vira dono do container |

## A memória do .NET

Com um limite, o coletor de lixo usa até **75%** dele, e sobra espaço para o resto do processo. Passou do limite, o Linux **mata** a cópia, e aparece `OOMKilled`. Meça com carga antes de escolher o número.

Um teto de **processador** é mais delicado: ele freia a API no meio de um pico. Muita gente usa só o `requests.cpu`.

## Cópias que dividem

Antes havia uma API. Agora há três, e cada pedido pode cair em uma diferente.

| Coisa | Precisa ir para |
| --- | --- |
| Chaves que assinam os cookies | Redis, banco ou cofre, com `PersistKeysTo…` |
| Cache em memória | [HybridCache com Redis](/conceitos/hybridcache-e-redis-no-aspnet) |
| Arquivos enviados | Um serviço de arquivos, e não o disco |
| SignalR | Redis ligando as cópias |
| Tarefas agendadas | Um agendador com trava, ou um CronJob |

O primeiro é o mais traiçoeiro: o login funciona, a página seguinte cai em **outra cópia**, e a pessoa está deslogada.

## Crescer sozinho

```yaml trecho
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata: { name: lavanderia }
spec:
  scaleTargetRef: { apiVersion: apps/v1, kind: Deployment, name: lavanderia }
  minReplicas: 3
  maxReplicas: 10
  metrics:
    - type: Resource
      resource: { name: cpu, target: { type: Utilization, averageUtilization: 70 } }
```

Dez cópias, com cem conexões no pool cada uma, são **mil** conexões no Postgres. Diminua o pool, ou ponha um PgBouncer na frente.

> [!nao] Precisa de Kubernetes?
>
> Uma API e um banco vivem bem em um serviço gerenciado, por muito menos trabalho. Ele compensa quando já há dezenas de serviços e **gente para cuidar** dele.

> [!atencao] Disco só de leitura
>
> Com `readOnlyRootFilesystem`, o .NET pode reclamar por não conseguir gravar em `/tmp`. Monte uma pasta temporária ali, com `emptyDir`, ou ponha `DOTNET_EnableDiagnostics=0` se for o caso do diagnóstico.
