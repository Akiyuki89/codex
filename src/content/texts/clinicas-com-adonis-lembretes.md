> [!definicao]
>
> Uma **fila** guarda trabalho para depois. Aqui ela é uma tabela, e quem trabalha nela é um segundo programa, o **carteiro**. Ele acorda, pega o que já venceu, entrega e marca. O servidor web nunca espera o provedor de mensagens.

> [!analogia] O garçom do rodízio
>
> Uma mesa com cinquenta pessoas chegou antes da sua. Se o garçom só saísse dela com todos satisfeitos, você iria embora com fome. No rodízio, ele deixa algumas fatias em **cada mesa** e segue. A mesa grande come bem, e a pequena termina logo.

```animacao
garcom-do-rodizio-adonisjs
```

## Quando lembrar e quando insistir

```ts app/dominio/lembrete.ts
export type Lembrete = {
  id: number
  telefone: string
  texto: string
  tentativas: number
}

const MINUTO = 60_000
const UM_DIA = 24 * 60 * MINUTO
const ESPERAS = [1, 5, 30, 120].map((minutos) => minutos * MINUTO)

/** Um dia antes da consulta. Se falta menos que isso, agora. Se já passou, nunca. */
export function quandoLembrar(inicio: number, agora: number): number | null {
  return inicio <= agora ? null : Math.max(agora, inicio - UM_DIA)
}

/** Quando tentar de novo depois de uma falha. `null` quer dizer: desista. */
export function proximaTentativa(tentativasFeitas: number, agora: number): number | null {
  const espera = ESPERAS[tentativasFeitas - 1]
  return espera === undefined ? null : agora + espera
}
```

Consulta marcada para daqui a três horas? O lembrete sai agora. Consulta de ontem, lançada só para registro? Nenhum lembrete.

As esperas crescem: 1, 5, 30 e 120 minutos. Um provedor que tropeçou volta em um minuto. Um que caiu de verdade não precisa de gente batendo na porta sem parar.

## O trabalho do carteiro

```ts app/casos/enviar_lembretes.ts
import { inject } from '@adonisjs/core'
import { FilaDeLembretes, Mensageiro } from '#casos/portas'
import { proximaTentativa, type Lembrete } from '#dominio/lembrete'

const LOTE = 50

@inject()
export class EnviarLembretes {
  constructor(
    private fila: FilaDeLembretes,
    private mensageiro: Mensageiro
  ) {}

  /** Envia um lote e devolve quantos lembretes pegou. */
  async executar(agora = Date.now()): Promise<number> {
    const lote = await this.fila.pegar(agora, LOTE)
    await Promise.all(lote.map((lembrete) => this.enviar(lembrete, agora)))
    return lote.length
  }

  private async enviar(lembrete: Lembrete, agora: number) {
    try {
      await this.mensageiro.enviar(`lembrete-${lembrete.id}`, lembrete.telefone, lembrete.texto)
    } catch (erro) {
      const motivo = erro instanceof Error ? erro.message : String(erro)
      const quando = proximaTentativa(lembrete.tentativas, agora)
      return quando === null
        ? this.fila.desistir(lembrete.id, motivo)
        : this.fila.tentarDepois(lembrete.id, quando, motivo)
    }
    await this.fila.enviado(lembrete.id)
  }
}
```

Os 50 do lote saem **ao mesmo tempo**. O gasto aqui é esperar a internet, e esperar por um ou por cinquenta custa quase o mesmo.

A chave `lembrete-31` vai em toda tentativa. Se a mensagem saiu e a resposta se perdeu, o carteiro repete, e o provedor reconhece a chave. Sem essa ajuda do provedor, o tutor pode receber duas mensagens iguais. Entre repetir e esquecer, escolhemos repetir.

## A fila justa

