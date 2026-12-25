> [!analogia]
>
> O Kubernetes é o projeto elétrico: "todo cômodo tem tomada". O CNI é o **eletricista** que passa os fios. Cada um trabalha de um jeito, e alguns também instalam o disjuntor.

| Plugin | Forte em | NetworkPolicy |
| --- | --- | --- |
| **Cilium** | eBPF, visão do tráfego, regras de HTTP | Sim, e mais |
| **Calico** | Maturidade, BGP, datacenter próprio | Sim, e mais |
| **AWS VPC CNI** | Cada pod com IP da VPC | Sim, se você ligar |
| **Flannel** | Ser simples | Não |

## Sem CNI

Em um cluster recém-criado com `kubeadm`, os nodes ficam `NotReady` e o CoreDNS em `Pending`. Não é defeito: falta o eletricista.

## Como escolher

- **Nuvem gerenciada:** o padrão do provedor.
- **Precisa ver e controlar o tráfego a fundo:** Cilium.
- **Servidores próprios, com roteadores BGP:** Calico ou Cilium.
- **Laboratório:** o que vier.

> [!atencao] Trocar depois dói
>
> O CNI está embaixo de tudo. Trocar em um cluster vivo costuma ser migrar para um cluster novo. Decida no começo.

> [!nao] Confiar na NetworkPolicy sem testar
>
> Em um plugin que não a aplica, o objeto é criado, **ninguém reclama**, e nada é bloqueado.
