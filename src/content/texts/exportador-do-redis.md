> [!definicao]
>
> O **Prometheus** recolhe números de programas a cada poucos segundos e guarda a história. Ele espera encontrá-los em uma página `/metrics`. O Redis não tem essa página. O **exportador** é o tradutor: pergunta `INFO` ao Redis e publica a resposta no formato certo.

> [!analogia] O intérprete
>
> O fiscal da prefeitura passa a cada 15 segundos com uma prancheta e só entende **formulários preenchidos**. A Ana só fala **do jeito dela**. Entre os dois fica um **intérprete**: pergunta à Ana, preenche o formulário e entrega. Nem ela muda o jeito de falar, nem o fiscal aprende a língua.

```animacao
interprete-do-balcao-redis
```

## Por dentro, é pouco

Para entender o que ele faz, aqui vai um exportador **de verdade**, em vinte linhas:

```js mini-exportador.js
import { createClient } from 'redis'
import { createServer } from 'node:http'
const redis = await createClient({ url: process.env.REDIS_URL, name: 'exportador' }).connect()

const traduzir = {
  used_memory: 'redis_memory_used_bytes',
  maxmemory: 'redis_memory_max_bytes',
  connected_clients: 'redis_connected_clients',
  total_commands_processed: 'redis_commands_processed_total',
  keyspace_hits: 'redis_keyspace_hits_total',
  keyspace_misses: 'redis_keyspace_misses_total',
  evicted_keys: 'redis_evicted_keys_total',
}

createServer(async (pedido, resposta) => {
  let texto = 'redis_up 0\n'
  try {
    const linhas = (await redis.info()).split('\r\n').map((l) => l.split(':'))
    texto = 'redis_up 1\n' + linhas.filter(([n]) => traduzir[n]).map(([n, v]) => `${traduzir[n]} ${v}`).join('\n') + '\n'
  } catch { /* sem Redis: fica redis_up 0 */ }
  resposta.setHeader('Content-Type', 'text/plain; version=0.0.4').end(texto)
}).listen(Number(process.env.PORTA), '127.0.0.1')
```

```bash
PORTA=9121 node mini-exportador.js &
curl -s http://127.0.0.1:9121/metrics
```

```text saída
redis_up 1
redis_connected_clients 1
redis_memory_used_bytes 1532736
redis_memory_max_bytes 0
redis_commands_processed_total 14
redis_evicted_keys_total 0
redis_keyspace_hits_total 1
redis_keyspace_misses_total 0
```

Uma linha por número: nome, espaço, valor. Os nomes são os mesmos do exportador de verdade.

## O redis_exporter

O projeto mais usado é o `oliver006/redis_exporter`, aberto e compatível com Redis e Valkey. Ele entende também réplicas, streams, cluster e Sentinel. O que vem a seguir foi conferido na **documentação dele**, e não executado aqui:

```yaml
services:
  exportador:
    image: oliver006/redis_exporter
    environment:
      REDIS_ADDR: redis://redis:6379
      REDIS_USER: monitor
      REDIS_PASSWORD_FILE: /run/secrets/senha.json
    ports:
      - "127.0.0.1:9121:9121"
```

Em produção, escreva a **versão** na imagem em vez de deixar a mais nova.

E no Prometheus:

```yaml
scrape_configs:
  - job_name: redis
    static_configs:
      - targets: ['exportador:9121']
```

Para vários Redis, um exportador só atende todos pelo endereço `/scrape?target=…`.

## Um usuário só para ele

O exportador precisa **perguntar**, e nunca escrever. No servidor:

```text conversa
> ACL SETUSER monitor on >senha-do-monitor ~* -@all +ping +info +config|get +client|list +slowlog|get +slowlog|len +latency|latest
OK
> ACL DRYRUN monitor INFO
OK
> ACL DRYRUN monitor GET mesa:4
"User monitor has no permissions to run the 'get' command"
> ACL DRYRUN monitor FLUSHALL
"User monitor has no permissions to run the 'flushall' command"
```

A documentação dele traz a lista exata conforme o que você ligar: contar streams, por exemplo, pede `+xinfo`.

## O que não pedir a ele

| Opção | Cuidado |
| --- | --- |
| `check-keys` com padrão | Percorre o banco a **cada** coleta, com `SCAN`. Em bancos grandes, pesa |
| `check-keys` em textos | Publica o **valor** da chave. Use `disable-exporting-key-values` |
| `include-config-metrics` | Centenas de linhas a mais, quase nunca úteis |

Para uma chave específica, como o tamanho de uma fila, use `check-single-keys`.

> [!atencao] O exportador vivo não quer dizer Redis vivo
>
> O Prometheus tem a métrica `up`, que diz se o **exportador** respondeu. Se o Redis cair, `up` continua 1. Quem conta a verdade é `redis_up`. Crie o alerta com as duas.
