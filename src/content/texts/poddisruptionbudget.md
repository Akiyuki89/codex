> [!analogia] A escala de folgas
>
> "Pode tirar folga, desde que fiquem **dois** no balcão." Isso organiza as folgas. Não impede ninguém de ficar doente.

```yaml
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: api
  namespace: loja
spec:
  maxUnavailable: 1
  unhealthyPodEvictionPolicy: AlwaysAllow
  selector:
    matchLabels:
      app: api
```

`AlwaysAllow` deixa sair quem já está quebrado. Sem isso, um pod doente pode travar a manutenção do cluster inteiro.

## Vale para quê?

| Situação | O PDB segura? |
| --- | --- |
| `kubectl drain`, atualização dos nodes | Sim |
| Autoscaler removendo máquina | Sim |
| Máquina que pegou fogo | Não |
| Falta de memória | Não |
| Rolling update | Não: quem manda é o `maxUnavailable` do Deployment |

## Os que travam tudo

- 1 réplica com `minAvailable: 1`.
- 3 réplicas com `minAvailable: 3`, ou `100%`.
- `maxUnavailable: 0`.

```bash
kubectl get pdb -A     # ALLOWED DISRUPTIONS em 0 merece atenção
```

> [!dominio]
>
> PDB só faz sentido com **duas réplicas ou mais**. Com uma, não há orçamento nenhum para gastar.
