> [!definicao]
>
> A memória encheu. **Quem** está ocupando? **`MEMORY USAGE`** pesa uma chave. As opções do `redis-cli` percorrem todas e mostram as campeãs.

> [!analogia] A balança e a despensa cheia
>
> A despensa do Beto lotou. Ele podia jogar coisas fora **no olho**. Em vez disso, trouxe uma **balança**. Descobriu que os 400 potes de tempero pesam quase nada, e que **dois sacos de farinha** esquecidos no fundo ocupavam **metade do lugar**. Resolveu em cinco minutos o que achava que levaria o dia.

```animacao
balanca-na-despensa-redis
```

## Pesar uma chave

```text conversa
> SET mesa:4 calabresa
OK
> MEMORY USAGE mesa:4
(integer) 40
> STRLEN mesa:4
(integer) 9
```

Nove letras de conteúdo, e bem mais que isso ocupados: entram o **nome da chave**, o lugar dela no índice e as sobras de arredondamento. Com milhões de chaves pequenas, esses custos passam do próprio conteúdo.

Em coleções grandes, ele mede **5 itens** e estima o resto. `SAMPLES 0` mede todos, e demora:

```text conversa
> MEMORY USAGE precos
(integer) 2564301
> MEMORY USAGE precos SAMPLES 0
(integer) 2564301
```

Aqui deram igual, porque os campos têm tamanho parecido. Com itens muito desiguais, a estimativa erra.

## Achar as gigantes

Há quatro tipos de chave neste banco. Quais pesam?

```bash
redis-cli --keystats --top 3
```

```text saída
--- Top 3 key sizes ---
  1    1.08M list       "log:erros"
  2 1017.77K set        "visitas"
  3     158B string     "sessao:2362"

Type        Total keys  Keys % Tot size Avg size  Total length/card Avg ln/card
--------- ------------ ------- -------- -------- ------------------ -----------
list                 1   0.03%    1.08M    1.08M        60000 items    60000.00
hash               400  11.76%   25.29K      64B         800 fields        2.00
string            3000  88.18%  461.81K     157B            351.56K        120B
set                  1   0.03% 1017.77K 1017.77K      20000 members    20000.00
```

(Cortamos o meio, que traz a distribuição dos tamanhos.)

Em cima, as três maiores. Embaixo, o total **por tipo**. Uma lista de erros e um conjunto de visitas: **duas** chaves entre mais de três mil, e cerca de quatro quintos do total.

| Opção | Mostra |
| --- | --- |
| `--bigkeys` | A maior de cada tipo, pelo número de **itens** |
| `--memkeys` | A maior de cada tipo, em **bytes** |
| `--keystats` | As duas coisas, com a distribuição. Desde a 7.4 |

Elas usam `SCAN`, que não trava o servidor. Mesmo assim, em produção acrescente `-i 0.1` para ir devagar, ou rode em uma réplica.

## O retrato do servidor

```bash
redis-cli INFO memory | grep -E '^(used_memory_human|used_memory_rss_human|used_memory_peak_human|used_memory_overhead|used_memory_dataset:|maxmemory_human)'
redis-cli MEMORY DOCTOR | head -3 | cut -c1-110
```

```text saída
used_memory_human:4.27M
used_memory_rss_human:22.75M
used_memory_peak_human:4.27M
used_memory_overhead:1647784
used_memory_dataset:2824408
maxmemory_human:0B
Hi Sam, this instance is empty or is using very little memory, my issues detector can't be used in these condi
```

| Linha | Quer dizer |
| --- | --- |
| `used_memory` | O que o Redis pediu para guardar tudo |
| `used_memory_rss` | O que o sistema **de fato** entregou |
| `used_memory_peak` | O máximo que já ocupou |
| `used_memory_dataset` | Os seus dados |
| `used_memory_overhead` | Os custos: índices, conexões, cópias |

O `MEMORY DOCTOR` é primo do `LATENCY DOCTOR`: lê esses números e dá um palpite. Com tão pouca memória em uso, ele diz que não tem o que opinar.

## Prever antes de crescer

"Quanto custarão 2 milhões de sessões?" Não adivinhe. Meça mil:

```js prever.js
import { createClient } from 'redis'
const r = await createClient({ url: process.env.REDIS_URL }).connect()
await r.flushAll()
const ocupada = async () => Number((await r.info('memory')).match(/used_memory:(\d+)/)[1])

const antes = await ocupada()
for (let i = 0; i < 1000; i++) {
  await r.set(`sessao:${crypto.randomUUID()}`, JSON.stringify({ id: i, nome: 'Rosa', itens: [1, 2, 3] }), { EX: 1800 })
}
const cada = (await ocupada() - antes) / 1000
console.log('Cada sessão:', Math.round(cada), 'bytes')
console.log('Dois milhões:', (cada * 2e6 / 2 ** 20).toFixed(0), 'MB')
r.destroy()
```

O resultado:

```text saída
Cada sessão: 140 bytes
Dois milhões: 268 MB
```

Use dados **parecidos com os reais** e some uns 40% de folga.

## Achou. E agora?

| Achado | O que fazer |
| --- | --- |
| Lista de registros que só cresce | `LTRIM` a cada escrita, ou stream com `MAXLEN` |
| Conjunto enorme só para contar | HyperLogLog: 12 KB |
| Hash com milhões de campos | Divida em partes: `precos:0` a `precos:99` |
| Textos grandes | Comprima no programa, ou guarde em outro lugar |
| Chaves sem prazo | `EXPIRE` |
| Lixo | `UNLINK`, e não `DEL`: libera ao fundo |

> [!atencao] Apagar não devolve na hora
>
> Depois de apagar metade, `used_memory` cai, e `used_memory_rss` pode continuar alto. O Redis guarda o espaço para reusar. Não é vazamento: novas chaves ocuparão aquele lugar. Se precisar devolvê-lo ao sistema, veja [fragmentação](/conceitos/fragmentacao-no-redis).
