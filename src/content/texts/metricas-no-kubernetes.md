> [!analogia] O painel do carro
>
> O **metrics-server** é o velocímetro: só o agora. O **Prometheus** é a caixa-preta: guarda a viagem. Um não substitui o outro.

| Fonte | Responde |
| --- | --- |
| **metrics-server** | Quanto está usando agora? |
| **cAdvisor**, dentro do kubelet | Quanto cada container usou? |
| **node exporter** | Como está a máquina: disco, rede, CPU? |
| **kube-state-metrics** | Quantas réplicas faltam? Quem reiniciou? |
| **A sua aplicação** | Quantos pedidos, erros e em quanto tempo? |

```bash
kubectl top nodes
kubectl top pods -A --sort-by=memory
```

## O que pôr no painel

- **RED**, para cada serviço: requisições, erros e duração.
- **USE**, para cada máquina: uso, saturação e erros.

## Consultas prontas

```promql
# Reinícios na última hora
increase(kube_pod_container_status_restarts_total[1h]) > 0

# Réplicas faltando
kube_deployment_spec_replicas - kube_deployment_status_replicas_available > 0

# CPU freada pelo limite, em %
100 * rate(container_cpu_cfs_throttled_periods_total[5m])
    / rate(container_cpu_cfs_periods_total[5m])

# Memória perto do limite
container_memory_working_set_bytes{container!=""}
  / on(namespace, pod, container)
    kube_pod_container_resource_limits{resource="memory"} > 0.9
```

> [!atencao] Qual número de memória?
>
> Olhe o `working_set`. É ele que o Kubernetes usa para decidir despejar um pod. O `usage` inclui cache, e assusta à toa.

> [!nao] ID de usuário como label
>
> Cada valor vira uma série nova. Dez mil usuários, dez mil séries por métrica, e o Prometheus fica sem memória.
