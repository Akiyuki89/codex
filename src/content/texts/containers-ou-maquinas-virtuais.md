Os dois isolam aplicações. A diferença está em **onde** passa a linha que separa uma da outra.

```animacao
vm-ou-container
```

## Lado a lado

| | Máquina virtual | Container |
| --- | --- | --- |
| **Virtualiza** | O hardware | O sistema operacional |
| **Kernel** | Um para cada | O do host, para todos |
| **Início** | Segundos a minutos | Costuma ser menos de um segundo |
| **Tamanho** | Gigabytes | De poucos a centenas de megabytes |
| **Isolamento** | Mais forte | Bom, com o kernel em comum |
| **Outro sistema** | Sim | Só o do kernel do host |

## Quem cria as máquinas virtuais

O programa que divide o hardware é o **hypervisor**.

- **Tipo 1:** roda direto no hardware. É o dos datacenters: KVM, Hyper-V, VMware ESXi.
- **Tipo 2:** roda como um programa do seu sistema. É o do notebook: VirtualBox, VMware Workstation.

## Quando usar cada um

> [!sim] Container
>
> APIs, sites, workers, bancos de desenvolvimento, CI. Muitas aplicações do mesmo time, que confiam umas nas outras.

> [!sim] Máquina virtual
>
> Código de desconhecidos, outro sistema operacional, módulos de kernel próprios ou exigência de isolamento forte.

## Os dois juntos

Na nuvem, o comum é ter containers **dentro** de máquinas virtuais. A VM separa clientes; o container separa aplicações.

```fluxo
Servidor físico
Hypervisor
Máquina virtual
Docker
Containers
```

> [!atencao] E no Windows e no macOS?
>
> Um container Linux precisa de um kernel Linux. O Docker Desktop resolve isso com uma máquina virtual pequena, que fica escondida. No Windows, ela costuma ser o WSL 2.
