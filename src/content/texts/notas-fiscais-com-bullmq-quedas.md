> [!definicao]
>
> Uma tarefa **travada** (*stalled*) é a que estava com alguém que sumiu. O BullMQ descobre porque o operário parou de renovar a **trava**, um aviso com prazo que diz "estou com esta".

> [!analogia] O livro da biblioteca
>
> Quem pega um livro tem sete dias, e pode **renovar** quantas vezes quiser. Quem some não renova. Passado o prazo, a biblioteca não vai atrás de explicações: põe o livro de volta na lista e empresta ao próximo.

```animacao
livro-da-biblioteca-bullmq
```

## Quatro quedas

| O que cai | O que acontece | Quem conserta |
| --- | --- | --- |
| O operário, sem aviso | A trava vence em 30 segundos, e uma ronda procura as vencidas a cada 30 | Outro operário pega a nota |
| O operário, com aviso | Ele termina o que tem na mão e sai | Ninguém precisa |
| Uma nota, seis vezes | Vai para as mortas, e o lote espera | Uma pessoa, com um pedido |
| O Redis, com tudo dentro | A fila some | A ronda do `recolher` |

## A Secretaria que falha de propósito

Para provocar as falhas, os testes usam um serviço de mentira:

```ts testes/vizinhos.ts
import { createServer } from 'node:http'
import { json } from 'node:stream/consumers'
import { setTimeout as esperar } from 'node:timers/promises'

/** Faz de conta que é a Secretaria da Fazenda e o serviço de e-mail. Sabe falhar de propósito. */
export function criarVizinhos({ porSegundo = Infinity, demora = 0 } = {}) {
  const estado = {
    foraDoAr: false,
    quebrada: false, // responde 500 a tudo
    engolir: new Set<string>(), // autoriza e corta a conexão antes de responder
    autorizacoes: new Map<string, string>(), // nota → protocolo
    repetidas: 0,
    recusasPorPressa: 0,
    correio: new Map<string, string>(),
    aoAutorizar: (_id: string) => {},
  }
  let segundo = 0
  let neste = 0

  const servidor = createServer(async (req, res) => {
    const corpo = (await json(req)) as Record<string, string>
    const responder = (status: number, conteudo: unknown = {}, cabecalhos = {}) =>
      void res.writeHead(status, { 'content-type': 'application/json', ...cabecalhos }).end(JSON.stringify(conteudo))

    if (req.url === '/correio') {
      estado.correio.set(String(req.headers['idempotency-key']), corpo.texto)
      return responder(200)
    }
    if (estado.foraDoAr) return responder(503, {}, { 'retry-after': '1' })
    if (estado.quebrada) return responder(500)
    const agora = Math.floor(Date.now() / 1_000)
    if (agora !== segundo) [segundo, neste] = [agora, 0]
    if (++neste > porSegundo) {
      estado.recusasPorPressa++
      return responder(429, {}, { 'retry-after': '1' })
    }
    await esperar(demora)
    if (corpo.cliente === '00000000000000') return responder(422, { recusa: 'Cliente bloqueado' })

    const { id } = corpo
    if (estado.autorizacoes.has(id)) estado.repetidas++
    else {
      estado.autorizacoes.set(id, `P${estado.autorizacoes.size + 1}`)
      estado.aoAutorizar(id)
    }
    if (estado.engolir.delete(id)) return void res.destroy()
    responder(200, { protocolo: estado.autorizacoes.get(id) })
  })
  return { servidor, estado }
}

if (import.meta.main) {
  const { servidor, estado } = criarVizinhos({ porSegundo: 20, demora: 200 })
  servidor.listen(4_000, () => console.log('Vizinhos na porta 4000'))
  process.on('SIGUSR2', () => console.log('Secretaria', (estado.foraDoAr = !estado.foraDoAr) ? 'fora do ar' : 'de volta'))
  process.once('SIGTERM', () => process.exit())
}
```

O `engolir` é o caso mais traiçoeiro: a nota **foi** autorizada, e a conexão é cortada antes da resposta. Do lado de cá, parece que nada aconteceu.

