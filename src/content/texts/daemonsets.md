> [!analogia] O extintor
>
> Um por andar, sempre. Construiu mais um andar? Ele já precisa de um. Ninguém pergunta "quantos extintores": a resposta é "um em cada".

```yaml
apiVersion: apps/v1
kind: DaemonSet
metadata:
  name: coletor-de-logs
  namespace: monitoring
spec:
  selector:
    matchLabels:
      app: coletor
  template:
    metadata:
      labels:
        app: coletor
    spec:
      tolerations:
        - operator: Exists         # entra até nos nodes reservados
      containers:
        - name: fluent-bit
          image: fluent/fluent-bit:4.2
          resources:
            requests:
              cpu: 50m
              memory: 64Mi
            limits:
              memory: 128Mi
          volumeMounts:
            - name: logs
              mountPath: /var/log
              readOnly: true
      volumes:
        - name: logs
          hostPath:
            path: /var/log
```

## Quem usa

- **Rede:** o próprio plugin CNI e o kube-proxy.
- **Logs:** Fluent Bit, OpenTelemetry Collector.
- **Métricas:** node exporter.
- **Discos:** a parte do CSI que monta o volume.

> [!atencao] Ele multiplica
>
> Um agente de 200 MB em 50 máquinas são 10 GB. E, se todos chamam a mesma API ao mesmo tempo, são 50 clientes de uma vez.

> [!nao] Para a sua aplicação
>
> "Quero uma cópia em cada máquina" quase sempre quer dizer "quero espalhar". Para isso existe o [topology spread](/conceitos/topology-spread).
