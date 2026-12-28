> [!definicao]
>
> Estes testes **atacam** o sistema. Clicam duzentas vezes, forjam assinaturas, derrubam a operadora e matam o processo. No fim, a conta precisa fechar: soma zero no livro e uma cobrança por pedido.

> [!analogia] Os caminhões na ponte
>
> Antes de abrir uma ponte, os engenheiros estacionam nela uma fila de **caminhões carregados** e medem quanto ela cede. Ninguém espera o primeiro dia de trânsito para descobrir. Os testes a seguir são os caminhões.

```animacao
caminhoes-na-ponte-express
```

## O canteiro de obras

O apoio liga a API de verdade, uma operadora com defeitos sob medida e uma loja que confere as assinaturas:

```ts testes/apoio.ts
import { once } from 'node:events'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { text } from 'node:stream/consumers'
import type { TestContext } from 'node:test'
import { setTimeout as esperar } from 'node:timers/promises'
import { operadoraFalsa } from '../ferramentas/operadora-falsa.ts'
import { assinaturaConfere } from '../src/infra/assinatura.ts'
import { montar } from '../src/montar.ts'

export const SEGREDO = 'segredo-da-operadora'

export async function ate(condicao: () => boolean, limite = 5_000) {
  for (const fim = Date.now() + limite; !condicao(); await esperar(5)) if (Date.now() > fim) throw new Error('Demorou demais')
}

/** A loja que recebe os avisos. Ela confere a assinatura e anota o que chegou. */
export async function abrirLoja(t: TestContext, demora = 0) {
  const avisos: { cobranca: string; situacao: string }[] = []
  const loja = { url: '', segredo: '', avisos }
  const servidor = createServer(async (req, res) => {
    const corpo = await text(req)
    if (!assinaturaConfere(String(req.headers['x-assinatura']), Buffer.from(corpo), loja.segredo, Date.now()))
      return void res.writeHead(401).end()
    await esperar(demora)
    avisos.push(JSON.parse(corpo))
    res.writeHead(204).end()
  }).listen(0, '127.0.0.1')
  await once(servidor, 'listening')
  t.after(() => (servidor.closeAllConnections(), servidor.close()))
  loja.url = `http://127.0.0.1:${(servidor.address() as AddressInfo).port}`
  return loja
}

type Opcoes = Partial<Parameters<typeof operadoraFalsa>[0]> & { banco?: string; agora?: () => number }

export async function abrir(t: TestContext, { banco = ':memory:', agora = Date.now, ...defeitos }: Opcoes = {}) {
  // Os endereços se conhecem em círculo, então a porta da API é aberta antes de a API existir.
  const servidor = createServer().listen(0, '127.0.0.1')
  await once(servidor, 'listening')
  const base = `http://127.0.0.1:${(servidor.address() as AddressInfo).port}`
  const operadora = await operadoraFalsa({ avisarEm: `${base}/webhooks/operadora`, segredo: SEGREDO, demora: 1, ...defeitos })
  const sistema = montar({ banco, operadora: operadora.url, segredoDaOperadora: SEGREDO, agora, entregas: { primeiraEspera: 5, ronda: 20 } })
  servidor.on('request', sistema.app)
  sistema.entregador.ligar()

  t.after(async () => {
    servidor.closeAllConnections()
    servidor.close()
    await sistema.entregador.desligar()
    operadora.fechar()
    sistema.banco.close()
  })
  const cobrar = async (acesso: string, chave: string, centavos = 1_000) => {
    const res = await fetch(`${base}/cobrancas`, {
      method: 'POST',
      headers: { authorization: `Bearer ${acesso}`, 'idempotency-key': chave, 'content-type': 'application/json' },
      body: JSON.stringify({ centavos, descricao: 'Bolo de fubá' }),
    })
    return { status: res.status, repetida: res.headers.get('repetida'), corpo: await res.json() }
  }
  const contar = (sql: string) => Number(Object.values(sistema.banco.prepare(sql).get()!)[0])
  return { ...sistema, base, operadora, cobrar, contar }
}
```

## Os ataques

```ts testes/cobrancas.test.ts
import assert from 'node:assert/strict'
import { fork } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import { abrirBanco } from '../src/infra/banco.ts'
import { assinar } from '../src/infra/assinatura.ts'
import { criarLojistas } from '../src/infra/lojistas.ts'
import { abrir, abrirLoja, ate, SEGREDO } from './apoio.ts'

test('200 cliques com a mesma chave viram uma cobrança só', async (t) => {
  const s = await abrir(t)
  const loja = await abrirLoja(t)
  const { chave, segredo } = s.lojistas.cadastrar('padaria', loja.url)
  loja.segredo = segredo

  const respostas = await Promise.all(Array.from({ length: 200 }, () => s.cobrar(chave, 'pedido-0001')))
  assert.equal(new Set(respostas.map((r) => r.corpo.id)).size, 1)
  assert.equal(respostas.filter((r) => r.repetida === 'false').length, 1)

  await ate(() => loja.avisos.length > 0)
  assert.deepEqual(loja.avisos, [{ cobranca: respostas[0].corpo.id, situacao: 'paga', centavos: 1_000 }])
  assert.equal(s.cobrancas.saldo('padaria'), 970) // 1.000 menos a taxa de 2,99%, arredondada

  assert.equal((await s.cobrar(chave, 'pedido-0001', 5_000)).status, 422)
})

