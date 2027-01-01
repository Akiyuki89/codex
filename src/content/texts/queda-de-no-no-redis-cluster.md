> [!definicao]
>
> No cluster, **não há Sentinel**: os próprios nós se vigiam pela segunda porta. Um principal sumiu? Os outros principais **votam**, e a réplica dele assume as gavetas.

> [!analogia] Os balcões se olham
>
> Ninguém precisa de fiscal. Cada balcão acena para os outros **o tempo todo**. O balcão 1 parou de acenar. O 2 comenta com o 3: "**você também não está vendo?**". Concordaram. O **ajudante do 1** levanta a mão: "eu copiei tudo, **posso assumir?**". Os dois votam sim.

```animacao
balcoes-que-acenam-redis
```

## Derrubando um principal

```js queda.js
import { createCluster } from 'redis'
import { execSync } from 'node:child_process'
const esperar = (ms) => new Promise((ok) => setTimeout(ok, ms))
const cluster = await createCluster({
  rootNodes: [7001, 7002, 7003].map((p) => ({ url: `redis://127.0.0.1:${p}` })),
}).on('error', () => {}).connect()
const sh = (c) => execSync(c).toString()

await cluster.set('mesa:4', 'atum') // mora no 7001
await cluster.set('mesa:6', 'bacon') // mora no 7002
await esperar(200)
const dono = () => sh(`redis-cli -c -p 7002 CLUSTER NODES`).split('\n')
  .filter((l) => l.includes('master') && !l.includes('fail')).map((l) => l.split(/[ :@]/)[2]).sort().join(' ')
console.log('Principais antes: ', dono())

const inicio = Date.now()
execSync(process.env.DERRUBAR)
let valor
while (!valor) {
  try {
    valor = await Promise.race([cluster.get('mesa:4'), esperar(500).then(() => { throw new Error('demorou') })])
  } catch { await esperar(100) }
}
console.log('Voltou a responder em', ((Date.now() - inicio) / 1000).toFixed(1), 's:', valor)
await esperar(1000)
console.log('Principais depois:', dono())
process.exit()
```

O resultado:

```text saída
Principais antes:  7001 7002 7003
Voltou a responder em 6.3 s: atum
Principais depois: 7002 7003 7004
```

O 7001 saiu, e uma réplica entrou no lugar. Usamos um tempo de vigia de 1,5 segundo. De fábrica são **15**.

## Os passos

**Da queda à troca**

```fluxo
PFAIL | Um nó não recebe resposta pelo tempo do cluster-node-timeout
FAIL | A maioria dos principais concorda
Pedido de votos | A réplica mais em dia se candidata primeiro
Promoção | Com a maioria, ela assume as gavetas e avisa todos
```

Quem vota são os **principais**. Por isso, o mínimo são três.

## Uma gaveta sem dono

Agora caem um principal **e** a única réplica dele:

```bash
redis-cli -p 7002 CLUSTER NODES | awk '!/fail/ {split($2, e, "@"); print e[1], $3, $9}' | sed 's/myself,//' | sort
```

```text saída
127.0.0.1:7002 master 5461-10922
127.0.0.1:7003 master 10923-16383
127.0.0.1:7004 master 0-5460
127.0.0.1:7005 slave 
127.0.0.1:7006 slave 
```

Derrubamos a réplica do 7003 e depois ele mesmo. Cinco segundos depois:

```bash
redis-cli -p 7002 CLUSTER INFO | head -4
redis-cli -c -p 7002 GET mesa:6
```

```text saída
cluster_state:fail
cluster_slots_assigned:16384
cluster_slots_ok:10923
cluster_slots_pfail:0
CLUSTERDOWN The cluster is down
```

Um terço das gavetas ficou sem dono, e o cluster **inteiro** parou: `CLUSTERDOWN`. A `mesa:6` está viva e saudável em outro nó, e mesmo assim ninguém responde.

## Parar tudo ou continuar com o que há?

```bash
for p in 7002 7004 7005 7006; do redis-cli -p $p CONFIG SET cluster-require-full-coverage no; done 2> /dev/null
sleep 1
redis-cli -c -p 7002 GET mesa:6
```

```text saída
OK
bacon
```

| `cluster-require-full-coverage` | Comportamento | Bom para |
| --- | --- | --- |
| `yes` (padrão) | Falta uma gaveta, para tudo | Quando meia resposta é pior que nenhuma |
| `no` | Só falha o que estava na gaveta perdida | **Cache**, e a maioria dos sites |

Com `no`, dois terços dos visitantes nem percebem.

## Quem pode se perder

- **Escritas recentes**: as que o principal aceitou e ainda não tinha enviado à réplica.
- **Escritas do lado isolado**: se a rede se parte, um principal sozinho continua aceitando pedidos por até `cluster-node-timeout`, e eles são descartados depois. Passado esse tempo, ele para por conta própria.

## Troca planejada

Para manutenção, peça **na réplica**:

```text
redis-cli -p 7004 CLUSTER FAILOVER
```

O principal segura as escritas por um instante, a réplica alcança e os papéis se invertem, sem perda. `FORCE` e `TAKEOVER` existem para quando o principal não responde, e este último ignora a votação. Só em emergência.

> [!atencao] Uma réplica por principal aguenta uma queda
>
> Depois da primeira troca, aquele pedaço fica **sem reserva**. Se o nó que assumiu cair antes de você repor o outro, vem o `CLUSTERDOWN`. Crie um alerta para "principal sem réplica", e considere uma ou duas réplicas a mais: o Redis as transfere sozinho para quem ficou sem (`cluster-migration-barrier`).
