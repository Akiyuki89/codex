> [!definicao]
>
> Testar o caminho feliz mostra que o programa funciona quando tudo funciona. **Testar a falha** é quebrar algo de propósito, com hora marcada, e olhar o que chega a quem usa.

> [!analogia] O gerador do hospital
>
> Todo hospital tem um gerador. O bom hospital **desliga a luz de propósito** uma vez por mês, com a equipe avisada, para ver se ele liga. O outro descobre no dia da tempestade.

```animacao
gerador-do-hospital-api-tempo
```

## As peças

```ts testes/partes.test.ts
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { LimitePorCliente } from '../src/http/limites.ts'
import { escolher } from '../src/http/negociacao.ts'
import { Recentes } from '../src/infra/recentes.ts'

test('escolhe o formato pela nota, pelo mais específico e pela ordem da casa', () => {
  const casa = ['application/json', 'text/csv', 'text/html'] as const
  assert.equal(escolher('*/*', casa), 'application/json')
  assert.equal(escolher('text/html,application/xhtml+xml,*/*;q=0.8', casa), 'text/html')
  assert.equal(escolher('text/*;q=0.5, text/csv;q=0', casa), 'text/html')
  assert.equal(escolher('image/png', casa), null)
  assert.equal(escolher('gzip, br;q=0', ['br', 'gzip']), 'gzip')
})

test('o balde esvazia, diz quanto esperar e enche de novo', () => {
  let agora = 0
  const limite = new LimitePorCliente({ porSegundo: 1, lotacao: 2, agora: () => agora })
  assert.deepEqual([limite.gastar('a'), limite.gastar('a'), limite.gastar('a')], [0, 0, 1])
  assert.equal(limite.gastar('b'), 0, 'o outro cliente não paga por isso')
  agora = 1000
  assert.equal(limite.gastar('a'), 0)
})

test('o mapa com lotação esquece o menos usado', () => {
  const mapa = new Recentes<number>(2)
  mapa.obter('a', () => 1)
  mapa.obter('b', () => 2)
  mapa.obter('a', () => 9)
  mapa.obter('c', () => 3)
  assert.equal(mapa.obter('a', () => 9), 1)
  assert.equal(mapa.obter('b', () => 9), 9)
})
```

São as peças da porta de entrada. As da gaveta, com o relógio que o teste adianta, estão no [artigo do frescor](/conceitos/api-do-tempo-frescor).

## A API inteira

```ts testes/api.test.ts
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { get, type IncomingHttpHeaders, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { after, test } from 'node:test'
import { brotliDecompressSync } from 'node:zlib'
import { criarEstacoes } from '../ferramentas/estacoes-falsas.ts'
import { Consulta } from '../src/aplicacao/consulta.ts'
import { LimitePorCliente } from '../src/http/limites.ts'
import { criarServidor, type Opcoes } from '../src/http/servidor.ts'
import { EstacoesHttp } from '../src/infra/estacoes.ts'

const nomes = Array.from({ length: 20 }, (_, i) => `e${String(i + 1).padStart(2, '0')}`)
const abertos: Server[] = []
after(() => abertos.forEach((s) => (s.close(), s.closeAllConnections())))

async function abrir(servidor: Server) {
  abertos.push(servidor)
  await once(servidor.listen(0, '127.0.0.1'), 'listening')
  return `http://127.0.0.1:${(servidor.address() as AddressInfo).port}`
}

/** Sobe estações falsas e a API de verdade, em portas livres. */
async function montar(humores = {}, opcoes: Partial<Opcoes> = {}) {
  let agora = Date.now()
  const estacoes = criarEstacoes(humores)
  const fonte = new EstacoesHttp(await abrir(estacoes.servidor), 300)
  const base = await abrir(criarServidor({ consulta: new Consulta(fonte, () => agora), estacoes: nomes, prazo: 400, ...opcoes }))
  // http.get, e não fetch: queremos ver os bytes como chegam, sem descompressão automática.
  const pedir = (caminho: string, headers: Record<string, string> = {}) =>
    new Promise<{ status: number; headers: IncomingHttpHeaders; corpo: Buffer }>((resolve, reject) =>
      get(base + caminho, { headers }, async (res) => {
        resolve({ status: res.statusCode!, headers: res.headers, corpo: Buffer.concat(await res.toArray()) })
      }).on('error', reject),
    )
  return { ...estacoes, base, pedir, adiantar: (segundos: number) => (agora += segundos * 1000) }
}

