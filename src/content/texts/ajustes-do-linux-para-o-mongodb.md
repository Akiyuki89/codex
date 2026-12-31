> [!definicao]
>
> São **configurações do sistema** que ajudam o banco a usar bem o disco e a memória. O próprio MongoDB confere as principais quando sobe e reclama do que falta.

> [!analogia] Piso da oficina
>
> O torno é ótimo. Mas, se o chão balança, a peça sai torta. Antes de culpar o torno, **nivele o piso**. É serviço de uma tarde, feito uma vez.

```animacao
piso-da-oficina-mongodb
```

## A lista vem pronta

```bash avisos.sh
docker run -d --name banco mongo:8 > /dev/null
until docker exec banco mongosh --quiet --eval 1 > /dev/null 2>&1; do sleep 0.5; done
docker logs banco 2>&1 | grep '"startupWarnings"' | jq -r '.msg' | sort -u | cut -c1-110
```

```bash
bash avisos.sh
```

```text saída
Access control is not enabled for the database. Read and write access to data and configuration is unrestricte
For customers running the current memory allocator, we suggest changing the contents of the following sysfsFil
Using the XFS filesystem is strongly recommended with the WiredTiger storage engine. See http://dochub.mongodb
We suggest setting swappiness to 0 or 1, as swapping can cause performance problems.
We suggest setting the contents of sysfsFile to 0.
```

Em um servidor instalado pelo pacote, eles também aparecem ao abrir o `mongosh`. Resolva cada um, reinicie e veja a lista encolher.

## Os que importam

| Ajuste | Recomendado | Por quê |
| --- | --- | --- |
| Sistema de arquivos | XFS | O ext4 pode travar por instantes nos checkpoints |
| `vm.swappiness` | 0 ou 1 | Memória jogada no disco deixa tudo lento |
| `vm.max_map_count` | O valor alto que o pacote já põe | Muitas conexões precisam dele |
| Arquivos abertos (`ulimit -n`) | 64000 | Cada coleção, índice e conexão conta |
| Opção de montagem | `noatime` | Não grava a hora a cada leitura |

```bash trecho
echo "vm.swappiness = 1" | sudo tee /etc/sysctl.d/99-mongodb.conf
sudo sysctl --system
```

Com o pacote oficial e o systemd, os arquivos abertos já vêm certos.

## A que mudou de lado

Durante anos, todo guia mandou **desligar** as *Transparent Hugepages*. A partir do MongoDB **8.0**, a documentação manda **ligar**, porque a memória passou a ser cuidada de outro jeito.

```ramos
Transparent Hugepages
MongoDB 7 ou menos -> Desligadas
MongoDB 8 ou mais, em x86 ou ARM -> Ligadas
Um guia de 2020 mandou desligar -> Confira a data do guia e a sua versão
```

## Também ajuda

- O banco em uma **máquina só dele**.
- Relógios certos, com `chrony`. Horas diferentes confundem a réplica e os logs.
- Disco SSD. Na nuvem, olhe quantas **operações por segundo** ele permite, e não só o tamanho.

> [!nao] Copiar quarenta linhas de um blog
>
> Cada ajuste que você não entende é um mistério para quem vier depois. Resolva os avisos do próprio banco, e pare aí.

> [!atencao] Em contêiner
>
> `swappiness`, `max_map_count` e as páginas grandes são da **máquina**, e não do contêiner. Mude no servidor que hospeda o Docker.
