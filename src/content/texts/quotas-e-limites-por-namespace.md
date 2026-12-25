> [!analogia] O orçamento do time
>
> A **quota** é o orçamento do mês: a soma não pode passar. O **LimitRange** é a política de reembolso: almoço até R$ 60, e quem não disser o valor recebe R$ 40.

```yaml
apiVersion: v1
kind: ResourceQuota
metadata:
  name: orcamento
  namespace: loja
spec:
  hard:
    requests.cpu: "8"
    requests.memory: 16Gi
    limits.memory: 32Gi
    pods: "40"
    persistentvolumeclaims: "10"
---
apiVersion: v1
kind: LimitRange
metadata:
  name: padroes
  namespace: loja
spec:
  limits:
    - type: Container
      defaultRequest:        # quem não pediu
        cpu: 100m
        memory: 128Mi
      default:               # quem não limitou
        memory: 256Mi
      max:
        memory: 4Gi
```

## Use os dois juntos

Com uma quota de memória, **todo** pod precisa declarar memória. Quem esquecer é recusado. O LimitRange preenche por ele.

```bash
kubectl describe quota -n loja      # usado e máximo
```

> [!atencao] Sumiu sem erro
>
> O `kubectl apply` do Deployment funciona, e nenhum pod aparece. O motivo está no ReplicaSet:

```bash
kubectl describe rs -n loja | grep quota
```

> [!sim] Conte a folga do deploy
>
> No rolling update existem pods a mais. Uma quota justa demais trava a troca de versão.