test('o mesmo endereço em três formatos, cada um com o seu selo', async () => {
  const { pedir } = await montar()
  const json = await pedir('/v1/tempo')
  const csv = await pedir('/v1/tempo', { accept: 'text/csv' })
  const html = await pedir('/v1/tempo', { accept: 'text/html,*/*;q=0.8' })
  assert.equal(JSON.parse(String(json.corpo)).leituras.length, 20)
  assert.match(String(csv.corpo), /^estacao,temperatura/)
  assert.match(String(html.corpo), /<h1>O tempo agora/)
  assert.equal(new Set([json, csv, html].map((r) => r.headers.etag)).size, 3)
  assert.ok([json, csv, html].every((r) => r.headers.vary === 'Accept, Accept-Encoding'))
  assert.equal((await pedir('/v1/tempo', { accept: 'image/png' })).status, 406)
})

test('quem já tem a resposta recebe 304, e só com o selo certo', async () => {
  const { pedir } = await montar()
  const br = await pedir('/v1/tempo', { 'accept-encoding': 'br' })
  const etag = br.headers.etag!
  assert.equal(JSON.parse(String(brotliDecompressSync(br.corpo))).leituras.length, 20)
  const de_novo = await pedir('/v1/tempo', { 'accept-encoding': 'br', 'if-none-match': `"outro", W/${etag}` })
  assert.deepEqual([de_novo.status, de_novo.corpo.length, de_novo.headers.etag], [304, 0, etag])
  assert.equal((await pedir('/v1/tempo', { 'if-none-match': etag })).status, 200, 'sem compressão é outro selo')
})

test('uma estação muda não prende as outras, e a resposta admite a falta', async () => {
  const { pedir, pedidos } = await montar({ e03: 'muda', e05: 'maluca' })
  const inicio = performance.now()
  const r = await pedir('/v1/tempo')
  const corpo = JSON.parse(String(r.corpo))
  assert.ok(performance.now() - inicio < 700)
  assert.deepEqual([r.status, corpo.completo, corpo.leituras.length], [200, false, 18])
  assert.deepEqual(corpo.faltando.map((f: { estacao: string }) => f.estacao), ['e03', 'e05'])
  assert.equal(r.headers['cache-control'], 'public, max-age=5', 'incompleta não fica guardada')
  for (let i = 0; i < 6; i++) await pedir('/v1/tempo')
  assert.equal(pedidos.get('e03'), 3, 'depois de três silêncios, para de insistir')
})

test('todas caem: serve a leitura antiga, avisando; sem nada guardado, 503', async () => {
  const { pedir, humores, adiantar } = await montar()
  assert.match((await pedir('/v1/tempo/e01')).headers['cache-control']!, /stale-if-error=3600/)
  humores.e01 = humores.e02 = 'quebrada'
  adiantar(600)
  const antiga = await pedir('/v1/tempo/e01')
  assert.equal(JSON.parse(String(antiga.corpo)).leituras[0].antiga, true)
  assert.equal(antiga.headers.age, '600')
  const nada = await pedir('/v1/tempo/e02')
  assert.deepEqual([nada.status, nada.headers['retry-after'], nada.headers['cache-control']], [503, '5', 'no-store'])
})

test('cem clientes juntos: cada estação é consultada uma vez', async () => {
  const { pedir, pedidos } = await montar({}, { limite: new LimitePorCliente({ lotacao: 200 }) })
  const respostas = await Promise.all(Array.from({ length: 100 }, () => pedir('/v1/tempo')))
  assert.ok(respostas.every((r) => r.status === 200))
  assert.ok([...pedidos.values()].every((n) => n === 1))
})

