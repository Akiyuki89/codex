> [!definicao]
>
> **Cluster** é um grupo de servidores Redis que trabalham como um só, **cada um com uma parte dos dados**. Dividir assim se chama *sharding*. A unidade da divisão é o **slot**: uma das **16.384 gavetas** numeradas em que toda chave se encaixa.

> [!analogia] O quadro ficou pequeno
>
> A pizzaria cresceu, e um quadro já não basta. O Beto põe **três quadros** e combina: fichas de **A a H** no primeiro, **I a P** no segundo, **Q a Z** no terceiro. Quem procura a Rosa vai direto ao terceiro, sem perguntar. Cada quadro tem menos coisa, menos fila, e **um ajudante copiando** por segurança.

```animacao
tres-quadros-redis
```

## A conta da gaveta

O Redis passa o nome da chave por uma fórmula (CRC16) e fica com o **resto da divisão por 16.384**:

```js gaveta.js
function crc16(texto) {
  let crc = 0
  for (const byte of Buffer.from(texto)) {
    crc ^= byte << 8
    for (let i = 0; i < 8; i++) crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff
  }
  return crc
}
for (const chave of ['cliente:7', 'cliente:8', 'mesa:4', 'mesa:5']) {
  console.log(chave.padEnd(10), '→ gaveta', crc16(chave) % 16384)
}
```

O resultado:

```text saída
cliente:7  → gaveta 3872
cliente:8  → gaveta 16079
mesa:4     → gaveta 683
mesa:5     → gaveta 4746
```

O servidor faz a mesma conta:

```text conversa
> CLUSTER KEYSLOT cliente:7
(integer) 3872
> CLUSTER KEYSLOT cliente:8
(integer) 16079
> CLUSTER KEYSLOT mesa:4
(integer) 683
```

Iguais. Não há lista a consultar: **qualquer um** calcula onde a chave mora. Note que nomes vizinhos caem em gavetas distantes, e isso **espalha** bem os dados.

## Quem cuida de quê

Em um cluster com três principais:

```bash
redis-cli -p 7001 CLUSTER NODES | grep master | awk '{split($2, e, "@"); print e[1], "cuida de", $9}' | sort
```

```text saída
127.0.0.1:7001 cuida de 0-5460
127.0.0.1:7002 cuida de 5461-10922
127.0.0.1:7003 cuida de 10923-16383
```

| | |
| --- | --- |
| 3 principais | Cerca de 5.461 gavetas cada |
| 6 principais | Cerca de 2.730 cada |
| Limite sugerido | Uns 1.000 nós |

Por que gavetas, e não direto "servidor 1, 2, 3"? Porque, para crescer, **mudam-se gavetas inteiras** de dono. A conta da chave continua a mesma.

## Veja espalhando

```js espalhar.js
import { createCluster } from 'redis'
const cluster = await createCluster({ rootNodes: [{ url: 'redis://127.0.0.1:7001' }] }).connect()
for (let i = 1; i <= 3000; i++) await cluster.set(`cliente:${i}`, 'x')
for (const no of cluster.masters) {
  const c = await cluster.nodeClient(no)
  console.log(no.address, 'tem', await c.dbSize(), 'chaves')
}
cluster.destroy()
```

O resultado:

```text saída
127.0.0.1:7001 tem 992 chaves
127.0.0.1:7002 tem 999 chaves
127.0.0.1:7003 tem 1009 chaves
```

Três mil clientes, quase um terço em cada um.

## Cluster ou Sentinel?

```ramos
O que está apertando?
Os dados não cabem na memória de uma máquina -> Cluster
As escritas passam do que um processador aguenta -> Cluster
Só quero continuar no ar se um cair -> Sentinel
Ainda não sei -> Um Redis só, com réplica
```

O cluster traz limites: comandos com várias chaves só funcionam dentro da mesma gaveta, e só existe o banco 0. Uma máquina com 64 GB de memória resolve a vida da maioria dos sites. **Não comece por ele.**

## E o que não se divide

Uma chave mora **inteira** em um servidor. Uma lista com 50 milhões de itens, ou uma chave lida cem mil vezes por segundo, continua toda no mesmo lugar. O cluster divide **chaves**, e não o conteúdo de uma chave.

> [!atencao] Cluster não é mágica de velocidade
>
> Cada operação leva o mesmo tempo que levava. O que cresce é **quantas** cabem ao mesmo tempo. Se o seu problema é um comando lento, ele vai continuar lento em seis máquinas, e você terá seis máquinas para cuidar.
