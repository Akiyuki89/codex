> [!analogia] O painel de tomadas
>
> O Kubernetes não fabrica ventilador nem geladeira. Ele oferece **tomadas padrão**, e cada um pluga o seu.

| Tomada | Para quê | Quem pluga |
| --- | --- | --- |
| **CNI** | Rede | Cilium, Calico |
| **CSI** | Disco | EBS, Ceph |
| **CRI** | Rodar containers | containerd, CRI-O |
| **CRD e controller** | Tipos novos | cert-manager, Argo CD |
| **Admission** | Regras | Kyverno |
| **Device plugin, DRA** | GPU e placas | NVIDIA |
| **Scheduler framework** | Outra forma de escolher máquina | Kueue, Volcano |
| **Plugin do kubectl** | Comandos seus | Krew |

## Plugin do kubectl

Qualquer executável chamado `kubectl-algo` no `PATH` vira `kubectl algo`:

```bash
kubectl krew install ctx ns neat tree
kubectl tree deployment api        # quem é dono de quem
kubectl neat get deploy api -o yaml   # sem os campos gerados
```

## Isolamento mais forte

```yaml
apiVersion: node.k8s.io/v1
kind: RuntimeClass
metadata:
  name: gvisor
handler: runsc
```

No pod, `runtimeClassName: gvisor`. Útil para rodar código que não é seu. A máquina precisa ter o runtime instalado.

> [!dominio]
>
> Todo complemento vira uma peça a mais para atualizar. A pergunta não é "dá para instalar?", e sim "**quem cuida disso** daqui a um ano?".