```ts app/adaptadores/lembretes_no_banco.ts
import db from '@adonisjs/lucid/services/db'
import { FilaDeLembretes } from '#casos/portas'
import type { Lembrete } from '#dominio/lembrete'

const DOIS_MINUTOS = 120_000
const POR_CLINICA = 5

/**
 * Pegar e marcar são um comando só, então dois carteiros nunca levam o mesmo lembrete.
 * O lembrete volta para a fila sozinho em dois minutos, caso o carteiro morra no caminho.
 */
const PEGAR = `
  update lembretes set tentativas = tentativas + 1, quando = :agora + ${DOIS_MINUTOS}
  where id in (
    select id from (
      select id, quando,
        row_number() over (partition by clinica_id order by quando, id) as vez
      from lembretes
      where estado = 'esperando' and quando <= :agora
    )
    order by (vez - 1) / ${POR_CLINICA}, quando limit :quantos
  )
  returning id, telefone, texto, tentativas`

export class LembretesNoBanco extends FilaDeLembretes {
  async pegar(agora: number, quantos: number): Promise<Lembrete[]> {
    return db.rawQuery(PEGAR, { agora, quantos })
  }

  async enviado(id: number) {
    await db.from('lembretes').where({ id }).update({ estado: 'enviado', erro: null })
  }

  async tentarDepois(id: number, quando: number, erro: string) {
    await db.from('lembretes').where({ id }).update({ quando, erro })
  }

  async desistir(id: number, erro: string) {
    await db.from('lembretes').where({ id }).update({ estado: 'desistiu', erro })
  }
}
```

O comando tem três ideias. Leia de dentro para fora:

| Parte | O que faz |
| --- | --- |
| `row_number() over (partition by clinica_id ...)` | Numera os lembretes **dentro** de cada clínica: 1, 2, 3... |
| `(vez - 1) / 5` | Agrupa em voltas: os cinco primeiros de cada uma, depois os cinco seguintes |
| `quando = :agora + 2 minutos` | Esconde o lembrete enquanto ele viaja |

A última linha resolve a queda. Ninguém precisa descobrir que o carteiro morreu: o prazo vence, e o lembrete reaparece.

## Por onde a mensagem sai

```ts app/adaptadores/mensageiros.ts
import logger from '@adonisjs/core/services/logger'
import { Mensageiro } from '#casos/portas'

export class MensageiroHttp extends Mensageiro {
  constructor(private endereco: string) {
    super()
  }

  async enviar(chave: string, telefone: string, texto: string) {
    const resposta = await fetch(this.endereco, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'idempotency-key': chave },
      body: JSON.stringify({ telefone, texto }),
      signal: AbortSignal.timeout(5_000),
    })
    await resposta.body?.cancel()
    if (!resposta.ok) throw new Error(`O provedor respondeu ${resposta.status}`)
  }
}

/** Para desenvolver sem conta em provedor nenhum. */
export class MensageiroNaTela extends Mensageiro {
  async enviar(chave: string, telefone: string, texto: string) {
    logger.info({ chave, telefone }, texto)
  }
}
```

O limite de 5 segundos combina com os dois minutos do empréstimo. Se o envio pudesse durar mais que o prazo, outro carteiro pegaria a mesma carta.

## O programa que não termina

```ts commands/lembretes_enviar.ts
import { setTimeout as esperar } from 'node:timers/promises'
import { BaseCommand } from '@adonisjs/core/ace'
import type { CommandOptions } from '@adonisjs/core/types/ace'
import { EnviarLembretes } from '#casos/enviar_lembretes'

export default class LembretesEnviar extends BaseCommand {
  static commandName = 'lembretes:enviar'
  static description = 'Envia os lembretes de consulta que já venceram, até ser desligado'
  static options: CommandOptions = { startApp: true }

  async run() {
    const enviar = await this.app.container.make(EnviarLembretes)
    const parar = new AbortController()
    for (const sinal of ['SIGINT', 'SIGTERM'] as const) process.once(sinal, () => parar.abort())

    this.logger.info('Carteiro de plantão')
    while (!parar.signal.aborted) {
      const pegou = await enviar.executar()
      if (pegou > 0) this.logger.info(`${pegou} lembretes no lote`)
      // Fila vazia: descansa um segundo. O sinal de desligar acorda antes.
      else await esperar(1_000, null, { signal: parar.signal }).catch(() => {})
    }
    this.logger.info('Carteiro terminou o lote e foi embora')
  }
}
```

```bash
node ace lembretes:enviar
```

```text
[ info ] Carteiro de plantão
[ info ] 1 lembretes no lote
Olá, Ana! Mel tem consulta em 10/03 às 14:30, na Patas e Cia.
[ info ] Carteiro terminou o lote e foi embora
```

A última linha apareceu porque pedimos para ele parar com `SIGTERM`, o sinal que os servidores usam ao desligar. Ele termina o que tem na mão e sai. A linha da mensagem está resumida: no terminal, ela vem dentro de um registro com data e telefone.

## As provas

