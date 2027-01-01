> [!definicao]
>
> Para aprender Istio, você precisa de um **cluster Kubernetes**. O **kind** ("Kubernetes in Docker") cria um no seu computador, sem conta em nuvem e sem custo.

> [!analogia] A cozinha de brinquedo
>
> Dá para ensaiar a receita inteira em um fogãozinho de brinquedo: mesmas panelas, mesma ordem, e se queimar ninguém fica sem jantar. No fim, você **guarda tudo na caixa** e a cozinha de verdade nem ficou sabendo.

```animacao
cozinha-de-brinquedo-istio
```

## O que ter na máquina

| Ferramenta | Para que serve | Como conferir |
| --- | --- | --- |
| **Docker** | Roda o contêiner que será o cluster | `docker version` |
| **kubectl** | Conversa com o cluster | `kubectl version --client` |
| **kind** | Cria e apaga clusters | `kind version` |

No Windows, use o Docker Desktop com o WSL 2 e faça tudo dentro do terminal do Linux. As instruções de cada sistema estão em `kind.sigs.k8s.io`.

## Descreva o cluster

```yaml cluster.yaml
kind: Cluster
apiVersion: kind.x-k8s.io/v1alpha4
name: mesh
nodes:
  - role: control-plane
```

Um **nó** é uma máquina do cluster. Aqui há um só, que faz o papel de chefe e de trabalhador.

## Crie

```bash
kind create cluster --config cluster.yaml
```

```text saída
Creating cluster "mesh" ...
 ✓ Preparing nodes 📦 
 ✓ Writing configuration 📜
 ✓ Starting control-plane 🕹️
 ✓ Installing CNI 🔌
 ✓ Installing StorageClass 💾
Set kubectl context to "kind-mesh"
```

Na primeira vez ele baixa uma imagem de algumas centenas de megabytes. Depois, leva menos de um minuto.

## Veja o que você ganhou

```bash
kubectl get nodes
kubectl get pods --all-namespaces
```

```text saída
NAME                 STATUS   ROLES           AGE   VERSION
mesh-control-plane   Ready    control-plane   32s   v1.37.0

NAMESPACE            NAME                                         READY   STATUS    RESTARTS   AGE
kube-system          coredns-559f6c778d-cd5nz                     1/1     Running   0          21s
kube-system          coredns-559f6c778d-hsj7w                     1/1     Running   0          21s
kube-system          etcd-mesh-control-plane                      1/1     Running   0          30s
kube-system          kindnet-gkdjs                                1/1     Running   0          21s
kube-system          kube-apiserver-mesh-control-plane            1/1     Running   0          30s
kube-system          kube-controller-manager-mesh-control-plane   1/1     Running   0          30s
kube-system          kube-proxy-hggf7                             1/1     Running   0          21s
kube-system          kube-scheduler-mesh-control-plane            1/1     Running   0          30s
local-path-storage   local-path-provisioner-75f7fc7dc5-dglv8      1/1     Running   0          21s
```

O namespace `kube-system` guarda as peças do próprio Kubernetes. Ainda não há nada seu.

## Quanta memória?

| O que roda | Memória do cluster, por volta de |
| --- | --- |
| Só o Kubernetes | 700 MB |
| Mais o Istio | 1 GB |
| Mais o Bookinfo, o Prometheus e o Kiali | 3 GB |

No Docker Desktop, ajuste em **Settings → Resources**. No Linux, o limite é a memória livre.

## Confira com quem está falando

Se você já usa outro cluster, este passo evita acidentes:

```bash trecho
kubectl config current-context      # deve responder kind-mesh
kubectl config use-context kind-mesh
```

```ramos
Em qual contexto estou?
kind-mesh -> Pode mexer à vontade
Outro nome -> Pare e troque antes de instalar qualquer coisa
```

## Apagar tudo

```bash
kind delete cluster --name mesh
```

```text saída
Deleting cluster "mesh" ...
Deleted nodes: ["mesh-control-plane"]
```

Vão embora o cluster, o Istio e os aplicativos. Só as imagens baixadas continuam no Docker, para a próxima vez ser rápida. Se for seguir o curso agora, crie de novo.

> [!nao] Fechar o notebook e achar que quebrou
>
> Depois de reiniciar o computador, o contêiner do cluster pode estar parado. `docker start mesh-control-plane` o acorda, e os pods voltam em um ou dois minutos.

> [!atencao] Errar custa um comando
>
> Com Docker, kubectl e kind, um arquivo de quatro linhas vira um cluster. Confira o contexto antes de instalar e apague sem medo: refazer leva menos de um minuto.
