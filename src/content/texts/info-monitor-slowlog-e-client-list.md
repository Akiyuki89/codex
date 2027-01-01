> [!definicao]
>
> Quando alguém diz "o Redis está lento", você precisa de **fatos**. Quatro comandos respondem: **como ele está** (`INFO`), **o que demorou** (`SLOWLOG`), **quem está ligado** (`CLIENT LIST`) e **o que passa agora** (`MONITOR`).

> [!analogia] O médico do balcão
>
> O médico faz quatro coisas. Mede **pressão e temperatura** (`INFO`). Pergunta: "o que foi que **doeu** nos últimos dias?" (`SLOWLOG`). Olha **quem está na sala** com o paciente (`CLIENT LIST`). Em último caso, põe uma **câmera filmando o dia inteiro** (`MONITOR`): mostra tudo, cansa o paciente e filma coisas **íntimas**.

```animacao
medico-do-balcao-redis
```

## INFO: o exame geral

São mais de duzentas linhas, divididas em seções. Peça uma por vez:

```bash
redis-cli INFO stats | grep -E '^(total_commands|instantaneous_ops|keyspace_|evicted|expired_keys:|rejected)'
```

```text saída
total_commands_processed:14
instantaneous_ops_per_sec:3
rejected_connections:0
expired_keys:0
evicted_keys:0
evicted_clients:0
evicted_scripts:0
keyspace_hits:2
keyspace_misses:1
```

O que olhar primeiro:

| Seção e linha | Pergunta | Preocupe-se se |
| --- | --- | --- |
| `memory` → `used_memory_human` | Quanto ocupa? | Passa de 80% do `maxmemory` |
| `clients` → `connected_clients` | Quantos ligados? | Só cresce |
| `clients` → `blocked_clients` | Quantos esperando? | Mudou sem motivo |
| `stats` → `instantaneous_ops_per_sec` | Quanto trabalho agora? | Dobrou sozinho |
| `stats` → `keyspace_hits` e `_misses` | O cache acerta? | Muitos erros |
| `stats` → `evicted_keys` | Expulsou chaves? | Mais que zero, e não é cache |
| `stats` → `rejected_connections` | Recusou alguém? | Mais que zero |
| `persistence` → `…_status` | Gravou? | Não é `ok` |
| `replication` → `master_link_status` | A cópia vai bem? | `down` |
| `commandstats` | Quais comandos mais pesam? | Um `keys` na lista |

Os contadores são **desde que ligou**. O que interessa é quanto mudou entre duas leituras. `redis-cli --stat` faz isso ao vivo, uma linha por segundo.

## SLOWLOG: o que doeu

Ele guarda na memória os comandos que passaram de um tempo. De fábrica, **10 milissegundos**, e os últimos 128. Baixamos para 1 milissegundo e provocamos:

```text conversa
> CONFIG SET slowlog-log-slower-than 1000
OK
> SLOWLOG RESET
OK
> SLOWLOG GET 1
1) 1) (integer) 1
   2) (integer) 1798828135
   3) (integer) 8554
   4) 1) "KEYS"
      2) "nada*"
   5) "192.168.240.1:37718"
   6) ""
   7) (integer) 2
```

De cima para baixo: o número do registro, **quando** foi, **quanto demorou em microssegundos**, o comando com os argumentos, quem pediu, o nome da conexão e quantos argumentos tinha.

| Ordem | Para quê |
| --- | --- |
| `SLOWLOG GET 10` | Os dez mais novos |
| `SLOWLOG LEN` | Quantos há |
| `SLOWLOG RESET` | Limpar |

> [!nao] O que o tempo não conta
>
> O `SLOWLOG` mede só a **execução** do comando. Não entra o tempo de esperar na fila nem a viagem pela rede. Um `GET` que demorou porque estava atrás de um `KEYS` **não aparece**; quem aparece é o `KEYS`. Procure o culpado, e não a vítima.

## CLIENT LIST: quem está na sala

Dê um **nome** a cada conexão. Sem isso, você vê só números de porta:

```js ligado.js
import { createClient } from 'redis'
const site = await createClient({ url: process.env.REDIS_URL, name: 'site-carrinho' }).connect()
await site.get('mesa:4')
const lista = await site.clientList()
for (const c of lista) console.log({ nome: c.name, idade: c.age, parado: c.idle, ultimo: c.cmd, biblioteca: c.libName })
site.destroy()
```

O resultado:

```text saída
{
  nome: 'site-carrinho',
  idade: 0,
  parado: 0,
  ultimo: 'client|list',
  biblioteca: 'node-redis'
}
```

| Campo | Conta |
| --- | --- |
| `age` e `idle` | Há quantos segundos está ligado, e há quantos está parado |
| `cmd` | O último comando |
| `omem` | Memória de respostas que ele ainda não leu |
| `tot-mem` | Memória total que essa conexão ocupa |

Centenas de conexões com `idle` enorme denunciam um programa que abre e não fecha. `CLIENT KILL ID 42` derruba uma.

## MONITOR: a câmera

Mostra **cada comando de cada cliente**, na hora:

```bash
redis-cli MONITOR
```

```text saída
OK
[0 endereço] "SET" "mesa:5" "atum"
[0 endereço] "GET" "mesa:5"
```

(Tiramos a hora e o endereço de cada linha.)

Use em **desenvolvimento**, para ver o que a sua biblioteca manda de verdade. Em produção, no máximo alguns segundos:

- **Pesa**: a documentação mostra a velocidade caindo para menos da metade com um só `MONITOR`.
- **Mostra dados**: nomes, tokens e mensagens passam na tela.

## O roteiro para "está lento"

**Nesta ordem**

```fluxo
INFO stats e memory | O movimento dobrou? A memória encheu?
SLOWLOG GET 10 | Há um comando travando os outros?
INFO commandstats | Qual comando consome mais tempo somado?
CLIENT LIST | Conexões demais ou alguém que não lê a resposta?
Medir a rede | O Redis está bem e a viagem é que demora?
```

> [!atencao] O suspeito errado
>
> Na maioria das vezes, o Redis está rápido e a lentidão está **em volta**: uma conexão nova a cada pedido, duzentas viagens em sequência em vez de uma, uma resposta de 5 MB. Antes de mexer no servidor, meça o tempo **dentro** do seu programa e conte quantas ordens ele faz por página.