```ts tests/functional/lembretes.spec.ts
import app from '@adonisjs/core/services/app'
import db from '@adonisjs/lucid/services/db'
import { test } from '@japa/runner'
import { EnviarLembretes } from '#casos/enviar_lembretes'
import { FilaDeLembretes, Mensageiro } from '#casos/portas'

const MINUTO = 60_000
const AGORA = 1_000 * MINUTO
let consultaId = 0

class MensageiroDeTeste extends Mensageiro {
  recebidos: string[] = []
  fora = false

  async enviar(chave: string) {
    this.recebidos.push(chave)
    if (this.fora) throw new Error('provedor fora do ar')
  }
}

async function encher(quantos: Record<number, number>) {
  for (const [clinica, total] of Object.entries(quantos)) {
    await db.table('lembretes').multiInsert(
      Array.from({ length: total }, () => ({
        clinica_id: Number(clinica),
        consulta_id: --consultaId,
        telefone: '+554199990000',
        texto: 'oi',
        estado: 'esperando',
        quando: AGORA - 1,
      }))
    )
  }
}

test.group('Lembretes', (group) => {
  group.each.setup(async () => {
    await db.from('lembretes').delete()
  })

  test('dois carteiros nunca levam o mesmo lembrete', async ({ assert }) => {
    await encher({ 901: 120 })
    const mensageiro = new MensageiroDeTeste()
    const fila = await app.container.make(FilaDeLembretes)
    const carteiros = [new EnviarLembretes(fila, mensageiro), new EnviarLembretes(fila, mensageiro)]
    await Promise.all(
      carteiros.map(async (carteiro) => {
        while ((await carteiro.executar(AGORA)) > 0);
      })
    )
    assert.lengthOf(mensageiro.recebidos, 120)
    assert.equal(new Set(mensageiro.recebidos).size, 120)
  })

  test('a clínica grande não faz a pequena esperar', async ({ assert }) => {
    await encher({ 901: 500, 902: 3 })
    const fila = await app.container.make(FilaDeLembretes)
    await fila.pegar(AGORA, 50)
    const pegos = await db.from('lembretes').where({ clinica_id: 902, tentativas: 1 })
    assert.lengthOf(pegos, 3)
  })

  test('com o provedor fora, repete a mesma chave e um dia desiste', async ({ assert }) => {
    await encher({ 901: 1 })
    const mensageiro = new MensageiroDeTeste()
    mensageiro.fora = true
    const carteiro = new EnviarLembretes(await app.container.make(FilaDeLembretes), mensageiro)

    assert.equal(await carteiro.executar(AGORA), 1)
    assert.equal(await carteiro.executar(AGORA + MINUTO - 1), 0, 'ainda está de castigo')
    for (const espera of [1, 6, 36, 156]) await carteiro.executar(AGORA + espera * MINUTO)

    assert.lengthOf(mensageiro.recebidos, 5)
    assert.equal(new Set(mensageiro.recebidos).size, 1)
    assert.lengthOf(await db.from('lembretes').where('estado', 'desistiu'), 1)
  })

  test('se o carteiro morre no caminho, o lembrete volta para a fila', async ({ assert }) => {
    await encher({ 901: 1 })
    const fila = await app.container.make(FilaDeLembretes)
    await fila.pegar(AGORA, 50)
    assert.lengthOf(await fila.pegar(AGORA + MINUTO, 50), 0)
    assert.lengthOf(await fila.pegar(AGORA + 2 * MINUTO, 50), 1)
  })
})
```

O relógio entra como parâmetro. Por isso o teste atravessa 156 minutos de tentativas em poucos milissegundos.

Quando trocamos a ordem da fila por ordem de chegada, só o segundo teste quebrou. Ele é o vigia da justiça.

> [!nao] Mandar a mensagem dentro da rota
>
> Parece direto: marcou, enviou. Aí o provedor demora oito segundos, a recepção clica de novo e nada garante que as duas coisas aconteçam juntas. Grave a intenção no banco e deixe a entrega para quem pode esperar.

> [!atencao] Por que não a fila pronta
>
> O Adonis tem um pacote de [filas](/conceitos/filas-no-adonis), ainda marcado como experimental. Ficamos com uma tabela nossa por três motivos: ela entra na transação da consulta, o cancelamento encontra o lembrete pelo número da consulta, e a divisão por clínica é uma linha de SQL. Com muitos tipos de trabalho, o pacote passa a valer mais.
