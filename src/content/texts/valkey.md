> [!definicao]
>
> **Valkey** é um **irmão do Redis**. Em março de 2024, a licença do Redis mudou, e um grupo de mantenedores e empresas copiou a versão **7.2.4**, ainda livre, e seguiu em frente com outro nome. Hoje é um projeto da **Linux Foundation**, com licença **BSD**.

> [!analogia] Os dois balcões com a mesma origem
>
> Parte da equipe saiu e abriu outro balcão na rua, com uma **cópia do manual** daquele dia. Quem sabe pedir em um sabe pedir no outro. Mas, **desde então**, cada casa inventa os próprios pratos. Um prato novo de uma **não está no cardápio** da outra, e as fichas novas da primeira a segunda **não consegue ler**.

```animacao
dois-balcoes-irmaos-redis
```

## Ligar

```bash
docker run -d --name valkey -p 127.0.0.1:6391:6379 valkey/valkey:8-alpine
docker exec valkey valkey-cli INFO server | grep -E '(redis|valkey)_version|server_name'
```

```text saída
redis_version:7.2.4
server_name:valkey
valkey_version:8.1.10
```

Ele se apresenta com **duas** versões. `redis_version:7.2.4` existe para os programas antigos, que perguntam "você é um Redis de qual versão?". A de verdade é `valkey_version`.

Em janeiro de 2027, a versão mais nova é a 9.2.2. Os testes deste artigo foram feitos na 8.1, a que temos aqui.

## O mesmo programa nos dois

```js dois.js
import { createClient } from 'redis'
for (const [nome, porta] of [['Redis', 6390], ['Valkey', 6391]]) {
  const r = await createClient({ url: `redis://127.0.0.1:${porta}` }).connect()
  await r.flushAll()
  await r.set('mesa:4', 'calabresa', { EX: 60 })
  await r.zAdd('ranking', [{ value: 'duda', score: 12 }, { value: 'caio', score: 7 }])
  const conta = await r.eval(`return redis.call('INCR', KEYS[1])`, { keys: ['visitas'] })
  console.log(nome, '|', await r.get('mesa:4'), '|', await r.zRange('ranking', 0, -1, { REV: true }), '|', conta)

  for (const pedido of [['HEXPIRE', 'f', '9', 'FIELDS', '1', 'a'], ['JSON.SET', 'j', '$', '1'], ['COMMANDLOG', 'LEN', 'slow']]) {
    const teve = await r.sendCommand(pedido).then(() => 'tem', (e) => e.message.startsWith('ERR unknown') ? 'não tem' : e.message)
    console.log('  ', pedido[0], '→', teve)
  }
  r.destroy()
}
```

O resultado:

```text saída
Redis | calabresa | [ 'duda', 'caio' ] | 1
   HEXPIRE → tem
   JSON.SET → tem
   COMMANDLOG → não tem
Valkey | calabresa | [ 'duda', 'caio' ] | 1
   HEXPIRE → não tem
   JSON.SET → não tem
   COMMANDLOG → tem
```

Os tipos de base, prazos, transações, scripts e funções são iguais. As diferenças estão nas pontas.

## O que cada um tem

| Assunto | Redis 8.10 | Valkey |
| --- | --- | --- |
| Licença | Três opções: RSALv2, SSPLv1 ou AGPLv3 | BSD de três cláusulas |
| Quem decide | A empresa Redis | Comitê técnico, na Linux Foundation |
| JSON, busca, Bloom | Incluídos | Módulos à parte, juntos na imagem `valkey/valkey-bundle` |
| Séries temporais | Incluídas | Não há módulo oficial |
| Conjuntos de vetores (`VADD`) | Sim | Não; há vetores no módulo de busca |
| Prazo por campo de hash | Desde a 7.4 | Desde a 9.0 |
| Arrays (`ARSET`), `INCREX`, `DELEX` | Sim | Não |
| Apagar só se o valor for este | `DELEX … IFEQ` | `DELIFEQ`, desde a 9.0 |
| Vários bancos numerados no cluster | Não | Desde a 9.0 |
| Registro de comandos demorados e grandes | `SLOWLOG`, `HOTKEYS` | `COMMANDLOG` |

O mesmo recurso às vezes ganhou **nomes diferentes**. Se o programa precisa rodar nos dois, fique nos comandos até a versão 7.2.

## Mudar de casa

```ramos
De onde você vem?
Redis 2.x até 7.2 -> o arquivo RDB e a réplica servem: troca direta
Redis 7.4 ou mais novo -> o arquivo não é lido: copie pelos comandos
```

Veja a recusa. Salvamos no Redis 8 e demos o arquivo ao Valkey:

```bash
redis-cli --rdb novo.rdb
valkey-server --dbfilename novo.rdb
```

```text saída
# Can't handle RDB format version 15
# Fatal error loading the DB, check server logs. Exiting.
```

Ele **para**, sem estragar nada. Nesse caso, um programa lê de um lado e escreve no outro. Este cobre os tipos de base e leva os prazos:

```js mudanca.js
import { createClient } from 'redis'
const ligar = (porta) => createClient({ url: `redis://127.0.0.1:${porta}` }).connect()
const [de, para] = [await ligar(6390), await ligar(6391)]
await de.flushAll(); await para.flushAll()
await de.multi().set('mesa:4', 'atum', { EX: 600 }).hSet('cliente:7', { nome: 'Rosa', pontos: 12 })
  .rPush('fila', ['a', 'b']).sAdd('tags', ['vip']).zAdd('ranking', { value: 'duda', score: 12 }).exec()

const copiar = {
  string: async (k) => para.set(k, await de.get(k)),
  hash: async (k) => para.hSet(k, await de.hGetAll(k)),
  list: async (k) => para.rPush(k, await de.lRange(k, 0, -1)),
  set: async (k) => para.sAdd(k, await de.sMembers(k)),
  zset: async (k) => para.zAdd(k, await de.zRangeWithScores(k, 0, -1)),
}
let pulados = 0
for await (const chaves of de.scanIterator()) for (const k of chaves) {
  const tipo = await de.type(k)
  if (!copiar[tipo]) { pulados++; continue }
  await para.del(k)
  await copiar[tipo](k)
  const prazo = await de.pExpireTime(k)
  if (prazo > 0) await para.pExpireAt(k, prazo)
}
console.log({ origem: await de.dbSize(), destino: await para.dbSize(), pulados })
console.log(await para.hGetAll('cliente:7'), '| prazo foi junto?', (await para.ttl('mesa:4')) > 590)
de.destroy(); para.destroy()
```

O resultado:

```text saída
{ origem: 5, destino: 5, pulados: 0 }
{ nome: 'Rosa', pontos: '12' } | prazo foi junto? true
```

É um começo, não uma ferramenta pronta: faltam streams, prazos por campo e as escritas que chegam **durante** a cópia. Para um cache, há saída melhor: aponte para o servidor vazio e deixe encher.

## Nomes que mudam

| Redis | Valkey |
| --- | --- |
| `redis-server`, `redis-cli` | `valkey-server`, `valkey-cli`, com atalhos dos nomes antigos |
| `redis.conf` | `valkey.conf`, com as mesmas opções de base |
| `redis.call` no Lua | Continua; `server.call` também vale |
| Imagem `redis` | `valkey/valkey` |

> [!atencao] "É compatível" sem olhar a lista
>
> Compatível quer dizer com o Redis **7.2**. Rode `INFO commandstats` no servidor atual, veja quais comandos você usa de verdade e procure cada um na [lista do Valkey](https://valkey.io/commands/) antes de prometer a troca.