## Os testes das quedas

```ts testes/quedas.test.ts
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { criarFabrica } from '../src/aplicacao/fabrica.ts'
import { arquivoNoSqlite } from '../src/infra/arquivo-no-sqlite.ts'
import { esteiraNoBullmq } from '../src/infra/esteira-no-bullmq.ts'
import { ligarOperarios } from '../src/infra/operarios.ts'
import { montarOperarios } from '../src/montar.ts'
import { ate, criarMundo, rascunhos } from './base.ts'

const nada = async () => {}

/** Uma fábrica com postos de mentira, para falhar onde o teste quiser. */
async function preparar(opcoes = {}) {
  const { ajustes, estado } = await criarMundo()
  const arquivo = arquivoNoSqlite(ajustes.arquivo, ajustes.empresas)
  const esteira = esteiraNoBullmq(ajustes.redis, ajustes.prefixo, opcoes)
  await esteira.pronta()
  const pecas = { arquivo, esteira, assinador: { assinar: async () => 'ok' }, secretaria: { autorizar: async () => ({ protocolo: 'P1' }) }, correio: { mandar: nada } }
  const turno = (trocas: Partial<typeof pecas>, ritmo = {}) =>
    ligarOperarios(ajustes.redis, criarFabrica({ ...pecas, ...trocas }), esteira, { porSegundo: 1_000, juntas: 5, ...ritmo }, ajustes.prefixo)
  const fim = async () => {
    await esteira.fechar()
    arquivo.fecharArquivo()
  }
  return { ajustes, estado, arquivo, esteira, pecas, turno, fim }
}

test('a esteira cai depois de o lote ser salvo: alguém recolhe mais tarde', async () => {
  const { ajustes, arquivo, pecas, esteira, fim } = await preparar()
  const quebrada = { enviar: async () => Promise.reject(new Error('Redis fora do ar')), tem: async () => false }
  await criarFabrica({ ...pecas, esteira: quebrada }).receber('l1', 'padaria', rascunhos(3))
  assert.equal(await esteira.tem('l1'), false)

  const operarios = await montarOperarios(ajustes, { porSegundo: 1_000, juntas: 5 }) // a primeira ronda é ao ligar
  await ate(() => arquivo.resumo('l1')!.fechado)
  await operarios.desligar()
  assert.equal(await esteira.filas.lotes.getJobSchedulersCount(), 1)
  await fim()
})

test('o Redis perde tudo no meio do lote: a esteira renasce do arquivo', async () => {
  const { ajustes, estado, arquivo, esteira, pecas, fim } = await preparar()
  await criarFabrica(pecas).receber('l1', 'padaria', rascunhos(40))
  const primeiro = await montarOperarios(ajustes, { porSegundo: 20, juntas: 5 })
  await ate(() => arquivo.resumo('l1')!.entregues >= 10)
  await primeiro.desligar()
  for (const fila of Object.values(esteira.filas)) await fila.obliterate({ force: true })

  const segundo = await montarOperarios(ajustes, { porSegundo: 1_000, juntas: 5 })
  await ate(() => arquivo.resumo('l1')!.fechado)
  assert.equal(estado.autorizacoes.size, 40)
  assert.equal(estado.repetidas, 0) // as que já estavam prontas não foram pedidas de novo
  await segundo.desligar()
  await fim()
})

test('seis falhas: a nota vai para as mortas, e volta quando alguém manda', async () => {
  const { arquivo, esteira, pecas, turno, fim } = await preparar({ backoff: { type: 'fixed', delay: 10 } })
  let quebrada = true
  let chamadas = 0
  const secretaria = { autorizar: async () => (chamadas++, quebrada ? Promise.reject(new Error('respondeu 500')) : { protocolo: 'P9' }) }
  const { desligar } = turno({ secretaria })
  await criarFabrica(pecas).receber('l1', 'padaria', rascunhos(1))

  await ate(async () => (await esteira.mortas.getWaitingCount()) === 1)
  assert.equal(chamadas, 6)
  const [morta] = await esteira.mortas.getJobs(['waiting'])
  assert.deepEqual(morta.data, { posto: 'autorizacao', job: 'autorizacao-padaria-1', motivo: 'respondeu 500' })
  assert.equal(arquivo.resumo('l1')!.fechado, false) // o lote espera por ela

  quebrada = false
  assert.equal(await esteira.ressuscitar(morta.id!), true)
  await ate(() => arquivo.resumo('l1')!.fechado)
  assert.equal(arquivo.nota('padaria-1')!.protocolo, 'P9')
  await desligar()
  await fim()
})

test('o operário some com a nota na mão, e outro termina o serviço', async () => {
  const { arquivo, pecas, turno, fim } = await preparar()
  const trava = { lockDuration: 500, stalledInterval: 500 }
  let pegou = false
  const sumido = turno({ correio: { mandar: () => ((pegou = true), new Promise(() => {})) } }, trava)
  await criarFabrica(pecas).receber('l1', 'padaria', rascunhos(1))
  await ate(() => pegou)
  await Promise.all(sumido.operarios.map((o) => o.close(true))) // cai sem terminar e sem avisar

  const outro = turno({}, trava)
  await ate(() => arquivo.resumo('l1')!.fechado)
  await outro.desligar()
  await fim()
})

test('ao desligar, termina a nota que está na mão', async () => {
  const { arquivo, pecas, turno, fim } = await preparar()
  let pegou = false
  const correio = { mandar: () => ((pegou = true), new Promise<void>((pronto) => setTimeout(pronto, 400))) }
  const { desligar } = turno({ correio })
  await criarFabrica(pecas).receber('l1', 'padaria', rascunhos(1))
  await ate(() => pegou)
  await desligar()
  assert.equal(arquivo.nota('padaria-1')!.situacao, 'entregue')
  await fim()
})
```

