| Driver | O que faz | Use quando |
| --- | --- | --- |
| **`bridge`** | Rede virtual com NAT | Quase sempre |
| **`host`** | Usa a rede da máquina, sem isolar | Muitas portas, ou desempenho no limite |
| **`none`** | Só o `localhost` | Tarefa que não deve falar com ninguém |
| **`overlay`** | Uma rede que atravessa máquinas | Docker Swarm |
| **`macvlan`** | Um IP e um MAC na rede física | Sistemas antigos, monitoração de rede |
| **`ipvlan`** | Como o macvlan, com o MAC da máquina | Redes que barram MACs novos |

```bash
docker run --network host nginx:alpine    # já responde na porta 80 da máquina
docker run --rm --network none alpine sh  # nenhuma conexão
```

> [!atencao] Com `host`, o `-p` não vale
>
> Não há porta para mapear: o container **já está** na rede da máquina. Dois Nginx assim brigam pela porta 80.

> [!nao] `host` para "resolver" um problema de conexão
>
> Funciona, porque o `localhost` volta a ser a máquina. E, junto, vão embora o isolamento e a proteção das portas. Descubra a causa.

## Escolher a faixa de IP

```bash
docker network create --subnet 10.50.0.0/24 loja
```

O Docker usa faixas `172.16.0.0/12` e `192.168.0.0/16`. Se uma delas for a mesma da VPN da empresa, um dos dois para de funcionar. A solução definitiva é o `default-address-pools` do [daemon.json](/conceitos/daemon-json).

## Comandos

```bash
docker network ls
docker network inspect loja
docker network connect loja api      # com o container no ar
docker network disconnect loja api
docker network prune                 # as que ninguém usa
```
