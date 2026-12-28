> [!definicao]
>
> A **caixa de saída** (*outbox*) é uma tabela com os recados que o sistema precisa mandar para fora. O recado entra nela **junto** com a mudança que o causou. Um **entregador** lê a tabela e faz as entregas depois.

> [!analogia] A bandeja e o mensageiro
>
> No escritório, quem escreve a carta não sai correndo para o correio. Ela vai para a **bandeja de saída**, e o mensageiro passa e recolhe. Se ele ficar doente, as cartas **continuam na bandeja**, e outro mensageiro leva. Se o destinatário não atende, a carta volta para a bandeja e sai mais tarde.

```animacao
bandeja-e-mensageiro-express
```

## Por que não mandar direto

| Ordem | Se o servidor cair no meio |
| --- | --- |
| Grava e depois manda | A cobrança existe, e a operadora nunca soube |
| Manda e depois grava | A operadora cobrou, e nós não sabemos |
| Grava os dois juntos, e o entregador manda | O recado está no banco, e sai quando o servidor voltar |

Banco de dados e internet não cabem na mesma transação. A caixa de saída troca esse problema impossível por um que tem solução: **insistir até conseguir**.

## O entregador

```ts src/aplicacao/entregador.ts
import { setTimeout as esperar } from 'node:timers/promises'
import type { Carteiro, Cofre, Mensagem, Relogio } from './portas.ts'

type Pecas = { cofre: Cofre; carteiro: Carteiro; agora: Relogio; sortear?: () => number }

const EMPRESTIMO = 2 * 60_000
const TENTATIVAS = 20 // com a espera crescente, umas sete horas

/** Esvazia a caixa de saída sem deixar um destino lento atrasar os outros. */
export function criarEntregador(
  { cofre, carteiro, agora, sortear = Math.random }: Pecas,
  { porDestino = 16, primeiraEspera = 1_000, ronda = 500 } = {},
) {
  const filas = new Map<string, { esperando: Mensagem[]; saindo: number }>()
  let ligado = false
  let campainha = Promise.withResolvers<void>()
  let turno: Promise<void> | undefined

  const tocar = () => campainha.resolve()

  async function entregar(m: Mensagem) {
    try {
      await carteiro.entregar(m)
      await cofre.transacao((t) => t.saida.apagar(m.id))
    } catch (erro) {
      const n = m.tentativas + 1
      const pausa = Math.min(primeiraEspera * 2 ** n, 3_600_000) * (0.5 + sortear() / 2)
      await cofre.transacao((t) => t.saida.adiar(m.id, n < TENTATIVAS ? agora() + pausa : null, String(erro)))
    }
  }

  function andar(destino: string) {
    const fila = filas.get(destino)!
    while (ligado && fila.saindo < porDestino && fila.esperando.length > 0) {
      const mensagem = fila.esperando.shift()!
      if (fila.esperando.length === porDestino) tocar() // a fila está acabando: hora de buscar mais
      fila.saindo++
      // Se até a anotação falhar, o empréstimo vence e a mensagem volta sozinha.
      entregar(mensagem)
        .catch((erro) => console.error('Entrega sem anotação', erro))
        .finally(() => (fila.saindo--, andar(destino)))
    }
    if (fila.saindo === 0) filas.delete(destino)
  }

  async function trabalhar() {
    while (ligado) {
      campainha = Promise.withResolvers()
      const menos = [...filas].filter(([, f]) => f.esperando.length > porDestino).map(([destino]) => destino)
      const novas = await cofre
        .transacao((t) => t.saida.pegar({ agora: agora(), devolverEm: agora() + EMPRESTIMO, limite: 200, menos }))
        .catch((erro) => (console.error('Caixa de saída indisponível', erro), []))
      for (const m of novas) filas.getOrInsertComputed(m.destino, () => ({ esperando: [], saindo: 0 })).esperando.push(m)
      for (const destino of new Set(novas.map((m) => m.destino))) andar(destino)
      if (novas.length === 0) await Promise.race([campainha.promise, esperar(ronda)])
    }
  }

  return {
    tocar,
    ligar() {
      ligado = true
      turno = trabalhar()
    },
    /** Para de pegar trabalho novo e espera quem já saiu voltar. */
    async desligar() {
      ligado = false
      tocar()
      await turno
      while (filas.size > 0 && [...filas.values()].some((f) => f.saindo > 0)) await esperar(10)
    },
  }
}
```

São quatro ideias em um arquivo:

1. **Empréstimo.** Ao pegar um recado, ele fica reservado por dois minutos. Entregou, apaga. Morreu no caminho, o prazo vence, e o recado reaparece.
2. **Fila por destino.** Cada loja tem até dezesseis entregas simultâneas. O parâmetro `menos` diz ao banco: “não me traga mais nada das lojas que já estão com fila”.
3. **Espera crescente e sorteada.** Até dois segundos, até quatro, até oito, com teto de uma hora. O sorteio espalha as novas tentativas, para uma loja que voltou do ar não ser atropelada.
4. **Campainha.** `tocar` acorda o entregador na hora em que há recado novo. A ronda a cada meio segundo cobre o que a campainha não vê, como um recado deixado por outro processo.

Depois de vinte tentativas, umas sete horas, o recado fica **parado**, com o último erro anotado, à espera de alguém. Apagá-lo seria esconder um problema de dinheiro.

## O carteiro

