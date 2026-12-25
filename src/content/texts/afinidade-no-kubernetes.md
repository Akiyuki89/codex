> [!analogia] Os lugares na festa
>
> **Afinidade:** "quero sentar perto da minha irmã". **Antiafinidade:** "não me ponha na mesa do meu ex". **Required:** senão, nem vou. **Preferred:** se der.

```yaml
affinity:
  nodeAffinity:
    requiredDuringSchedulingIgnoredDuringExecution:
      nodeSelectorTerms:
        - matchExpressions:
            - key: karpenter.sh/capacity-type
              operator: In
              values: [on-demand]
  podAntiAffinity:
    preferredDuringSchedulingIgnoredDuringExecution:
      - weight: 100
        podAffinityTerm:
          topologyKey: kubernetes.io/hostname      # "longe" = outra máquina
          labelSelector:
            matchLabels:
              app: api
```

O nome comprido se explica: a regra vale **na hora de agendar**, e é **ignorada depois**. Ninguém é expulso se a etiqueta mudar.

## O que é "perto"

| `topologyKey` | Perto quer dizer |
| --- | --- |
| `kubernetes.io/hostname` | Na mesma máquina |
| `topology.kubernetes.io/zone` | Na mesma zona |

> [!nao] Antiafinidade obrigatória com muitas réplicas
>
> "Nunca duas na mesma máquina", com 3 máquinas e 4 réplicas, deixa a quarta em `Pending` para sempre. E o rolling update, que precisa de uma a mais, **trava**.
