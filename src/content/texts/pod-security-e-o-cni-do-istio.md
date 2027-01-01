> [!definicao]
>
> O Kubernetes tem três níveis de rigor para pods: `privileged`, `baseline` e `restricted`. O desvio de tráfego do Istio, feito do jeito antigo, **não passa** nos dois últimos. O **agente CNI** faz o desvio pelo lado de fora e resolve o conflito.

> [!analogia] O chaveiro e os moradores
>
> Para instalar a fechadura nova, dá para entregar a **chave-mestra do prédio a cada morador**, por cinco minutos, todo dia. Ou contratar **um chaveiro**, que tem a chave-mestra e atende todos os apartamentos. O risco é o mesmo metal, em uma mão só.

```animacao
chaveiro-do-predio-istio
```

## Os três níveis

| Nível | Permite |
| --- | --- |
| `privileged` | Tudo; é para peças da plataforma |
| `baseline` | O comum; barra os poderes conhecidos por dar problema |
| `restricted` | O mínimo: sem root, sem capacidades, com seccomp |

Uma etiqueta no namespace liga a conferência.

## O jeito antigo, barrado

Este pod pede o que o `istio-init` pedia: mexer na rede com `NET_ADMIN` e `NET_RAW`.

```yaml antigo.yaml
apiVersion: v1
kind: Pod
metadata:
  name: antigo
  namespace: cofre
spec:
  initContainers:
    - name: istio-init
      image: istio/proxyv2:1.32.2
      securityContext:
        capabilities: { add: ["NET_ADMIN", "NET_RAW"] }
  containers:
    - { name: app, image: curlimages/curl:8.16.0, command: ["sleep", "600"] }
```

```bash
kubectl create namespace cofre
kubectl label namespace cofre pod-security.kubernetes.io/enforce=baseline
kubectl apply -f antigo.yaml
```

```text saída
Error from server (Forbidden): error when creating "antigo.yaml": pods "antigo" is forbidden: 
violates PodSecurity "baseline:latest": non-default capabilities (container "istio-init" must not 
include "NET_ADMIN", "NET_RAW" in securityContext.capabilities.add)
```

A recusa vem do Kubernetes, e com razão: quem tem `NET_ADMIN` muda a rede do pod inteiro.

## Com o agente CNI

No laboratório, o Istio já usa o agente. Vamos ao nível mais rigoroso, o `restricted`, com injeção ligada:

```bash
kubectl label namespace cofre istio-injection=enabled --overwrite
kubectl label namespace cofre pod-security.kubernetes.io/enforce=restricted --overwrite
```

```yaml novo.yaml
apiVersion: v1
kind: Pod
metadata:
  name: novo
  namespace: cofre
spec:
  securityContext:
    runAsNonRoot: true
    runAsUser: 1000
    seccompProfile: { type: RuntimeDefault }
  containers:
    - name: app
      image: curlimages/curl:8.16.0
      command: ["sleep", "600"]
      securityContext:
        allowPrivilegeEscalation: false
        capabilities: { drop: ["ALL"] }
```

```bash
kubectl apply -f novo.yaml
kubectl get pod novo -n cofre
```

```text saída
NAME   READY   STATUS    RESTARTS   AGE
novo   2/2     Running   0          25s
```

Dois contêineres prontos: o seu e o sidecar. Nenhum pediu poder especial:

```bash
kubectl get pod novo -n cofre -o json | jq -r '
  (.spec.initContainers + .spec.containers)[]
  | "\(.name): ganha \(.securityContext.capabilities.add // "nada")"'
```

```text saída
istio-validation: ganha nada
istio-proxy: ganha nada
app: ganha nada
```

O `istio-validation` só **confere** se o desvio foi feito. Se o agente CNI estiver fora do ar, ele falha de propósito, para o pod não rodar sem proteção.

## Onde foi parar o poder

```bash
kubectl get daemonset istio-cni-node -n istio-system -o json |
  jq -c '.spec.template.spec.containers[0].securityContext.capabilities.add'
```

```text no agente, um por máquina
["NET_ADMIN","NET_RAW","SYS_PTRACE","SYS_ADMIN","DAC_OVERRIDE"]
```

O poder não sumiu: mudou de mão. Antes ele estava em **cada pod**, ao alcance de quem publica programas. Agora está em um programa por máquina, no `istio-system`, cuidado pela equipe da plataforma. Esse namespace continua `privileged`.

```ramos
Preciso do CNI?
Modo ambient -> já vem, ele é obrigatório
Sidecar, namespaces sem rigor -> funciona sem, mas considere
Sidecar, com baseline ou restricted -> precisa
OpenShift -> precisa, e há um perfil próprio
```

Os detalhes da instalação estão em [O agente CNI do Istio](/conceitos/agente-cni-do-istio).

> [!nao] Baixar o rigor do namespace para o Istio caber
>
> Trocar `restricted` por `privileged` "só para o sidecar subir" libera **todo** pod daquele namespace, também o do atacante. Ligue o CNI e mantenha o rigor.

> [!atencao] Um chaveiro, em vez de mil chaves
>
> O desvio da rede pede NET_ADMIN. Com o agente CNI, o pedido sai dos pods e fica em um lugar só, e os seus namespaces podem usar o nível restricted.
