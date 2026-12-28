> [!definicao]
>
> Entregar bem é provar que os perigos estão resolvidos, dar a cada programa **só a permissão de que ele precisa** e conseguir subir tudo de novo com um comando.

> [!analogia] As chaves do prédio
>
> O zelador tem a chave de tudo. O entregador tem a do portão, e só dela. Se alguém roubar a mochila do entregador, os apartamentos continuam trancados. No Redis, o **instalador** é o zelador, e o site é o entregador.

```animacao
chaves-do-predio-redis
```

## Os testes

A regra já foi provada sozinha no [artigo de arquitetura](/conceitos/leilao-com-redis-arquitetura). Os outros testes gravam de verdade. Para não misturar com nada, usam o banco 15, esvaziado antes de cada um:

```ts testes/base.ts
import { after, beforeEach } from 'node:test'
import { conectar, instalarFuncoes } from '../src/infra/conexao.ts'
import { leiloesNoRedis } from '../src/infra/leiloes-no-redis.ts'

// O banco 15 é só dos testes: ele é esvaziado antes de cada um.
export const url = process.env.REDIS_URL ?? 'redis://127.0.0.1:6379/15'
export const redis = await conectar(url)
await instalarFuncoes(redis)
beforeEach(() => redis.flushDb())
after(() => redis.close())

export const leiloes = leiloesNoRedis(redis)
export const abrir = (id: string, duracao = 60_000, prorroga = 30_000) =>
  leiloes.abrir({ id, inicial: 1_000, passo: 100, duracao, prorroga })
```

O da tela e do cache:

```ts testes/vitrine.test.ts
import assert from 'node:assert/strict'
import { once } from 'node:events'
import type { AddressInfo } from 'node:net'
import { test } from 'node:test'
import { setTimeout as esperar } from 'node:timers/promises'
import { catalogoComCache } from '../src/infra/catalogo-com-cache.ts'
import { montarSite } from '../src/montar.ts'
import { abrir, redis, url } from './base.ts'

test('500 leitores em dois servidores: o catálogo lento é chamado uma vez', async () => {
  let chamadas = 0
  const lento = { descrever: async () => (chamadas++, await esperar(80), { titulo: 'Relógio', texto: 'De bolso, 1920' }) }
  const servidores = [catalogoComCache(redis, lento, { fresco: 100 }), catalogoComCache(redis, lento, { fresco: 100 })]
  const todos = () => Promise.all(Array.from({ length: 500 }, (_, i) => servidores[i % 2].descrever('relogio')))

  await todos()
  assert.equal(chamadas, 1)

  await esperar(120) // venceu: a resposta antiga sai na hora, e um só pedido renova
  const inicio = performance.now()
  await todos()
  assert.ok(performance.now() - inicio < 80)
  await esperar(200)
  assert.equal(chamadas, 2)
})

test('quem está com a página aberta vê o lance chegar', async (t) => {
  const { servidor, fechar } = await montarSite({ redis: url, catalogo: { descrever: async () => null } })
  t.after(fechar)
  await once(servidor.listen(0, '127.0.0.1'), 'listening')
  const base = `http://127.0.0.1:${(servidor.address() as AddressInfo).port}/lotes/relogio`
  await abrir('relogio')

  const leitor = (await fetch(`${base}/ao-vivo`)).body!.pipeThrough(new TextDecoderStream()).getReader()
  await leitor.read() // o "retry" inicial
  const lance = await fetch(`${base}/lances`, { method: 'POST', body: '{"pessoa":"ana","centavos":1500}' })
  assert.deepEqual([lance.status, await lance.json()], [201, { proximo: 1_600 }])

  const aviso = JSON.parse((await leitor.read()).value!.replace('data: ', ''))
  assert.deepEqual([aviso.valor, aviso.lider, aviso.lances], [1_500, 'ana', 1])
  await leitor.cancel()
})
```

Com os testes de disputa e de vendas dos artigos anteriores, o conjunto fica assim:

```bash
npm test
```

```text
✔ 300 pessoas com o mesmo lance: uma lidera, 299 ficam sabendo quanto falta
✔ um robô com 50 lances no mesmo instante só passa 5
✔ lance no último instante adia o martelo, e dez relógios vendem uma vez só
✔ o próximo lance sobe pelo menos 5%
✔ lance no fim garante mais trinta segundos, e lance no começo não muda o prazo
✔ repetir o próprio lance não é erro, e cobrir a si mesmo é
✔ o caixa morre no meio, e outro termina a cobrança
✔ venda que falha sempre vai para as mortas depois de cinco tentativas
✔ 500 leitores em dois servidores: o catálogo lento é chamado uma vez
✔ quem está com a página aberta vê o lance chegar
```

## O Redis de verdade

```text redis.conf
# Cada escrita vai para um diário. Com everysec, uma queda de luz perde até um segundo.
appendonly yes
appendfsync everysec

# Leilão não é cache: com a memória cheia, recusa escrita nova em vez de apagar lance antigo.
maxmemory 512mb
maxmemory-policy noeviction

