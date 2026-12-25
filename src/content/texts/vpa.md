> [!analogia] O alfaiate
>
> O **HPA** chama mais gente. O **VPA** ajusta a roupa de quem já está lá. No modo `Off`, ele só tira as medidas e entrega o papel.

```yaml
apiVersion: autoscaling.k8s.io/v1
kind: VerticalPodAutoscaler
metadata:
  name: api
  namespace: loja
spec:
  targetRef: { apiVersion: apps/v1, kind: Deployment, name: api }
  updatePolicy:
    updateMode: "Off"          # só recomenda
```

```bash
kubectl describe vpa api -n loja
```

```text
Lower Bound:  cpu: 80m    memory: 210Mi
Target:       cpu: 140m   memory: 320Mi
Upper Bound:  cpu: 600m   memory: 700Mi
```

Leia o **Target** e ajuste o seu manifest, com calma.

## Os modos

| Modo | Faz |
| --- | --- |
| **Off** | Só recomenda |
| **Initial** | Aplica quando o pod nasce |
| **Recreate** | Recria o pod para aplicar |
| **InPlaceOrRecreate** | Tenta mudar com o pod no ar. Se não der, recria |

> [!nao] VPA e HPA, os dois em CPU
>
> O VPA aumenta a reserva, a porcentagem cai, o HPA tira réplicas, o uso sobe, o VPA aumenta de novo. Combine **HPA em requisições** com VPA em memória, ou use só um.

> [!sim] O maior desperdício do cluster
>
> Quase sempre é request chutado para cima "por garantia". Uma semana de VPA em `Off` mostra quanto.
