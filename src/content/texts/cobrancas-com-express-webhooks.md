> [!definicao]
>
> Um **webhook** é o pedido que outro sistema faz ao seu para contar uma novidade. Como o endereço fica aberto na internet, cada aviso traz uma **assinatura**: um código calculado com o corpo, a hora e um segredo combinado.

> [!analogia] A palavra da família
>
> Uma moça chega à escola e diz que veio buscar o Pedro. A escola não olha a roupa nem o crachá. Pergunta a **palavra combinada** com a família. E a palavra **muda todo dia**: quem ouviu a de ontem não leva ninguém hoje.

```animacao
palavra-da-familia-express
```

## A assinatura

```ts src/infra/assinatura.ts
import { createHmac, timingSafeEqual } from 'node:crypto'

const TOLERANCIA = 5 * 60_000

const calcular = (corpo: string | Buffer, segredo: string, hora: number) =>
  createHmac('sha256', segredo).update(`${hora}.`).update(corpo).digest('hex')

/** Assina o corpo junto com a hora: "t=1798424451910,v1=9f86d0..." */
export function assinar(corpo: string | Buffer, segredo: string, hora: number) {
  return `t=${hora},v1=${calcular(corpo, segredo, hora)}`
}

export function assinaturaConfere(cabecalho: string, corpo: Buffer, segredo: string, agora: number) {
  const partes = /^t=(\d{1,15}),v1=([0-9a-f]{64})$/.exec(cabecalho)
  if (!partes) return false
  const hora = Number(partes[1])
  if (Math.abs(agora - hora) > TOLERANCIA) return false
  return timingSafeEqual(Buffer.from(partes[2]), Buffer.from(calcular(corpo, segredo, hora)))
}
```

- **A hora entra na conta.** Quem copiar um aviso legítimo e mandar de novo amanhã terá uma hora velha. Trocar a hora quebra a assinatura.
- **`timingSafeEqual`** compara tudo antes de responder. Uma comparação comum para na primeira letra errada, e esse tempo dá pistas a quem tenta adivinhar.
- **O mesmo arquivo serve aos dois lados.** Conferimos os avisos da operadora e assinamos os que vão para as lojas.

## As lojas

```ts src/infra/lojistas.ts
import { createHash, randomBytes } from 'node:crypto'
import type { Banco } from './banco.ts'

const resumo = (chave: string) => createHash('sha256').update(chave).digest('hex')

export function criarLojistas(banco: Banco) {
  const inserir = banco.prepare('INSERT INTO lojistas VALUES (?, ?, ?, ?)')
  const porChave = banco.prepare('SELECT id FROM lojistas WHERE chave_hash = ?')
  const endereco = banco.prepare('SELECT url, segredo FROM lojistas WHERE id = ?')

  return {
    /** A chave aparece uma vez só. No banco fica o resumo dela, que não serve para entrar. */
    cadastrar(id: string, url: string) {
      const chave = `loja_${randomBytes(24).toString('base64url')}`
      const segredo = randomBytes(32).toString('base64url')
      inserir.run(id, resumo(chave), url, segredo)
      return { chave, segredo }
    },
    dono: (chave: string) => porChave.get(resumo(chave))?.id as string | undefined,
    endereco: (id: string) => endereco.get(id) as { url: string; segredo: string } | undefined,
  }
}
export type Lojistas = ReturnType<typeof criarLojistas>
```

A chave de acesso aparece **uma vez**, no cadastro. No banco fica o resumo dela (*hash*). Quem roubar o banco não consegue entrar com o que achou. O segredo dos avisos é diferente: precisamos dele para assinar, então ele fica legível. Em produção, cifre essa coluna.

## O Express

