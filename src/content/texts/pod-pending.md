```bash
kubectl describe pod POD | tail -5
```

```text
0/3 nodes are available: 1 node(s) had untolerated taint(s), 2 Insufficient cpu.
```

> [!analogia]
>
> É a corretora explicando: "vi três apartamentos: um não aceita inquilino, e nos outros dois **não cabe a sua geladeira**".

| Mensagem | Quer dizer | O que fazer |
| --- | --- | --- |
| **Insufficient cpu / memory** | As reservas já ocupam tudo | Diminuir o request, ou mais máquina |
| **untolerated taint** | A máquina é reservada | Toleration, se fizer sentido |
| **didn't match node affinity/selector** | Nenhuma tem essa etiqueta | Conferir a etiqueta dos nodes |
| **unbound immediate PersistentVolumeClaims** | O disco não ficou pronto | `describe pvc` |
| **volume node affinity conflict** | O disco está em outra zona | Máquina naquela zona |
| **Too many pods** | Limite de pods da máquina | Outra máquina, ou máquina maior |
| **didn't match pod topology spread** | A regra de espalhar não deixa | `ScheduleAnyway` |

## Quanto já está reservado

```bash
kubectl describe node NODE | grep -A8 "Allocated resources"
```

> [!atencao] CPU em 10% e "Insufficient cpu"
>
> Não é engano. O scheduler soma as **reservas**. Alguém reservou muito e usa pouco: compare com `kubectl top pods`.