O entregador decide **quando**. O carteiro sabe **como**:

```ts src/infra/carteiro-http.ts
import type { Carteiro, Relogio } from '../aplicacao/portas.ts'
import { assinar } from './assinatura.ts'
import type { Lojistas } from './lojistas.ts'

type Config = { operadora: string; lojistas: Pick<Lojistas, 'endereco'>; agora: Relogio; limite?: number }

export function carteiroHttp({ operadora, lojistas, agora, limite = 5_000 }: Config): Carteiro {
  async function enviar(url: string, corpo: string, extras: Record<string, string>) {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json', ...extras },
      body: corpo,
      redirect: 'error', // o aviso vai para o endereço cadastrado, e para nenhum outro
      signal: AbortSignal.timeout(limite),
    })
    await res.body?.cancel()
    if (!res.ok) throw new Error(`${url} respondeu ${res.status}`)
  }

  return {
    async entregar(m) {
      // A chave é a mesma em toda tentativa: é ela que torna seguro repetir.
      if (m.tipo === 'cobrar') return enviar(`${operadora}/cobrancas`, m.corpo, { 'idempotency-key': JSON.parse(m.corpo).cobranca })

      const loja = lojistas.endereco(m.destino.replace('lojista:', ''))
      if (!loja) throw new Error(`Sem endereço para ${m.destino}`)
      await enviar(loja.url, m.corpo, { 'x-evento': String(m.id), 'x-assinatura': assinar(m.corpo, loja.segredo, agora()) })
    },
  }
}
```

Repare que a chave enviada à operadora é o **número da cobrança**, igual em toda tentativa. O perigo que resolvemos na nossa porta existe também na porta dela.

## Uma operadora cheia de defeitos

Para testar, precisamos de alguém do outro lado que falhe quando mandarmos:

```ts ferramentas/operadora-falsa.ts
import { once } from 'node:events'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { text } from 'node:stream/consumers'
import { setTimeout as esperar } from 'node:timers/promises'
import { assinar } from '../src/infra/assinatura.ts'

type Opcoes = { avisarEm: string; segredo: string; demora?: number; falhar?: (vez: number) => boolean; perderAviso?: (id: string) => boolean }

/** Imita a empresa que cobra o cartão, com os defeitos que ela tem na vida real. */
export async function operadoraFalsa({ avisarEm, segredo, demora = 20, falhar = () => false, perderAviso = () => false }: Opcoes, porta = 0) {
  const cobradas = new Map<string, { centavos: number; situacao: 'paga' | 'recusada' }>()
  let pedidos = 0

  async function avisar(cobranca: string) {
    if (perderAviso(cobranca)) return
    const corpo = JSON.stringify({ cobranca, ...cobradas.get(cobranca) })
    await fetch(avisarEm, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-assinatura': assinar(corpo, segredo, Date.now()) },
      body: corpo,
    }).catch(() => {}) // esta operadora não insiste
  }

  const servidor = createServer(async (req, res) => {
    const { pathname, searchParams } = new URL(req.url!, 'http://local')
    if (pathname === '/extrato') {
      const [desde, ate] = [searchParams.get('desde')!, searchParams.get('ate')!]
      for (const id of [...cobradas.keys()].sort())
        if (id > desde && id < ate) res.write(`${JSON.stringify({ cobranca: id, ...cobradas.get(id) })}\n`)
      return void res.end()
    }
    const { cobranca, centavos } = JSON.parse(await text(req))
    await esperar(demora)
    // Centavos terminados em 13 são recusados: um azar fácil de provocar no teste.
    if (!cobradas.has(cobranca)) cobradas.set(cobranca, { centavos, situacao: centavos % 100 === 13 ? 'recusada' : 'paga' })
    if (falhar(++pedidos)) return void res.writeHead(503).end() // cobrou, mas a resposta se perdeu
    res.writeHead(202).end()
    void avisar(cobranca)
  }).listen(porta, '127.0.0.1')
  await once(servidor, 'listening')

  return {
    url: `http://127.0.0.1:${(servidor.address() as AddressInfo).port}`,
    cobradas,
    pedidos: () => pedidos,
    fechar: () => (servidor.closeAllConnections(), servidor.close()),
  }
}

if (import.meta.main) {
  const { API_URL = 'http://127.0.0.1:3000', OPERADORA_SEGREDO = '' } = process.env
  const { url } = await operadoraFalsa({ avisarEm: `${API_URL}/webhooks/operadora`, segredo: OPERADORA_SEGREDO }, 4000)
  console.log(`Operadora de mentira em ${url}`)
}
```

`falhar` é o defeito mais traiçoeiro: ela **cobra** e responde `503`. Para quem está do lado de cá, parece que nada aconteceu.

> [!nao] Achar que a entrega acontece uma vez só
>
> Se a loja recebeu e a resposta se perdeu, o recado vai de novo. A garantia da caixa de saída é **pelo menos uma vez**. Por isso cada aviso leva um número no cabeçalho `x-evento`, e quem recebe guarda os números que já viu.

> [!atencao] Precisa de uma ferramenta de filas?
>
> Uma tabela resolve enquanto um banco dá conta, e aqui são milhares de recados por segundo. [RabbitMQ](/tecnologias/rabbitmq) e [BullMQ](/tecnologias/bullmq) entram quando muitos sistemas consomem os mesmos recados. A tabela continua necessária: é dela que o recado sai para a fila sem risco de se perder.