### O que cada um prova

1. **A esteira cai depois de o lote ser salvo.** O lote fica no arquivo, e a primeira ronda o recolhe. Dois programas ligados criam uma agenda só.
2. **O Redis perde tudo.** Apagamos as filas com o lote pela metade. A ronda refaz a árvore inteira. As notas prontas passam direto, porque cada posto confere a situação, e a Secretaria não vê **nenhum** pedido repetido.
3. **Seis falhas.** A nota morre, o lote continua aberto. Depois do conserto, o mesmo lote fecha, porque a tarefa ressuscitada ainda é filha do fluxo.
4. **O operário some.** O `close(true)` larga tudo sem devolver a nota. Com a trava encurtada para meio segundo, outro termina em pouco mais de um.
5. **Desligar com calma.** A entrega leva 400 ms, o aviso chega no meio, e a nota sai entregue.

## A lista de mortas

O BullMQ já guarda as tarefas que falharam, espalhadas por fila. A nossa fila `mortas` junta todas num lugar, com o motivo. Ninguém trabalha nela: é um **quadro de avisos**.

```bash
curl localhost:3000/mortas
curl -X POST localhost:3000/mortas/morta-autorizacao-padaria-1
```

O segundo comando chama o `ressuscitar`, que zera as tentativas e devolve a tarefa à fila original. Conserte a causa antes: ressuscitar sem consertar é só morrer de novo, seis tentativas depois.

> [!nao] Prender o programa numa conta longa
>
> O operário renova a trava de tempos em tempos, na mesma linha principal que faz o trabalho. Uma conta de um minuto sem pausa **impede a renovação**. O BullMQ acha que ele sumiu e dá a nota a outro, com o primeiro ainda trabalhando. Conta pesada vai para uma thread.

> [!atencao] O aviso de morte pode se perder
>
> A fila `mortas` é preenchida por um aviso que o operário recebe ao falhar. Se ele cair naquele instante, a tarefa falhou e não entrou no quadro. Ela continua contada em `/filas`, no campo `failed`. O alerta de produção deve olhar **esse** número.