test('a operadora cobra, cai antes de responder, e o cliente paga uma vez', async (t) => {
  const s = await abrir(t, { falhar: (vez) => vez <= 3 })
  const { chave } = s.lojistas.cadastrar('padaria', 'http://127.0.0.1:1')
  await s.cobrar(chave, 'pedido-0001')
  await ate(() => s.cobrancas.saldo('padaria') === 970)
  assert.deepEqual([s.operadora.pedidos(), s.operadora.cobradas.size], [4, 1])
})

test('matar o processo no meio não perde cobrança', async (t) => {
  const pasta = mkdtempSync('morte-')
  t.after(() => rmSync(pasta, { recursive: true }))
  const banco = join(pasta, 'cobrancas.db')
  const aberto = abrirBanco(banco)
  const { chave } = criarLojistas(aberto).cadastrar('padaria', 'http://127.0.0.1:1')
  aberto.close()

  // O programa de verdade, com a operadora fora do ar.
  const PORT = '48211'
  const env = { ...process.env, PORT, BANCO: banco, OPERADORA_URL: 'http://127.0.0.1:1', OPERADORA_SEGREDO: SEGREDO }
  const vitima = fork('src/main.ts', { env, silent: true })
  await new Promise((pronto) => vitima.stdout!.once('data', pronto))
  const aceitas = await Promise.all(
    Array.from({ length: 50 }, async (_, i) => {
      const res = await fetch(`http://127.0.0.1:${PORT}/cobrancas`, {
        method: 'POST',
        headers: { authorization: `Bearer ${chave}`, 'idempotency-key': `pedido-${1000 + i}`, 'content-type': 'application/json' },
        body: JSON.stringify({ centavos: 1_000, descricao: 'Bolo' }),
      })
      return res.status
    }),
  )
  assert.ok(aceitas.every((status) => status === 202))
  vitima.kill('SIGKILL')

  // Outro processo assume três minutos depois, quando os empréstimos do que morreu já venceram.
  const s = await abrir(t, { banco, agora: () => Date.now() + 3 * 60_000 })
  await ate(() => s.cobrancas.saldo('padaria') === 50 * 970)
  assert.equal(s.operadora.cobradas.size, 50)
})

test('webhook falso, velho ou repetido não mexe no dinheiro', async (t) => {
  const s = await abrir(t, { perderAviso: () => true })
  const { chave } = s.lojistas.cadastrar('padaria', 'http://127.0.0.1:1')
  const { corpo: cobranca } = await s.cobrar(chave, 'pedido-0001')

  const corpo = JSON.stringify({ cobranca: cobranca.id, situacao: 'paga', centavos: 1_000 })
  const enviar = async (assinatura: string) => {
    const headers = { 'content-type': 'application/json', 'x-assinatura': assinatura }
    return (await fetch(`${s.base}/webhooks/operadora`, { method: 'POST', headers, body: corpo })).status
  }
  assert.equal(await enviar(assinar(corpo, 'outro-segredo', Date.now())), 401)
  assert.equal(await enviar(assinar(corpo, SEGREDO, Date.now() - 10 * 60_000)), 401)
  assert.equal(s.cobrancas.saldo('padaria'), 0)

  const certa = assinar(corpo, SEGREDO, Date.now())
  assert.deepEqual([await enviar(certa), await enviar(certa)], [204, 204])
  assert.equal(s.cobrancas.saldo('padaria'), 970)
  assert.equal(s.contar('SELECT sum(centavos) FROM saldos'), 0)
})

test('a conciliação acha o pagamento cujo aviso se perdeu', async (t) => {
  let perdidos = 0
  const s = await abrir(t, { perderAviso: () => ++perdidos % 2 === 0 })
  const { chave } = s.lojistas.cadastrar('padaria', 'http://127.0.0.1:1')
  for (let i = 0; i < 10; i++) await s.cobrar(chave, `pedido-${1000 + i}`)
  await ate(() => perdidos === 10 && s.cobrancas.saldo('padaria') === 5 * 970)

  const periodo = [Date.now() - 60_000, Date.now() + 1_000] as const
  assert.deepEqual(await s.conciliar(...periodo), { corrigidas: 5, paraGente: [] })
  assert.equal(s.cobrancas.saldo('padaria'), 10 * 970)
  assert.deepEqual(await s.conciliar(...periodo), { corrigidas: 0, paraGente: [] })
})

