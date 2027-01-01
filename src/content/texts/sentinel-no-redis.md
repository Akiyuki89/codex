> [!definicao]
>
> O **Sentinel** ("sentinela") é um programa que vem com o Redis e faz o [failover](/conceitos/failover-manual-no-redis) **sozinho**. Ele vigia, avisa, promove uma réplica e conta aos clientes o endereço novo. Ele **não guarda dados**.

> [!analogia] Os três fiscais
>
> O Beto contratou **três fiscais**. De segundo em segundo, cada um pergunta à Ana: "**tudo bem aí?**". Se ela não responde a **um** deles, pode ser que o fiscal esteja com problema no ouvido. Quando **dois** concordam que ela sumiu, aí sim: escolhem um deles para agir, e ele entrega o giz ao Léo. Por que três? Porque com dois, um de cada lado, **ninguém desempata**.

```animacao
tres-fiscais-redis
```

## Montando

Um principal, duas réplicas e três Sentinels. Cada Sentinel tem um arquivo de poucas linhas:

```ini fiscal.conf
port 5001
sentinel monitor pizzaria 127.0.0.1 6380 2
sentinel down-after-milliseconds pizzaria 1000
sentinel failover-timeout pizzaria 5000
```

| Linha | Diz |
| --- | --- |
| `monitor pizzaria … 6380 2` | Vigie este principal, com o apelido `pizzaria`. **2** precisam concordar que ele caiu |
| `down-after-milliseconds` | Quanto silêncio até desconfiar. De fábrica, 30 segundos |
| `failover-timeout` | Quanto uma troca pode demorar. De fábrica, 3 minutos |

Usamos tempos curtos para não esperar muito no teste. Os outros dois são iguais, nas portas 5002 e 5003. Ligam-se com `redis-sentinel fiscal.conf`.

Repare no que **não** está no arquivo: as réplicas e os outros Sentinels. Eles **se descobrem sozinhos**, perguntando ao principal.

## O que eles sabem

```text conversa
> SENTINEL GET-MASTER-ADDR-BY-NAME pizzaria
1) "127.0.0.1"
2) "6380"
> SENTINEL CKQUORUM pizzaria
OK 3 usable Sentinels. Quorum and failover authorization can be reached
```

A primeira é a pergunta que os programas fazem: "**quem é o principal agora?**". A segunda confere se há fiscais suficientes para uma troca.

## A queda

Escrevemos algo, derrubamos o principal e cronometramos quanto tempo leva até o endereço mudar:

```js queda.js
import { createClient } from 'redis'
import { execSync } from 'node:child_process'
const esperar = (ms) => new Promise((ok) => setTimeout(ok, ms))
const ligar = (porta) => createClient({ url: `redis://127.0.0.1:${porta}` }).on('error', () => {}).connect()

const fiscal = await ligar(5001)
const quem = () => fiscal.sendCommand(['SENTINEL', 'GET-MASTER-ADDR-BY-NAME', 'pizzaria'])
const antes = (await quem())[1]
const p = await ligar(antes)
await p.set('mesa:4', 'calabresa')
await esperar(300)
p.destroy()

console.log('Principal:', antes)
const inicio = Date.now()
execSync(process.env.DERRUBAR)
while ((await quem())[1] === antes) await esperar(50)
const novo = (await quem())[1]
console.log('Trocou em', ((Date.now() - inicio) / 1000).toFixed(1), 's')

const n = await ligar(novo)
console.log('O novo principal é outro?', novo !== antes, '| mesa 4:', await n.get('mesa:4'))
n.destroy(); fiscal.destroy()
```

O resultado:

```text saída
Principal: 6380
Trocou em 2.4 s
O novo principal é outro? true | mesa 4: calabresa
```

Ninguém digitou nada.

## O diário do fiscal

O registro conta a história, com nomes curtos:

```bash
grep -ohE '\+(sdown|odown|vote-for-leader|elected-leader|selected-slave|switch-master)' fiscal*.log | sort | uniq -c
```

```text saída
      2 +elected-leader
      6 +odown master
      6 +sdown master
      2 +selected-slave
      5 +switch-master
      6 +vote-for-leader
```

| Aviso | Quer dizer |
| --- | --- |
| `+sdown` | "**Eu** acho que ele caiu" (queda subjetiva) |
| `+odown` | "**Concordamos**: caiu" (queda objetiva) |
| `+vote-for-leader` | Voto em quem vai fazer a troca |
| `+elected-leader` | Fui eleito |
| `+selected-slave` | Escolhi a réplica |
| `+switch-master` | O principal agora é outro |

Dá para ouvir isso ao vivo: cada Sentinel publica esses avisos em canais de Pub/Sub. `PSUBSCRIBE *` na porta dele mostra tudo.

## E quando o antigo volta?

```bash
redis-server --port 6380 --dir no6380 --daemonize yes > /dev/null
sleep 12
redis-cli -p 6380 INFO replication | grep ^role
```

```text saída
role:slave
```

O Sentinel o reconheceu e o transformou em **réplica** do novo. O que ele tinha de escrita não copiada se perdeu.

## Sentinel ou cluster?

| | Sentinel | Cluster |
| --- | --- | --- |
| Resolve | Queda do principal | Queda **e** falta de espaço |
| Dados | Todos cabem em uma máquina | Divididos em várias |
| Mínimo | 2 Redis e 3 Sentinels | 6 Redis |
| Comandos com várias chaves | Todos | Só na mesma gaveta |

Se os dados cabem em uma máquina, comece pelo Sentinel. Serviços gerenciados na nuvem já trazem isso pronto.

> [!atencao] Alguns segundos fora do ar continuam existindo
>
> Entre a queda e a troca, as escritas falham. Com os tempos de fábrica, são mais de trinta segundos. O Sentinel troca uma madrugada sem dormir por um soluço, e o seu programa precisa saber **tentar de novo**.
