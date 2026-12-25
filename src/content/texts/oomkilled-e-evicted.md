> [!analogia] O elevador
>
> **OOMKilled:** você entrou com mais peso do que o **seu** bilhete permite. **Evicted:** o elevador apitou, e pediram que alguém descesse, começando por quem **não tinha bilhete**.

```bash
kubectl get pod POD -o jsonpath='{.status.containerStatuses[0].lastState.terminated.reason}'
kubectl get pods -A --field-selector status.phase=Failed
kubectl describe node NODE | grep -A8 Conditions
```

## OOMKilled

| O gráfico de memória | Quer dizer | Faça |
| --- | --- | --- |
| Sobe e estabiliza acima do limite | O limite é pequeno | Aumente |
| Sobe sempre, em linha reta | Vazamento | Conserte. Mais memória só adia |
| Um pico | Um pedido pesado | Processe em partes |

> [!atencao] Node.js
>
> Sem ajuste, o Node pode decidir usar mais do que o container tem. Ponha `NODE_OPTIONS=--max-old-space-size=384` para um limite de 512Mi. Assim o erro aparece **no log**, em vez de o processo só sumir.

## Evicted

A máquina passou do limite de memória ou de disco, e o kubelet escolheu quem sai. Primeiro vão os que passaram da própria reserva, do menos para o mais prioritário.

- **`MemoryPressure`:** gente demais sem `request`. Declare.
- **`DiskPressure`:** logs, imagens ou `emptyDir`. Limite:

```yaml
resources:
  requests: { ephemeral-storage: 500Mi }
  limits: { ephemeral-storage: 2Gi }
```

> [!sim] Limpar os que ficaram na lista
>
> Pods despejados continuam aparecendo, só como registro:

```bash
kubectl delete pods -n loja --field-selector status.phase=Failed
```
