> [!analogia] O jardineiro
>
> Ele tem a planta do jardim (**o Git**). Todo dia compara: falta uma roseira, planta; cresceu mato, arranca. Se alguém mudar um vaso de lugar, **ele põe de volta**.

```animacao
jardineiro-do-git
```

| | Argo CD | Flux |
| --- | --- | --- |
| **Interface** | Uma tela completa | Terminal |
| **Peça central** | `Application` | `GitRepository`, `Kustomization`, `HelmRelease` |
| **Muitos clusters** | Um painel central | Um agente em cada |
| **Bom para** | Muitos times olhando | Quem quer pouco, e tudo em YAML |

## Argo CD

```yaml
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: loja
  namespace: argocd
spec:
  project: default
  source:
    repoURL: https://github.com/loja/infra
    targetRevision: main
    path: k8s/overlays/producao
  destination:
    server: https://kubernetes.default.svc
    namespace: loja
  syncPolicy:
    automated:
      prune: true            # saiu do Git, sai do cluster
      selfHeal: true         # mudou à mão, volta
```

## Flux

```yaml
apiVersion: source.toolkit.fluxcd.io/v1
kind: GitRepository
metadata:
  name: infra
  namespace: flux-system
spec:
  interval: 1m
  url: https://github.com/loja/infra
  ref: { branch: main }
---
apiVersion: kustomize.toolkit.fluxcd.io/v1
kind: Kustomization
metadata:
  name: loja
  namespace: flux-system
spec:
  interval: 10m
  sourceRef: { kind: GitRepository, name: infra }
  path: ./k8s/overlays/producao
  prune: true
  wait: true
```

> [!atencao] O HPA e o jardineiro brigando
>
> O HPA põe 8 réplicas, o Git diz 3, e o selfHeal volta para 3. Tire `replicas` do manifest, ou ignore o campo em `ignoreDifferences`.

> [!nao] `prune` ligado sem ninguém entender
>
> Mudar **parte** dos arquivos de lugar pode **apagar** o que eles criavam, inclusive volumes. Se a pasta inteira some, o Argo CD para e avisa, em vez de apagar. Comece com a poda desligada e olhe o que seria removido.
