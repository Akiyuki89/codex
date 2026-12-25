> [!analogia]
>
> O **kubelet** é o encarregado da obra. Ele não decide o que construir: recebe a ordem da central, executa e liga a cada poucos segundos dizendo "tudo certo aqui".

```ramos
Um node
kubelet: recebe os pods e cuida deles
containerd: baixa a imagem e roda
Plugin de rede (CNI): dá um IP a cada pod
kube-proxy: leva o Service até o pod
```

## Como está a máquina?

```bash
kubectl get nodes -o wide
kubectl describe node NODE
```

O `describe` mostra as **conditions**:

| Condição | Saudável | Se mudar |
| --- | --- | --- |
| **Ready** | True | O kubelet parou de responder |
| **MemoryPressure** | False | Falta memória, e pods serão expulsos |
| **DiskPressure** | False | Disco cheio: imagens e logs |
| **PIDPressure** | False | Processos demais |

## Quanto cabe

```text
Capacity:     4 CPU, 16 GB     a máquina
Allocatable:  3,9 CPU, 14 GB   o que sobra para os pods
```

A diferença fica reservada para o sistema e o kubelet.

> [!atencao] O node sumiu. E os pods?
>
> O Kubernetes não troca na hora: pode ser só a rede. Depois de cerca de 50 segundos, ele marca `NotReady`. Por padrão, espera mais **5 minutos** antes de recriar os pods em outra máquina.