# Sem usuário anônimo. A senha de verdade entra por outro caminho, nunca no repositório.
user default off
user instalador on >troque-instalador ~* &* +@all
user leilao on >troque-leilao ~lote:* ~limite:* ~agenda ~vendas* ~catalogo:* ~trava:* &ao-vivo +@read +@write +@stream +@pubsub +@transaction +@connection +fcall +time +info -@dangerous
```

- **`noeviction`**: num cache, apagar o mais antigo é normal. Aqui, apagaria um leilão.
- **`user default off`**: ninguém entra sem se identificar.
- **`~lote:*`** diz quais chaves o usuário enxerga, e **`+fcall`**, o que ele pode chamar.

O `+time` está ali por um motivo que descobrimos testando: a função roda com as permissões **de quem a chamou**. Sem ele, todo lance falhava com `User leilao has no permissions to run the 'time' command`.

## Subir tudo

```dockerfile Dockerfile
FROM node:24-alpine
ENV NODE_ENV=production
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts && npm cache clean --force
COPY src ./src
USER node
CMD ["node", "src/site.ts"]
```

```yaml compose.yaml
services:
  redis:
    image: redis:8-alpine
    command: redis-server /etc/redis.conf
    volumes:
      - ./redis.conf:/etc/redis.conf:ro
      - dados:/data
    healthcheck:
      test: redis-cli --user leilao --pass troque-leilao ping
      interval: 2s

  instalar:
    build: .
    command: node src/instalar.ts relogio 5000
    environment:
      REDIS_URL: redis://instalador:troque-instalador@redis:6379
    depends_on:
      redis: { condition: service_healthy }

  site:
    build: .
    ports: ["127.0.0.1:3000:3000"]
    environment: &ambiente
      REDIS_URL: redis://leilao:troque-leilao@redis:6379
      CATALOGO_URL: http://vizinhos:4000
      COBRANCA_URL: http://vizinhos:4000
    depends_on:
      instalar: { condition: service_completed_successfully }

  caixa:
    build: .
    command: node src/caixa.ts
    environment: *ambiente
    deploy: { replicas: 2 }
    depends_on:
      instalar: { condition: service_completed_successfully }

  vizinhos: # só para experimentar em casa
    image: node:24-alpine
    command: node /vizinhos.ts
    volumes: ["./testes/vizinhos.ts:/vizinhos.ts:ro"]

volumes:
  dados:
```

Os “vizinhos” fazem de conta que são o catálogo e a empresa de cobrança:

```ts testes/vizinhos.ts
import { createServer } from 'node:http'
import { setTimeout as esperar } from 'node:timers/promises'

// Faz de conta que é o catálogo e a empresa de cobrança, para experimentar em casa.
const recibos = new Set<string>()
createServer(async (req, res) => {
  res.setHeader('content-type', 'application/json; charset=utf-8')
  if (req.method === 'GET') {
    await esperar(300)
    return void res.end(JSON.stringify({ titulo: 'Relógio de bolso', texto: 'De 1920, ainda funciona.' }))
  }
  const chave = String(req.headers['idempotency-key'])
  console.log(recibos.has(chave) ? `${chave}: já tinha cobrado` : `${chave}: cobrança nova`)
  recibos.add(chave)
  res.end('{}')
}).listen(4000, () => console.log('Vizinhos na porta 4000'))
```

```bash
docker compose up -d --build
curl -X POST http://127.0.0.1:3000/lotes/relogio/lances \
  -d '{"pessoa":"ana","centavos":5000}'
curl -X POST http://127.0.0.1:3000/lotes/relogio/lances \
  -d '{"pessoa":"bia","centavos":5100}'
```

```text
{"proximo":5250}
{"erro":"Outra pessoa já ofereceu mais","motivo":"baixo","minimo":5250}
```

No nosso teste, com o martelo batido, um dos dois caixas cobrou. Pusemos a mesma venda na fila outra vez, e a segunda cobrança foi reconhecida pelo protocolo:

```text
leilao:relogio: cobrança nova
leilao:relogio: já tinha cobrado
```

## Antes de abrir o leilão

- [ ] Senhas do `redis.conf` trocadas e fora do repositório
- [ ] Redis sem porta aberta para a internet
- [ ] Alerta para a memória passar de 70% do limite
- [ ] Alerta para qualquer mensagem em `vendas:mortas`
- [ ] Alerta para vendas pendentes há mais de cinco minutos, com `XPENDING`
- [ ] Cópia do arquivo de dados testada, incluindo a **volta**
- [ ] `npm run carga` rodado numa estrutura igual à de produção

## Para ir além

1. **Lance automático**: a pessoa informa o máximo, e o sistema cobre por ela, de mínimo em mínimo. A mudança mora em `regras.lua`.
2. **Arquivo morto**: crie um segundo grupo no stream que copie os lotes encerrados para o [PostgreSQL](/tecnologias/postgresql).
3. **Cluster**: as chaves de um lote precisam ficar na mesma máquina. Troque `lote:relogio` por `{relogio}:lote` e descubra o que fazer com a `agenda` e com as `vendas`, que são de todos.

> [!atencao] O que ficou de fora
>
> Não há login: o nome da pessoa vem no pedido, e qualquer um pode se passar por outro. Não há réplica: se esta máquina parar, o leilão para junto. E o cache divide o Redis com os lances, quando em produção cada um merece o seu.
