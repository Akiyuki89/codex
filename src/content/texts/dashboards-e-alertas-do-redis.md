> [!definicao]
>
> **Dashboard** é um painel com gráficos. **Alerta** é uma regra que avisa alguém. O painel responde "**o que está acontecendo?**". O alerta diz "**venha agora**". Misturar os dois enche a tela e cansa a equipe.

> [!analogia] O painel do carro
>
> O carro tem dezenas de sensores e mostra **poucos ponteiros**: velocidade, combustível, temperatura. E tem a **luz vermelha**, que só acende quando é preciso **parar**. Se ela piscasse a cada buraco, você a cobriria com fita, e no dia do motor quente não veria nada.

```animacao
luz-vermelha-redis
```

## Os seis gráficos

Consultas em **PromQL**, a língua do Prometheus, com os nomes do `redis_exporter`:

| Gráfico | Consulta |
| --- | --- |
| Ordens por segundo | `rate(redis_commands_processed_total[1m])` |
| Memória usada, em % | `100 * redis_memory_used_bytes / redis_memory_max_bytes` |
| Acerto do cache | `rate(redis_keyspace_hits_total[5m]) / (rate(redis_keyspace_hits_total[5m]) + rate(redis_keyspace_misses_total[5m]))` |
| Chaves expulsas por segundo | `rate(redis_evicted_keys_total[5m])` |
| Conexões | `redis_connected_clients` |
| Tempo médio por comando | `rate(redis_commands_duration_seconds_total[5m]) / rate(redis_commands_total[5m])` |

`rate(…[1m])` pega um contador que só cresce e o transforma em "**quanto por segundo**".

Há um painel pronto no site do Grafana, o de número **763**, feito para esse exportador. Importe-o, apague o que não usa e fique com o que entende.

Não temos Prometheus nem Grafana neste laboratório; as consultas seguem a documentação do exportador. As contas, porém, são estas:

```js contas.js
import { createClient } from 'redis'
const r = await createClient({ url: process.env.REDIS_URL }).connect()
await r.flushAll()
await r.configSet('maxmemory', '20mb')
await r.configResetStat()
const ler = async () => Object.fromEntries((await r.info()).split('\r\n').filter((l) => l.includes(':')).map((l) => l.split(':')))

const a = await ler()
const inicio = Date.now()
for (let i = 0; i < 2000; i++) {
  await r.set(`produto:${i % 300}`, 'x'.repeat(500))
  await r.get(`produto:${i % 400}`)
}
const b = await ler()
const segundos = (Date.now() - inicio) / 1000
const mudou = (n) => b[n] - a[n]

console.log('Ordens por segundo:', Math.round(mudou('total_commands_processed') / segundos))
console.log('Memória:', (100 * b.used_memory / b.maxmemory).toFixed(0) + '%')
console.log('Acerto:', (100 * mudou('keyspace_hits') / (mudou('keyspace_hits') + mudou('keyspace_misses'))).toFixed(0) + '%')
console.log('Expulsas:', mudou('evicted_keys'), '| conexões:', b.connected_clients)
r.destroy()
```

O resultado:

```text saída
Ordens por segundo: 3950
Memória: 8%
Acerto: 75%
Expulsas: 0 | conexões: 1
```

É isto que o Prometheus faz: duas leituras, a diferença, dividida pelo tempo.

## Os alertas que valem a pena

```yaml
groups:
  - name: redis
    rules:
      - alert: RedisForaDoAr
        expr: redis_up == 0
        for: 1m
        labels: { gravidade: acordar }
      - alert: RedisMemoriaQuaseCheia
        expr: redis_memory_used_bytes / (redis_memory_max_bytes > 0) > 0.9
        for: 10m
        labels: { gravidade: horario-comercial }
      - alert: RedisGravacaoFalhou
        expr: redis_rdb_last_bgsave_status == 0 or redis_aof_last_write_status == 0
        for: 5m
        labels: { gravidade: acordar }
      - alert: RedisSemReplica
        expr: redis_instance_info{role="master"} and on(instance) redis_connected_slaves < 1
        for: 5m
        labels: { gravidade: horario-comercial }
      - alert: RedisRecusandoConexoes
        expr: increase(redis_rejected_connections_total[5m]) > 0
        labels: { gravidade: acordar }
```

- `for: 10m` espera o problema **durar**. Sem isso, cada soluço vira mensagem.
- `> 0` na memória máxima evita a conta com zero, quando não há limite.
- Cada alerta deve ter um **próximo passo** escrito: o que olhar e o que fazer.

## O que depende do uso

| Uso do Redis | Alerta a mais |
| --- | --- |
| Cache | Acerto caiu muito em relação a ontem |
| Fila | A fila cresce há 10 minutos; `evicted_keys` maior que **zero** |
| Sessões | Memória e número de chaves subindo sem parar |
| Com réplicas | Atraso da réplica acima de alguns segundos |

Expulsar chaves é normal em um cache e um desastre em uma fila. A mesma métrica, duas regras.

## Sem Prometheus

Para um projeto pequeno, um roteiro a cada minuto já ajuda: lê o `INFO`, compara com limites e manda uma mensagem. Serviços gerenciados trazem gráficos prontos no painel deles.

> [!atencao] Ninguém olha um painel às três da manhã
>
> Um mural bonito com quarenta gráficos não avisa ninguém. Comece pelos **três alertas** que obrigariam você a levantar da cama e só depois faça o painel. E teste-os: derrube um Redis de teste e veja se a mensagem chega.
