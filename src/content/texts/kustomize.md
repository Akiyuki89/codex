> [!analogia] O papel vegetal
>
> A **base** é o desenho. O **overlay** é uma folha transparente por cima, só com as correções. O desenho original nunca é rabiscado.

```animacao
papel-vegetal
```

```arvore
k8s/
├── base/
│   ├── kustomization.yaml
│   ├── deployment.yaml
│   └── service.yaml
└── overlays/
    ├── staging/
    │   └── kustomization.yaml
    └── producao/
        ├── kustomization.yaml
        └── recursos.yaml
```

```yaml overlays/producao/kustomization.yaml
apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
namespace: producao
resources:
  - ../../base
labels:
  - pairs:
      ambiente: producao
images:
  - name: ghcr.io/loja/api
    newTag: 1.4.0
replicas:
  - name: api
    count: 5
configMapGenerator:
  - name: api-config
    literals:
      - LOG_LEVEL=warn
patches:
  - path: recursos.yaml
```

```bash
kubectl kustomize k8s/overlays/producao        # ver
kubectl diff -k k8s/overlays/producao          # comparar
kubectl apply -k k8s/overlays/producao         # aplicar
```

## Helm ou Kustomize?

| | Helm | Kustomize |
| --- | --- | --- |
| **Ideia** | Pacote com opções | Camadas de YAML |
| **Distribuir para outros** | Ótimo | Ruim |
| **Ler e revisar** | Mais difícil | Fácil |
| **Histórico e volta** | Tem | Não tem: é o Git |

> [!dominio]
>
> **Helm** para o que você instala dos outros. **Kustomize** para o que é seu. Dá para usar os dois.

> [!atencao] `commonLabels` está em desuso
>
> Ele mexe no **selector** do Deployment, que não pode mudar depois de criado, e o apply falha. Use `labels`, que por padrão deixa o selector em paz.