test('a porta recusa com educação', async () => {
  const { pedir, base } = await montar({}, { limite: new LimitePorCliente({ porSegundo: 1, lotacao: 4 }) })
  const post = await fetch(`${base}/v1/tempo`, { method: 'POST' })
  assert.deepEqual([post.status, post.headers.get('allow')], [405, 'GET, HEAD'])
  assert.equal((await pedir('/v1/tempo/lua')).status, 404)
  assert.equal((await pedir('/v1/tempo/%2e%2e%2fsenha')).status, 404)
  const cabeca = await fetch(`${base}/v1/tempo/e01`, { method: 'HEAD' })
  assert.ok(Number(cabeca.headers.get('content-length')) > 0)
  assert.equal((await pedir('/v1/tempo/e01')).status, 200)
  const demais = await pedir('/v1/tempo/e01')
  assert.deepEqual([demais.status, demais.headers['retry-after']], [429, '1'])
  assert.equal((await pedir('/saude')).status, 200, 'a conferência de saúde não gasta ficha')
})
```

Para onde olhar:

- **Portas livres.** `listen(0)` pede ao sistema qualquer porta desocupada. Os testes não brigam entre si nem com o que já estiver rodando.
- **`http.get` em vez de `fetch`.** O `fetch` descomprime sozinho e esconderia justamente o que queremos ver.
- **`humores` muda no meio do teste.** A estação responde bem, depois quebra, e o relógio anda dez minutos.

## As duas falhas principais

**Uma estação muda.** A resposta chega em menos de 0,7 segundo com 18 das 20 estações, diz quais faltaram e pede para ser guardada só por 5 segundos. Depois de três silêncios, o servidor para de insistir: sete pedidos, três tentativas.

**Tudo fora do ar.** Quem já tem uma leitura guardada a recebe com `"antiga": true` e `Age: 600`. Quem não tem recebe 503 com `Retry-After`. O servidor não inventa.

## Rodar

```bash
npm test
```

```text
✔ o mesmo endereço em três formatos, cada um com o seu selo
✔ quem já tem a resposta recebe 304, e só com o selo certo
✔ uma estação muda não prende as outras, e a resposta admite a falta
✔ todas caem: serve a leitura antiga, avisando; sem nada guardado, 503
✔ cem clientes juntos: cada estação é consultada uma vez
✔ a porta recusa com educação
✔ leitura impossível não entra
✔ a vida de uma leitura: fresca, morna, emergência e vencida
✔ cem pedidos juntos viram uma conversa, e a resposta atrasada fica guardada
✔ o disjuntor abre, espera e testa com uma tentativa
✔ escolhe o formato pela nota, pelo mais específico e pela ordem da casa
✔ o balde esvazia, diz quanto esperar e enche de novo
✔ o mapa com lotação esquece o menos usado
```

## Os testes percebem?

Estragamos seis pontos, um de cada vez:

| O que tiramos | Testes que falharam |
| --- | --- |
| A conversa dividida entre pedidos iguais | 2 |
| `Accept-Encoding` do `Vary` | 1 |
| O `max-age` curto da resposta incompleta | 1 |
| O aviso de leitura antiga | 2 |
| O disjuntor | 1 |
| O prazo do `fetch` | 1 |

> [!nao] Esperar de verdade no teste
>
> Um teste que dorme 60 segundos para ver o cache vencer será apagado na primeira semana de pressa. Passe o relógio como parâmetro e ande com ele.

> [!atencao] Estação falsa falha com hora marcada
>
> A rede de verdade falha de jeitos que não imaginamos: metade da resposta, conexão que cai no meio, nome que não resolve. Estes testes pegam as falhas conhecidas. As outras aparecem no registro do servidor, e cada uma merece virar um humor novo.
