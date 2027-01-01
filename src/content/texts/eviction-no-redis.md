> [!definicao]
>
> **`maxmemory`** é o limite de memória dos dados. **Eviction** ("despejo") é apagar chaves para caber no limite. **`maxmemory-policy`** diz **quem sai**. De fábrica, ninguém sai: novas escritas são recusadas.

> [!analogia] Sem espaço no quadro
>
> O quadro está cheio, e chega um pedido. A Ana tem de escolher uma regra. **Não apagar nada** e dizer "não cabe". Apagar **o que ninguém olha há mais tempo**. Apagar **o que menos gente olhou** na semana. Apagar **o que já ia ser apagado logo**. Para o cardápio do dia, qualquer uma das três últimas serve. Para **pedidos pagos**, só a primeira.

```animacao
quadro-sem-espaco-redis
```

## Sem política: a recusa

```text conversa
> CONFIG SET maxmemory 3mb
OK
> CONFIG GET maxmemory-policy
1) "maxmemory-policy"
2) "noeviction"
> SET novo 1
(error) OOM command not allowed when used memory > 'maxmemory'.
> GET c:1
"xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
> CONFIG SET maxmemory 0
OK
```

`OOM` é *out of memory*, "sem memória". As leituras seguem. Para uma **fila** ou **sessões**, é o certo: melhor um erro visível que um pedido apagado em silêncio.

## As políticas

| Política | Quem sai |
| --- | --- |
| `noeviction` | Ninguém. Escrever dá erro |
| `allkeys-lru` | A que está há mais tempo **sem ser lida nem escrita** |
| `allkeys-lfu` | A usada **menos vezes** ultimamente |
| `allkeys-lrm` | A que está há mais tempo **sem ser alterada** (8.6) |
| `allkeys-random` | Uma qualquer |
| `volatile-lru`, `-lfu`, `-lrm`, `-random` | As mesmas regras, só entre chaves **com prazo** |
| `volatile-ttl` | A que vence **primeiro** |

Se a política é `volatile-…` e **nenhuma** chave tem prazo, não há quem tirar, e volta o erro `OOM`.

## LRU ou LFU? O teste

Mil produtos, dos quais 50 são campeões de venda, lidos o tempo todo. No meio, um robô passa lendo **dez mil produtos** uma vez cada:

```js politicas.js
import { createClient } from 'redis'
const r = await createClient({ url: process.env.REDIS_URL }).connect()

async function provar(politica) {
  await r.flushAll('SYNC')
  await r.configSet({ maxmemory: '4mb', 'maxmemory-policy': politica })
  await r.configSet('maxmemory-samples', '10')
  const corpo = 'x'.repeat(500)
  const ler = async (id) => {
    if (await r.get(`produto:${id}`)) return true
    await r.set(`produto:${id}`, corpo)
    return false
  }
  for (let volta = 0; volta < 40; volta++) await Promise.all(Array.from({ length: 50 }, (_, i) => ler(i)))
  await new Promise((ok) => setTimeout(ok, 2000)) // passa um tempo
  for (let i = 1000; i < 11000; i += 500) await Promise.all(Array.from({ length: 500 }, (_, j) => ler(i + j)))
  let ficaram = 0
  for (let i = 0; i < 50; i++) ficaram += await r.exists(`produto:${i}`)
  console.log(politica.padEnd(15), 'campeões que ficaram:', ficaram, 'de 50')
}

for (const p of ['allkeys-random', 'allkeys-lru', 'allkeys-lfu']) await provar(p)
await r.configSet({ maxmemory: '0', 'maxmemory-policy': 'noeviction' })
r.destroy()
```

O resultado:

```text saída
allkeys-random  campeões que ficaram: 17 de 50
allkeys-lru     campeões que ficaram: 0 de 50
allkeys-lfu     campeões que ficaram: 50 de 50
```

O robô encheu a memória de novidades. O LRU olhou só "**quem foi usado por último**" e trocou a maior parte dos campeões pelo lixo do robô. O LFU lembrou **quantas vezes** cada um foi pedido e os manteve.

| Situação | Política |
| --- | --- |
| Cache comum, na dúvida | `allkeys-lru` |
| Poucos muito populares, robôs, varreduras | `allkeys-lfu` |
| Valor que só presta se foi atualizado há pouco | `allkeys-lrm` |
| Cache e dados importantes juntos (evite) | `volatile-lru` |
| Fila, sessão, trava | `noeviction` |

## Não é exato, e tudo bem

Para não gastar memória com listas de ordem, o Redis **sorteia** algumas chaves (5, de fábrica) e tira a pior entre elas. `maxmemory-samples 10` chega mais perto do ideal e gasta um pouco mais de processador.

## Que limite pôr

Não use a memória inteira da máquina. Gravar em disco, réplicas, conexões e o próprio sistema também ocupam.

| Máquina só para o Redis | `maxmemory` |
| --- | --- |
| Sem gravação em disco | Até 75% |
| Com RDB, AOF ou réplicas | 50% a 60% |

Em contêiner, ponha o `maxmemory` **abaixo** do limite dele. Se o contêiner chega ao limite primeiro, o sistema mata o Redis sem avisar.

## Está expulsando demais?

`evicted_keys` no `INFO stats` conta. Um pouco é vida normal de cache. Se cresce muito **e** o acerto cai, a memória está pequena para o que as pessoas pedem: aumente, ou guarde menos.

> [!atencao] A política padrão em um cache
>
> Quem põe `maxmemory` e esquece a política fica com `noeviction`. O cache enche, e todas as escritas passam a falhar. Se o programa não trata esse erro, a página inteira quebra por causa de um cache. Configure as **duas** linhas juntas, sempre.
