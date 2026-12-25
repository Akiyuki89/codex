O kernel pode mudar em funcionamento de duas formas: carregando **módulos** e ajustando **parâmetros**.

## Módulos — peças que entram e saem

Um módulo é um pedaço do kernel carregado quando é preciso, em geral um driver ou um filesystem.

```bash
lsmod                        # carregados agora
modinfo wireguard            # o que é e quais opções aceita
sudo modprobe wireguard      # carrega, com as dependências
sudo modprobe -r wireguard   # remove
```

Para carregar sempre no boot, escreva o nome em `/etc/modules-load.d/app.conf`. Quase nunca é preciso: o sistema detecta o hardware e carrega sozinho.

> [!nao] Módulo de origem desconhecida
>
> Ele roda **dentro** do kernel, com poder total. Um módulo ruim trava a máquina. Um malicioso não aparece em lugar nenhum.

## sysctl — os botões do kernel

```bash
sysctl vm.swappiness                      # lê
sudo sysctl -w net.core.somaxconn=4096    # muda até reiniciar
```

São os mesmos valores que aparecem em `/proc/sys`: `vm.swappiness` é o arquivo `/proc/sys/vm/swappiness`.

Para manter, crie um arquivo:

```text /etc/sysctl.d/90-app.conf
net.core.somaxconn = 4096
vm.swappiness = 10
```

```bash
sudo sysctl --system    # aplica todos os arquivos
```

Os arquivos são lidos em ordem alfabética, e o último vence. Nas distribuições recentes, o antigo `/etc/sysctl.conf` pode nem existir. Prefira sempre a pasta.

## Alguns que você vai encontrar

| Parâmetro | O que controla |
| --- | --- |
| `net.ipv4.ip_forward` | Deixa a máquina repassar pacotes. O Docker precisa dele |
| `net.core.somaxconn` | Limite da fila de conexões à espera de aceite |
| `vm.swappiness` | Quanto o kernel prefere usar a swap |
| `vm.max_map_count` | O Elasticsearch e o OpenSearch exigem um valor alto |
| `fs.inotify.max_user_watches` | Arquivos vigiados. É o erro `ENOSPC` do servidor de desenvolvimento |

> [!nao] A lista mágica de tuning
>
> Os padrões do kernel atual já são bons. Um blog de 2012 com 40 parâmetros resolvia o problema **daquele** servidor. Mude um por vez, com uma medição antes e outra depois.
