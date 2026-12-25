> [!analogia] O táxi no aeroporto
>
> O HPA olha se os motoristas estão cansados. O **KEDA** olha a **fila de passageiros**. Chegou avião, chama carro. Ninguém esperando? Vão todos para casa.

```animacao
fila-chama-workers
```

```yaml
apiVersion: keda.sh/v1alpha1
kind: ScaledObject
metadata:
  name: worker-pedidos
  namespace: loja
spec:
  scaleTargetRef:
    name: worker-pedidos          # o Deployment
  minReplicaCount: 0
  maxReplicaCount: 30
  pollingInterval: 15
  cooldownPeriod: 300             # só volta a zero depois de 5 min parado
  triggers:
    - type: aws-sqs-queue
      metadata:
        queueURL: https://sqs.sa-east-1.amazonaws.com/123456789012/pedidos
        queueLength: "10"         # 10 mensagens por worker
        awsRegion: sa-east-1
      authenticationRef:
        name: aws
```

## Gatilhos comuns

- **SQS, RabbitMQ, Kafka:** tamanho da fila, ou atraso do grupo.
- **Prometheus:** qualquer consulta.
- **Cron:** 10 réplicas das 8h às 18h.

Para tarefas **longas**, use `ScaledJob`: cada mensagem vira um Job, e ninguém é interrompido no meio.

> [!atencao] Encolher com trabalho na mão
>
> Quando a fila esvazia, o KEDA remove workers, inclusive ocupados. Trate o `SIGTERM`: termine a mensagem atual, ou devolva para a fila.

> [!atencao] Kafka tem teto
>
> Com 6 partições, o sétimo consumidor do grupo não recebe nada.
