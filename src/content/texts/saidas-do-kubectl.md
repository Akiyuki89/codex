| Saída | Para quê |
| --- | --- |
| `-o wide` | Ver o node e o IP |
| `-o yaml` | O objeto inteiro |
| `-o name` | Encadear com outro comando |
| `-o jsonpath` | Um valor |
| `-o custom-columns` | A sua tabela |

## Um valor

```bash
kubectl get deploy api -o jsonpath='{.spec.template.spec.containers[0].image}'
kubectl get pod POD -o jsonpath='{.status.containerStatuses[0].lastState.terminated.reason}'
```

## Uma tabela

```bash
kubectl get pods -A -o custom-columns=\
NS:.metadata.namespace,POD:.metadata.name,NODE:.spec.nodeName,IMAGEM:.spec.containers[*].image
```

## Filtrar e ordenar

```bash
kubectl get pods -A --field-selector status.phase!=Running
kubectl get pods -A --field-selector spec.nodeName=NODE
kubectl get pods --sort-by='.status.containerStatuses[0].restartCount'
kubectl get pods -o json | jq -r '.items[] | select(.spec.containers[].resources.limits == null) | .metadata.name'
```

A última encontra pods sem limite de recursos.

> [!atencao] `status.phase!=Running` não pega tudo
>
> Um pod em `CrashLoopBackOff` tem a fase `Running`. Para achar quem está sofrendo, ordene pelos **reinícios**.

> [!nao] `kubectl get pods | grep | awk`
>
> A tabela é feita para gente e muda entre versões. Em script, peça `jsonpath` ou `json`.
