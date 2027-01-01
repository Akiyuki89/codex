> [!definicao]
>
> Instalar o ambient é usar o **perfil `ambient`**. Ele coloca três peças no cluster: o istiod, o agente CNI e o ztunnel. O waypoint fica para depois, onde precisar.

> [!analogia] Obra na portaria
>
> Dá para trocar a portaria inteira do prédio **sem entrar em nenhum apartamento**. Os moradores percebem quando recebem o aviso "a partir de segunda, este andar usa a entrada nova". Até lá, tudo igual.

```animacao
obra-na-portaria-istio
```

## Antes: a rede aceita?

```ramos
Qual é a rede do cluster?
kindnet, Calico ou a da nuvem -> Costuma funcionar direto
Cilium -> Precisa de cni.exclusive=false e sem bpf.masquerade
k3d, k3s, MicroK8s, Minikube, GKE, OpenShift -> Informe a plataforma na instalação
Há NetworkPolicy que nega por padrão -> Libere a porta 15008 e as sondas antes
```

E um aviso sobre o que o ambient **não** cobre: pods que usam a rede da própria máquina (`hostNetwork`) e máquinas virtuais ficam de fora.

## Instale

```bash
istioctl experimental precheck
istioctl install --set profile=ambient -y
```

```text saída
✔ No issues found when checking the cluster. Istio is safe to install or upgrade!
  To get started, check out https://istio.io/latest/docs/setup/getting-started/.
✔ Istio core installed ⛵️
✔ Istiod installed 🧠
✔ CNI installed 🪢
✔ Ztunnel installed 🔒
✔ Installation complete. The ambient profile has been installed successfully, enjoy Istio without sidecars!
```

Com Helm, são os quatro pacotes do [artigo sobre as formas de instalar](/conceitos/istioctl-helm-ou-sail-operator), com `profile=ambient` em cada um.

## Os tipos da Gateway API

São exigidos para criar waypoints:

```bash
kubectl get crd gateways.gateway.networking.k8s.io ||
  kubectl apply --server-side -f https://github.com/kubernetes-sigs/gateway-api/releases/download/v1.7.0/standard-install.yaml
```

```text saída
NAME                                 SCOPE        VERSIONS              CREATED AT
gateways.gateway.networking.k8s.io   Namespaced   v1(storage),v1beta1   2026-12-31T16:05:08Z
```

## Confira as três peças

```bash
kubectl get pods -n istio-system
```

```text saída
NAME                      READY   STATUS    RESTARTS   AGE
istio-cni-node-xdd5s      1/1     Running   0          14s
istiod-7dbb79dcbc-mnjp6   1/1     Running   0          14s
ztunnel-bvc89             1/1     Running   0          2s
```

| Peça | Tipo | Quantas |
| --- | --- | --- |
| **istiod** | Deployment | Uma ou mais |
| **istio-cni-node** | DaemonSet | Uma por máquina |
| **ztunnel** | DaemonSet | Uma por máquina |

Se há três máquinas e só dois ztunnels prontos, os pods da terceira ficarão sem o mesh. Procure por reservas de memória que não cabem ou por restrições (*taints*) nas máquinas.

**A ordem que funciona**

```fluxo
Conferir a rede e as políticas
Instalar o perfil ambient
Ver um CNI e um ztunnel por máquina
Ligar um namespace sem importância
Só então os outros
```

## Convive com sidecar

Este mesmo istiod atende namespaces com `istio-injection=enabled`. Quem já tem sidecar pode acrescentar as peças do ambient e migrar aos poucos, como mostra [Migrar de sidecar para ambient](/conceitos/migrar-de-sidecar-para-ambient).

> [!nao] Instalar com o perfil default e pôr a etiqueta do ambient
>
> A etiqueta é aceita, e nada acontece: não há ztunnel nem agente para obedecer. Confira se os dois DaemonSets existem antes de culpar a etiqueta.

> [!atencao] Obra feita, ninguém incomodado
>
> `--set profile=ambient`, os tipos da Gateway API e um olhar nas três peças. Nenhum programa muda até você ligar um namespace.
