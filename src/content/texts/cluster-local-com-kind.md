> [!analogia] O simulador de voo
>
> Ninguém aprende a pilotar no avião cheio. O cluster local é o simulador: derrube à vontade.

## Criar e apagar

Instale o [kubectl](https://kubernetes.io/docs/tasks/tools/) e o [kind](https://kind.sigs.k8s.io/). Depois:

```bash
kind create cluster --name lab
kubectl get nodes
kind delete cluster --name lab     # apaga tudo do laboratório
```

Para ver os pods se espalhando, peça mais máquinas:

```yaml kind.yaml
kind: Cluster
apiVersion: kind.x-k8s.io/v1alpha4
nodes:
  - role: control-plane
  - role: worker
  - role: worker
```

```bash
kind create cluster --name lab --config kind.yaml
```

> [!atencao] `ImagePullBackOff` com a sua própria imagem
>
> O cluster não enxerga as imagens do seu Docker. Envie com `kind load docker-image minha-api:1.0 --name lab`, e use uma tag que **não** seja `latest`.

## Qual ferramenta?

| Ferramenta | Boa para |
| --- | --- |
| **kind** | Aprender e testar no CI. Vários nodes |
| **minikube** | Iniciantes. Traz complementos prontos |
| **k3d** | Subir rápido, com pouca memória |
| **Docker Desktop** | Quem já usa. Liga com um clique |
| **K3s** | Um servidor pequeno de verdade, ou edge |

> [!sim] Versões
>
> O `kubectl` funciona com clusters de **uma versão a mais ou a menos** que a dele. Confira com `kubectl version`.
