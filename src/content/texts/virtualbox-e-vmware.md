> [!definicao]
>
> **VirtualBox**, da Oracle, e **VMware Workstation Pro**, da Broadcom, são hipervisores do [tipo 2](/conceitos/o-que-e-uma-maquina-virtual): programas que você instala no seu sistema para criar e ligar máquinas virtuais. No Mac, a versão da VMware se chama **Fusion**.

> [!analogia] A ficha do marceneiro
>
> Você quer uma estante. Existem dois bons **marceneiros** no bairro. Com qualquer um, o que decide o resultado é a **ficha**: medidas, madeira, quantas portas, com ou sem chave. Se a ficha diz só “uma estante”, ela vem do jeito que o marceneiro costuma fazer. E, guardando a ficha, você encomenda outra **igual** no ano que vem.

```animacao
ficha-do-marceneiro-cy
```

## Qual escolher

| | VirtualBox | VMware Workstation Pro |
| --- | --- | --- |
| Preço | Pacote base livre, em GPLv3 | [Gratuito](https://knowledge.broadcom.com/external/article/368667/download-and-license-vmware-desktop-hyp.html) para uso pessoal, educacional e comercial |
| Baixar | Direto do site | Pede cadastro no portal da Broadcom |
| Anfitrião | Windows, Linux, macOS, Solaris | Windows e Linux (Fusion no macOS) |
| Linha de comando | `VBoxManage` | `vmrun` |
| Rede só entre VMs | *Internal Network* | *LAN segment* |

Atenção ao **Extension Pack** do VirtualBox: é um pacote à parte, com outra licença, gratuita só para uso pessoal, educacional ou avaliação. Em empresa, leia antes de instalar.

> [!atencao] O que testamos aqui
>
> Os comandos do `VBoxManage` foram executados no Ubuntu 26.04, com o VirtualBox 7.2.6 do repositório: criar, configurar, tirar snapshot e clonar. Não havia o módulo de núcleo dele no ambiente, então a máquina **não foi ligada** ali. As VMs ligadas deste módulo rodaram em QEMU/KVM. A parte do VMware vem da documentação oficial.

## Uma máquina de teste, em comandos

A janela faz o mesmo, mas o comando vira **receita**. Guarde em um arquivo e repita quando quiser:

```bash cria-alvo.sh
VBoxManage createvm --name alvo-treino --ostype Debian_64 --register
VBoxManage modifyvm alvo-treino --memory 1024 --cpus 1 \
  --nic1 intnet --intnet1 estudos \
  --clipboard-mode disabled --drag-and-drop disabled \
  --audio-driver none --usb-ohci off
VBoxManage createmedium disk --filename alvo.vdi --size 8192
VBoxManage storagectl alvo-treino --name SATA --add sata
VBoxManage storageattach alvo-treino --storagectl SATA --port 0 --device 0 --type hdd --medium alvo.vdi
```

Agora confira o que ficou, em vez de confiar na memória:

```text VBoxManage showvminfo alvo-treino (resumido)
Memory size:                 1024MB
Number of CPUs:              1
NIC 1:                       Attachment: Internal Network 'estudos'
NIC 2:                       disabled
Clipboard Mode:              disabled
Drag and drop Mode:          disabled
USB Device Filters:          <none>
Shared folders:              <none>
```

## O que cada opção fecha

| Opção | Sem ela |
| --- | --- |
| Rede interna | A placa nasce em NAT: a VM chega à internet **e à sua rede de casa** |
| Área de transferência desligada | O que você copia no anfitrião pode ser lido na VM |
| Sem arrastar e soltar | Um arquivo sai da VM sem você pensar |
| Sem pasta compartilhada | Um programa na VM escreve no seu disco |
| Sem USB | O pen drive de trabalho aparece dentro do teste |

Na janela do VirtualBox: Configurações → Geral → Avançado, Rede, USB e Pastas compartilhadas. No VMware: *VM → Settings*, nas abas *Hardware* e *Options → Guest Isolation*.

## Achar a máquina esquecida

Depois de meses, alguma VM ficou em ponte com a sua rede. Este laço lista a placa de cada uma:

```bash
VBoxManage list vms | cut -d'"' -f2 | while read -r m; do
  echo "$m: $(VBoxManage showvminfo "$m" --machinereadable | grep -E '^nic[0-9]+=' | grep -v none)"
done
```

```text
alvo-treino: nic1="intnet"
alvo-aula1: nic1="intnet"
```

Se aparecer `bridged` em uma máquina de teste, desligue e corrija.

- [ ] O instalador veio do site oficial, e o resumo SHA-256 foi conferido
- [ ] A versão é a atual da linha
- [ ] A configuração foi lida com `showvminfo`

> [!nao] Instalar os dois e ligar ao mesmo tempo
>
> Eles disputam os mesmos recursos da CPU. No Windows, o Hyper-V e o WSL também entram na conta, e a VM pode ficar lenta. Escolha um hipervisor por vez.

> [!atencao] A atualização do hipervisor não é cosmética
>
> A [versão 7.2.24](https://www.virtualbox.org/wiki/Changelog-7.2) do VirtualBox, de dezembro de 2026, traz só correções de segurança. A parede entre a VM e o seu computador é esse programa. Repare que a do nosso teste, do repositório, era mais antiga: antes de ligar um alvo, confira a versão que você tem.
