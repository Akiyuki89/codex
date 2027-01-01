> [!definicao]
>
> Vamos montar um cluster completo: **três principais**, que dividem os dados, e **três réplicas**, uma para cada um. Aqui, tudo na mesma máquina, em portas diferentes. Serve para estudar; em produção, cada nó vai para uma máquina.

> [!analogia] Três balcões, três ajudantes
>
> O Beto monta **três balcões** e põe ao lado de cada um **um ajudante copiando**. Com um balcão só, não há divisão. Com dois, se um sumir, o que sobrou não sabe se foi ele ou o outro que se perdeu: **não há maioria**. Com três, dois confirmam: "**foi ele**".

```animacao
tres-balcoes-tres-ajudantes-redis
```

## Passo 1: ligar seis Redis

```bash
for p in 7001 7002 7003 7004 7005 7006; do
  mkdir -p no$p
  redis-server --port $p --dir no$p --cluster-enabled yes \
    --cluster-node-timeout 5000 --daemonize yes > /dev/null
done
sleep 0.5
redis-cli -p 7001 CLUSTER INFO | head -3
```

```text saída
cluster_state:fail
cluster_slots_assigned:0
cluster_slots_ok:0
```

`cluster_state:fail`, com zero gavetas: cada um está sozinho e ninguém cuida de nada. É o esperado.

## Passo 2: juntar

```bash
redis-cli --cluster create \
  127.0.0.1:7001 127.0.0.1:7002 127.0.0.1:7003 \
  127.0.0.1:7004 127.0.0.1:7005 127.0.0.1:7006 \
  --cluster-replicas 1 --cluster-yes | grep -E '^(Master|Adding|\[OK)'
```

```text saída
Master[0] -> Slots 0 - 5460
Master[1] -> Slots 5461 - 10922
Master[2] -> Slots 10923 - 16383
Adding replica 127.0.0.1:7005 to 127.0.0.1:7001
Adding replica 127.0.0.1:7006 to 127.0.0.1:7002
Adding replica 127.0.0.1:7004 to 127.0.0.1:7003
[OK] All nodes agree about slots configuration.
[OK] All 16384 slots covered.
```

`--cluster-replicas 1` pede **uma réplica por principal**. Sem `--cluster-yes`, ele mostra o plano e espera você escrever `yes`.

## Passo 3: conferir

```bash
redis-cli -p 7001 CLUSTER INFO | head -3
redis-cli -p 7001 CLUSTER NODES | awk '{split($2, e, "@"); sub("myself,", "", $3); print e[1], $3, $9}' | sort
```

```text saída
cluster_state:ok
cluster_slots_assigned:16384
cluster_slots_ok:16384
127.0.0.1:7001 master 0-5460
127.0.0.1:7002 master 5461-10922
127.0.0.1:7003 master 10923-16383
127.0.0.1:7004 slave 
127.0.0.1:7005 slave 
127.0.0.1:7006 slave 
```

`cluster_state:ok` e **16384** gavetas distribuídas. Cada linha de `CLUSTER NODES` tem ainda o identificador do nó e a situação da conexão.

## Passo 4: usar

```bash
redis-cli -p 7001 SET cliente:8 Rosa
redis-cli -c -p 7001 SET cliente:8 Rosa
redis-cli -c -p 7002 GET cliente:8
```

```text saída
MOVED 16079 127.0.0.1:7003
OK
Rosa
```

Sem o **`-c`**, o `redis-cli` recebe um "**não é aqui**" e para. Com ele, vai sozinho ao nó certo.

Nos programas, use o cliente de cluster e dê **mais de um** endereço de partida:

```js usar.js
import { createCluster } from 'redis'
const cluster = await createCluster({
  rootNodes: [7001, 7002, 7003].map((p) => ({ url: `redis://127.0.0.1:${p}` })),
}).connect()
await cluster.set('mesa:4', 'calabresa')
console.log(await cluster.get('mesa:4'), '|', cluster.masters.length, 'principais')
cluster.destroy()
```

O resultado:

```text saída
calabresa | 3 principais
```

## As duas portas

| Porta | Quem usa |
| --- | --- |
| `7001` | Os clientes |
| `17001` (10000 acima) | Os nós entre si, o tempo todo: "você está vivo?" |

Se o firewall fecha a segunda, o cluster não se forma. Libere-a **só entre os nós**: ela não pede senha.

## O arquivo que não se edita

Cada nó guarda em `nodes.conf` a sua identidade e o mapa. É escrito pelo Redis. Não mexa, não copie para outra máquina e não apague: sem ele, o nó volta como um estranho.

## Com Docker

Os nós anunciam o endereço que enxergam, que é o **interno** da rede de contêineres. Um programa na sua máquina recebe "vá a 172.18.0.4" e não chega. Ponha o programa na mesma rede, ou use `cluster-announce-ip` e `cluster-announce-port`.

> [!atencao] Duas metades na mesma máquina
>
> O `create` avisa quando um principal e a réplica dele estão na **mesma máquina**. Em estudo, ignore. Em produção, isso anula a réplica: a máquina cai, e vão os dois. Distribua em ao menos três máquinas, com a réplica sempre longe do seu principal.
