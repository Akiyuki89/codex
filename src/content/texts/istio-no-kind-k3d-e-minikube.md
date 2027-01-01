> [!definicao]
>
> **kind**, **k3d** e **Minikube** criam um Kubernetes no seu computador. O Istio funciona nos três. Muda o que você precisa dizer na instalação e como chega ao app.

> [!analogia] Três barracas de acampar
>
> Uma arma sozinha, outra pede uma vareta a mais, e a terceira só abre do lado certo. Todas abrigam da chuva. O que estraga a noite é descobrir a vareta **depois** que escureceu.

```animacao
barracas-de-acampar-istio
```

## Qual usar

| | kind | k3d | Minikube |
| --- | --- | --- | --- |
| Por dentro | Kubernetes comum | k3s, versão enxuta | Kubernetes comum |
| Cria em | Uns 30 s | Uns 20 s | 1 a 2 min |
| Várias máquinas | Sim | Sim | Sim |
| Vem com | O mínimo | Traefik e balanceador | Painel e extras para ligar |
| Ajuste no Istio | Nenhum | `platform=k3d` | `platform=minikube`, com o driver do Docker |

O curso usa **kind**: menos ajustes e o mesmo Kubernetes de todo lugar.

## O ajuste, em uma linha

O agente CNI precisa saber em que pasta da máquina ficam os arquivos de rede. Cada distribuição guarda em um lugar:

```bash trecho
# k3d: crie sem o Traefik e informe a plataforma
k3d cluster create mesh --k3s-arg '--disable=traefik@server:*' -p '8080:80@loadbalancer'
istioctl install --set profile=ambient --set values.global.platform=k3d

# Minikube com o driver do Docker
minikube start --memory=6g --cpus=4
istioctl install --set profile=ambient --set values.global.platform=minikube
```

Veja o que essa opção muda, sem instalar:

```bash
for p in "" k3d minikube; do
  echo "${p:-padrão}:" $(istioctl manifest generate --set profile=ambient --set values.global.platform=$p |
    grep -A1 'hostPath:' | grep -oE 'path: .*(cni|netns).*' | sort -u)
done
```

```text saída
padrão: path: /etc/cni/net.d path: /opt/cni/bin path: /var/run/istio-cni path: /var/run/netns
k3d: path: /var/lib/rancher/k3s/agent/etc/cni/net.d path: /var/run/istio-cni path: /var/run/netns
minikube: path: /etc/cni/net.d path: /opt/cni/bin path: /var/run/docker/netns path: /var/run/istio-cni
```

São só pastas. Com a errada, o agente fica no ar, e nenhum pod entra no mesh.

## Chegar ao app

| Jeito | Onde |
| --- | --- |
| `kubectl port-forward` | Nos três, para testar |
| `minikube tunnel` | No Minikube, dá um IP ao LoadBalancer |
| `-p 8080:80@loadbalancer` | No k3d, na criação |
| `cloud-provider-kind` | No kind, um programa à parte que imita o balanceador da nuvem |

```ramos
O Gateway está com ADDRESS vazio?
É kind ou Minikube sem túnel -> Normal: não há quem dê o IP. Use port-forward
É k3d -> Confira se o Traefik foi desligado
É nuvem -> Falta permissão ou cota para criar o balanceador
```

## Mais de uma máquina

Para ver o ztunnel trabalhando **entre** máquinas, crie o kind com três:

```yaml cluster.yaml
kind: Cluster
apiVersion: kind.x-k8s.io/v1alpha4
name: mesh
nodes:
  - role: control-plane
  - role: worker
  - role: worker
```

Conte com 1 GB a mais por máquina.

> [!sim] Desempenho medido em notebook
>
> Os números de um cluster local servem para **comparar** duas configurações na mesma máquina. Não dizem quanto o sistema aguenta em produção.

> [!nao] Criar o cluster com pouca memória e culpar o Istio
>
> O Minikube nasce com cerca de 2 GB em muitas máquinas. O istiod sobe, o Bookinfo não, e os pods ficam em Pending. Reserve 4 GB, ou 6 GB com Prometheus e Kiali.

> [!atencao] Diga em que chão está pisando
>
> No kind, nada. No k3d e no Minikube, `values.global.platform`. No k3d, sem Traefik. Só foi executado aqui o kind; os comandos dos outros dois vêm da documentação do Istio.
