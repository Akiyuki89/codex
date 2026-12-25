> [!definicao]
>
> Uma **máquina virtual (VM)** é um computador simulado por software, com o próprio kernel e o próprio sistema. Quem cria e divide o hardware é o **hypervisor**.

O kernel Linux já tem um hypervisor embutido, o **KVM**. Boa parte da nuvem pública roda sobre ele.

- **KVM:** a parte do kernel. Usa os recursos de virtualização do processador.
- **QEMU:** simula o resto da máquina: disco, placa de rede e vídeo.
- **libvirt:** administra as VMs. O comando é o `virsh`.

```fluxo
Hardware: precisa de Intel VT-x ou AMD-V
Linux com KVM: o host
QEMU: um processo para cada VM
Kernel da VM: independente do host
Aplicações da VM
```

Para o host, cada VM é só um **processo**. Aparece no `ps` e no `top` como qualquer outro.

## Dá para usar aqui?

```bash
lscpu | grep Virtualization   # VT-x ou AMD-V
ls -l /dev/kvm                # existe se o KVM está ativo
```

## Criar uma VM

```bash
sudo apt install qemu-system-x86 libvirt-daemon-system virtinst

sudo virt-install --name lab --memory 2048 --vcpus 2 \
  --disk size=20 --cdrom ~/ubuntu-26.04-server.iso \
  --osinfo detect=on,require=off

virsh list --all                       # todas as VMs
virsh start lab                        # liga
virsh snapshot-create-as lab limpo     # guarda o estado
virsh snapshot-revert lab limpo        # volta a ele
```

> [!sim] O melhor laboratório de Linux
>
> Tire um snapshot, quebre o que quiser e volte ao começo em segundos. É assim que se treina firewall, `fstab` e recuperação sem medo.

## Quando usar VM

- **Isolamento forte:** clientes diferentes ou código em que você não confia.
- **Outro sistema:** Windows, BSD ou outro kernel.
- **Kernel próprio:** módulos e parâmetros diferentes dos do host.

> [!atencao] Snapshot não é backup
>
> Ele costuma ficar no mesmo disco da VM. Se o disco morre, vão os dois. E, com a VM ligada, um banco de dados pode ficar em estado inconsistente se o snapshot não for coordenado com ele.