```ts src/http/app.ts
import express, { type ErrorRequestHandler, type RequestHandler } from 'express'
import { z } from 'zod'
import type { Cobrancas } from '../aplicacao/cobrancas.ts'
import type { Relogio } from '../aplicacao/portas.ts'
import { RegraQuebrada } from '../dominio/cobranca.ts'
import { assinaturaConfere } from '../infra/assinatura.ts'

type Pecas = { cobrancas: Cobrancas; dono: (chave: string) => string | undefined; segredoDaOperadora: string; agora: Relogio }

const NovaCobranca = z.strictObject({ centavos: z.int().min(100).max(10_000_000), descricao: z.string().trim().min(1).max(140) })
const Chave = z.string().regex(/^[\w-]{8,100}$/, 'Envie o cabeçalho Idempotency-Key com 8 a 100 letras, números ou hífens')
const Aviso = z.object({ cobranca: z.uuid(), situacao: z.enum(['paga', 'recusada']), centavos: z.int() })

const STATUS = { inexistente: 404, 'chave-reaproveitada': 422, conflito: 409, desequilibrio: 500 }

const responderErro: ErrorRequestHandler = (erro, _req, res, next) => {
  if (res.headersSent) return next(erro)
  const [status, detalhe] =
    erro instanceof RegraQuebrada ? [STATUS[erro.motivo], erro.message]
    : erro instanceof z.ZodError ? [400, z.prettifyError(erro)]
    : erro.expose ? [erro.status, erro.message]
    : [500, 'Erro interno']
  if (status >= 500) console.error(erro)
  res.status(status).type('application/problem+json').send(JSON.stringify({ status, detalhe }))
}

export function criarApp({ cobrancas, dono, segredoDaOperadora, agora }: Pecas) {
  const autenticar: RequestHandler = (req, res, next) => {
    const lojista = dono(req.get('authorization')?.replace(/^Bearer /, '') ?? '')
    if (!lojista) return void res.status(401).json({ status: 401, detalhe: 'Chave de acesso inválida' })
    res.locals.lojista = lojista
    next()
  }

  const app = express().disable('x-powered-by').disable('etag')
  app.get('/saude', (_req, res) => void res.json({ ok: true }))

  // Corpo cru: a assinatura vale para os bytes que chegaram, e não para o objeto refeito.
  app.post('/webhooks/operadora', express.raw({ type: 'application/json', limit: '10kb' }), async (req, res) => {
    const confere = Buffer.isBuffer(req.body) && assinaturaConfere(req.get('x-assinatura') ?? '', req.body, segredoDaOperadora, agora())
    if (!confere) return void res.status(401).json({ status: 401, detalhe: 'Assinatura inválida' })
    await cobrancas.concluir(Aviso.parse(JSON.parse(req.body.toString())))
    res.status(204).end()
  })

  app.post('/cobrancas', autenticar, express.json({ limit: '10kb' }), async (req, res) => {
    const chave = Chave.parse(req.get('idempotency-key') ?? '')
    const { cobranca, repetida } = await cobrancas.cobrar({ lojista: res.locals.lojista, chave, ...NovaCobranca.parse(req.body) })
    res.status(202).location(`/cobrancas/${cobranca.id}`).set('repetida', String(repetida)).json(cobranca)
  })
  app.get('/cobrancas/:id', autenticar, (req, res) => void res.json(cobrancas.buscar(res.locals.lojista, String(req.params.id))))
  app.get('/saldo', autenticar, (_req, res) => void res.json({ centavos: cobrancas.saldo(res.locals.lojista) }))

  app.use((_req, res) => void res.status(404).json({ status: 404, detalhe: 'Endereço não encontrado' }))
  return app.use(responderErro)
}
```

O que olhar:

- **`express.raw` só na rota do webhook.** A assinatura vale para os bytes exatos. Se o `express.json()` rodasse antes, um espaço a menos mudaria a conta.
- **Erros em um lugar só.** As rotas não têm `try`. O Express 5 captura também o erro de função `async` e entrega ao `responderErro`.
- **`strictObject`** recusa campo desconhecido. Quem escrever `centavo` em vez de `centavos` descobre na hora.
- **`404` para cobrança de outra loja.** Responder “proibido” confirmaria que ela existe.

## A montagem

```ts src/montar.ts
import { randomUUIDv7 } from 'node:crypto'
import { criarCobrancas } from './aplicacao/cobrancas.ts'
import { criarConciliacao } from './aplicacao/conciliar.ts'
import { criarEntregador } from './aplicacao/entregador.ts'
import { criarApp } from './http/app.ts'
import { abrirBanco } from './infra/banco.ts'
import { carteiroHttp } from './infra/carteiro-http.ts'
import { cofreEmLote } from './infra/cofre-em-lote.ts'
import { criarLojistas } from './infra/lojistas.ts'
import { operadoraHttp } from './infra/operadora-http.ts'
import { criarTabelas } from './infra/tabelas.ts'

export type Config = {
  banco: string
  operadora: string
  segredoDaOperadora: string
  agora?: () => number
  entregas?: Parameters<typeof criarEntregador>[1]
}

/** O único arquivo que conhece todas as peças. */
export function montar({ banco: caminho, operadora, segredoDaOperadora, agora = Date.now, entregas }: Config) {
  const banco = abrirBanco(caminho)
  const cofre = cofreEmLote(banco, criarTabelas(banco))
  const lojistas = criarLojistas(banco)
  const carteiro = carteiroHttp({ operadora, lojistas, agora })
  const entregador = criarEntregador({ cofre, carteiro, agora }, entregas)
  const cobrancas = criarCobrancas({ cofre, novoId: randomUUIDv7, tocarCampainha: entregador.tocar })
  return {
    banco,
    lojistas,
    entregador,
    cobrancas,
    conciliar: criarConciliacao({ cofre, operadora: operadoraHttp(operadora), cobrancas }),
    app: criarApp({ cobrancas, dono: lojistas.dono, segredoDaOperadora, agora }),
  }
}
```

