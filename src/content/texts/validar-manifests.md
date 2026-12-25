> [!analogia]
>
> É conferir o endereço **antes** de o caminhão sair.

## As cinco conferências

```fluxo
Gera o YAML final
Confere os campos
Confere as boas práticas
Confere as regras da empresa
Mostra o diff
```

```bash
kubectl kustomize k8s/overlays/producao > final.yaml     # ou helm template

kubeconform -strict -summary -kubernetes-version 1.37.0 \
  -ignore-missing-schemas final.yaml

kube-linter lint final.yaml

kubectl apply --dry-run=server -f final.yaml             # precisa de um cluster
kubectl diff -f final.yaml
```

| Ferramenta | Pega |
| --- | --- |
| **kubeconform** | Campo errado, tipo errado, API removida |
| **kube-linter** | Sem limite, sem probe, rodando como root |
| **conftest, kyverno** | As regras da sua empresa |
| **dry-run no servidor** | Tudo o que a admissão recusaria |

> [!atencao] CRDs
>
> O kubeconform não conhece `HTTPRoute` nem `ScaledObject` sozinho. Com `-ignore-missing-schemas`, ele **pula** esses. Aponte para um catálogo de schemas se eles importam.

> [!sim] Um cluster de verdade, dentro do CI
>
> Suba um `kind` no próprio job, instale o chart e espere ficar pronto. Leva cerca de um minuto e pega o que nenhum lint vê.