test('uma loja lenta não atrasa as outras', async (t) => {
  const s = await abrir(t)
  const [lenta, rapida] = [await abrirLoja(t, 400), await abrirLoja(t)]
  const daLenta = s.lojistas.cadastrar('lenta', lenta.url)
  const daRapida = s.lojistas.cadastrar('rapida', rapida.url)
  lenta.segredo = daLenta.segredo
  rapida.segredo = daRapida.segredo

  await Promise.all(Array.from({ length: 100 }, (_, i) => s.cobrar(daLenta.chave, `pedido-${1000 + i}`)))
  await ate(() => s.contar(`SELECT count(*) FROM cobrancas WHERE situacao = 'paga'`) === 100)
  await s.cobrar(daRapida.chave, 'pedido-0001')
  const inicio = Date.now()
  await ate(() => rapida.avisos.length === 1)
  assert.ok(Date.now() - inicio < 300, `demorou ${Date.now() - inicio} ms`)
  assert.ok(lenta.avisos.length < 100)
})

test('o livro não aceita ser apagado nem corrigido por cima', async (t) => {
  const s = await abrir(t)
  const { chave } = s.lojistas.cadastrar('padaria', 'http://127.0.0.1:1')
  await s.cobrar(chave, 'pedido-0001')
  await ate(() => s.cobrancas.saldo('padaria') === 970)
  assert.throws(() => s.banco.exec('DELETE FROM lancamentos'), /não se apaga/)
  assert.throws(() => s.banco.exec('UPDATE lancamentos SET centavos = 1'), /não se apaga/)
})
```

O terceiro teste é o mais duro. Ele liga o `main.ts` num processo separado, aceita cinquenta cobranças com a operadora fora do ar e manda um **`SIGKILL`**, o sinal que não dá chance de despedida. Depois, outro processo abre o mesmo arquivo. As cinquenta cobranças precisam sair, uma vez cada.

Os recados que o morto tinha pegado ficam emprestados por dois minutos. O teste não espera: adianta o relógio em três, porque a hora entra por uma porta.

```bash
npm test
```

```text
✔ 200 cliques com a mesma chave viram uma cobrança só
✔ a operadora cobra, cai antes de responder, e o cliente paga uma vez
✔ matar o processo no meio não perde cobrança
✔ webhook falso, velho ou repetido não mexe no dinheiro
✔ a conciliação acha o pagamento cujo aviso se perdeu
✔ uma loja lenta não atrasa as outras
✔ o livro não aceita ser apagado nem corrigido por cima
✔ o livro recusa movimento que não soma zero
✔ de 1 centavo a 100 reais, a taxa arredondada nunca desequilibra o livro
✔ o mesmo resultado duas vezes não muda nada, e o contrário é conflito
✔ a conciliação aponta cada tipo de diferença
```

## O contêiner

```dockerfile Dockerfile
FROM node:26-alpine
ENV NODE_ENV=production BANCO=/dados/cobrancas.db
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY src ./src
RUN mkdir /dados && chown node /dados
USER node
VOLUME /dados
EXPOSE 3000
HEALTHCHECK --interval=10s --timeout=2s CMD wget -qO- http://127.0.0.1:3000/saude || exit 1
CMD ["node", "src/main.ts"]
```

```bash
docker build -t cobrancas .
docker run -p 3000:3000 -v cobrancas:/dados --env-file .env cobrancas
```

Não executamos esta parte no nosso laboratório. As imagens do Node.js 26 já trazem tudo de que o projeto precisa, inclusive o SQLite. O volume em `/dados` guarda o banco quando a versão do contêiner muda.

## Antes de receber dinheiro

- [ ] `OPERADORA_SEGREDO` longo, sorteado e fora do repositório
- [ ] Coluna `segredo` das lojas cifrada
- [ ] HTTPS e [limite de pedidos](/conceitos/limite-de-requisicoes-no-express) num servidor na frente
- [ ] Cópia do banco testada, incluindo a **volta**
- [ ] `npm run conciliar` agendado todo dia, com alerta quando sair com erro
- [ ] Alerta para recado parado: `SELECT * FROM saida WHERE proxima_em IS NULL`
- [ ] Alerta se `SELECT sum(centavos) FROM saldos` for diferente de zero
- [ ] Limpeza das chaves antigas

## Para ir além

1. Crie o **estorno**: um movimento contrário, com chave própria, que nunca devolve mais do que foi pago.
2. Entregue os avisos de cada loja **em ordem**. Hoje dois avisos da mesma loja podem se cruzar no caminho.
3. Troque o SQLite pelo PostgreSQL e rode dois servidores. A função `pegar` vai precisar de `FOR UPDATE SKIP LOCKED`, e o domínio não pode mudar.

> [!atencao] O que ficou de fora
>
> Não há tela, usuários por loja, parcelamento nem repasse do saldo. O endereço dos avisos é cadastrado por nós. Se a própria loja puder escolhê-lo, valide o destino, ou alguém vai apontar seu servidor para dentro da sua rede.