```ts src/config.ts
import type { Config } from './montar.ts'

export function lerConfig(): Config {
  const { BANCO = 'cobrancas.db', OPERADORA_URL, OPERADORA_SEGREDO } = process.env
  if (!OPERADORA_URL || !OPERADORA_SEGREDO) throw new Error('Defina OPERADORA_URL e OPERADORA_SEGREDO')
  return { banco: BANCO, operadora: OPERADORA_URL, segredoDaOperadora: OPERADORA_SEGREDO }
}
```

```ts src/main.ts
import { lerConfig } from './config.ts'
import { montar } from './montar.ts'

const { app, entregador, banco } = montar(lerConfig())
const porta = Number(process.env.PORT ?? 3000)

const servidor = app.listen(porta, (erro) => {
  if (erro) throw erro
  entregador.ligar()
  console.log(`Cobranças na porta ${porta}`)
})

for (const sinal of ['SIGTERM', 'SIGINT'] as const) {
  process.once(sinal, async () => {
    console.log('Fechando: a porta primeiro, depois o entregador, por último o banco')
    setTimeout(() => process.exit(1), 10_000).unref()
    await new Promise((pronto) => servidor.close(pronto))
    await entregador.desligar()
    banco.close()
  })
}
```

O desligamento segue uma ordem. Primeiro fecha a porta, para não entrar pedido novo. Depois espera as entregas em andamento. O banco fecha por último, porque os dois primeiros ainda precisam dele.

```ts src/cadastrar.ts
import { abrirBanco } from './infra/banco.ts'
import { criarLojistas } from './infra/lojistas.ts'

const [id, url] = process.argv.slice(2)
if (!id || !URL.canParse(url)) throw new Error('Uso: npm run cadastrar -- <loja> <endereço dos avisos>')
console.log(criarLojistas(abrirBanco(process.env.BANCO ?? 'cobrancas.db')).cadastrar(id, url))
```

## Ver funcionando

Em três terminais, com o mesmo `OPERADORA_SEGREDO` nos dois primeiros:

```bash
export OPERADORA_SEGREDO=combinado-com-a-operadora OPERADORA_URL=http://127.0.0.1:4000
node ferramentas/operadora-falsa.ts   # terminal 1
npm start                             # terminal 2
npm run cadastrar -- padaria https://padaria.exemplo/avisos   # terminal 3
```

Com a chave que apareceu no cadastro:

```bash
curl -i http://localhost:3000/cobrancas \
  -H "Authorization: Bearer $CHAVE" -H 'Idempotency-Key: pedido-0042' \
  -H 'Content-Type: application/json' \
  -d '{"centavos":4500,"descricao":"Bolo de aniversário"}'
```

```http
HTTP/1.1 202 Accepted
Location: /cobrancas/01a2ba94-558d-7a4c-a8b6-4b4a51657860
repetida: false

{"id":"01a2ba94-558d-7a4c-a8b6-4b4a51657860","lojista":"padaria","centavos":4500,"descricao":"Bolo de aniversário","situacao":"pendente"}
```

Um instante depois, a cobrança está `paga`, e o `GET /saldo` responde `{"centavos":4365}`: os R$ 45,00 menos a taxa de 2,99%.

> [!nao] Fazer trabalho pesado antes de responder o webhook
>
> Quem avisa costuma esperar poucos segundos e, sem resposta, manda de novo. Aqui o webhook só grava e responde `204`. Avisar a loja fica com o entregador.

> [!atencao] Assinatura não é o fim da história
>
> Um aviso verdadeiro pode chegar duas vezes. A assinatura confere nas duas. Quem impede o dinheiro dobrado é o `null` da função `concluir`, lá no domínio.
