Saber o papel de cada arquivo evita quebrar a conexão do servidor sem querer.

| Arquivo | Para que serve |
| --- | --- |
| `/etc/hosts` | Nomes resolvidos na própria máquina, antes do DNS |
| `/etc/resolv.conf` | Servidores DNS. Costuma ser gerado por outro programa |
| `/etc/hostname` | Nome da máquina, lido na inicialização |
| `/etc/netplan/` | Configuração de rede no Ubuntu, em YAML |
| `/etc/network/interfaces` | Formato clássico do Debian |
| `/etc/NetworkManager/` | Configuração no Fedora, no RHEL e em desktops |

## /etc/hosts no desenvolvimento

```text /etc/hosts
127.0.0.1   localhost
127.0.0.1   app.local api.local
```

Uma linha basta para testar nomes na sua máquina. Só não esqueça de tirá-la depois: uma linha antiga ali é um clássico do "só funciona no meu computador".

## Nome da máquina

```bash
hostnamectl                          # mostra
sudo hostnamectl set-hostname web-01 # muda agora e no próximo boot
```

## IP fixo com Netplan

```yaml /etc/netplan/60-rede.yaml
network:
  version: 2
  ethernets:
    enp3s0:
      dhcp4: false
      addresses: [192.168.1.50/24]
      routes:
        - to: default
          via: 192.168.1.1
      nameservers:
        addresses: [1.1.1.1, 8.8.8.8]
```

```bash
sudo chmod 600 /etc/netplan/60-rede.yaml
sudo netplan try      # aplica e desfaz sozinho se você não confirmar
```

> [!sim] try em vez de apply
>
> O `netplan apply` aplica na hora. Se houver um erro e você estiver por SSH, perdeu o acesso. O `try` volta atrás em 120 segundos sem confirmação.

> [!atencao] Na nuvem, não fixe o IP na máquina
>
> O provedor entrega o endereço por DHCP. Para um IP estável, reserve-o no painel ou no Terraform.

> [!nao] Editar o /etc/resolv.conf à mão
>
> Se ele é um link simbólico, outro programa o controla, e sua mudança será desfeita. Confira com `ls -l /etc/resolv.conf` e configure o DNS no Netplan ou no NetworkManager.
