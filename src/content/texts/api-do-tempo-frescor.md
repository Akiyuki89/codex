> [!definicao]
>
> **Cache** é guardar uma resposta para usar de novo. A parte difícil é decidir **até quando ela serve**, e o que dizer quando já não serve tanto.

> [!analogia] O pão da padaria
>
> Pão de agora vai para o balcão. O de duas horas atrás ainda vai, enquanto **outra fornada assa**. O de ontem só sai se o forno quebrou, com a plaquinha **"pão de ontem"**. O da semana passada vai para o lixo, mesmo que não haja outro.

```animacao
fornada-de-pao-api-tempo
```

## As quatro fases

| Idade | Fase | O que o servidor faz |
| --- | --- | --- |
| até 1 minuto | fresca | Responde da gaveta |
| até 3 minutos | morna | Responde da gaveta e renova por trás |
| até 1 hora | emergência | Pergunta de novo. Se falhar, usa a guardada com aviso |
| mais de 1 hora | vencida | Pergunta de novo. Se falhar, admite que não tem |

A fase morna tem nome em inglês: *stale-while-revalidate*, "velho enquanto confere". O primeiro cliente depois do minuto não paga pela espera. Ninguém paga.

## O código

```ts src/aplicacao/consulta.ts
import { frescorDe, type Leitura } from '../dominio/leitura.ts'

/** De onde vêm as leituras. Quem consulta não sabe se é rede, arquivo ou teste. */
export interface Fonte {
  ler(estacao: string): Promise<Leitura>
}

export interface Achado {
  leitura: Leitura
  idade: number // segundos desde a última conversa com a estação
  antiga: boolean // a estação falhou e isto é o que restou
  daGaveta: boolean
}

export class Consulta {
  readonly #gaveta = new Map<string, { leitura: Leitura; em: number }>()
  readonly #conversas = new Map<string, Promise<Leitura>>()
  readonly #fonte: Fonte
  readonly #agora: () => number

  constructor(fonte: Fonte, agora = Date.now) {
    this.#fonte = fonte
    this.#agora = agora
  }

  async obter(estacao: string, prazo: number): Promise<Achado> {
    const guardada = this.#gaveta.get(estacao)
    const idade = guardada ? (this.#agora() - guardada.em) / 1000 : Infinity
    const frescor = frescorDe(idade)

    if (guardada && frescor === 'fresca') return { leitura: guardada.leitura, idade, antiga: false, daGaveta: true }
    if (guardada && frescor === 'morna') {
      this.#buscar(estacao).catch(() => {}) // renova sem fazer ninguém esperar
      return { leitura: guardada.leitura, idade, antiga: false, daGaveta: true }
    }
    try {
      return { leitura: await comPrazo(this.#buscar(estacao), prazo), idade: 0, antiga: false, daGaveta: false }
    } catch (erro) {
      if (guardada && frescor === 'emergencia') return { leitura: guardada.leitura, idade, antiga: true, daGaveta: true }
      throw erro
    }
  }

  /** Cem pedidos ao mesmo tempo pela mesma estação viram uma conversa só. */
  #buscar(estacao: string): Promise<Leitura> {
    const emCurso = this.#conversas.get(estacao)
    if (emCurso) return emCurso
    const conversa = this.#fonte
      .ler(estacao)
      .then((leitura) => {
        this.#gaveta.set(estacao, { leitura, em: this.#agora() })
        return leitura
      })
      .finally(() => this.#conversas.delete(estacao))
    this.#conversas.set(estacao, conversa)
    return conversa
  }
}

/** Desiste de esperar, sem cancelar a conversa: a resposta atrasada ainda serve ao próximo. */
function comPrazo<T>(promessa: Promise<T>, ms: number): Promise<T> {
  const { promise, resolve, reject } = Promise.withResolvers<T>()
  const alarme = setTimeout(() => reject(new Error('demorou demais')), ms)
  promessa.then(resolve, reject).finally(() => clearTimeout(alarme))
  return promise
}
```

Para onde olhar:

- **`Fonte` é um contrato.** Esta classe não sabe que existe rede. Nos testes, a fonte é uma função de duas linhas.
- **`agora` entra pelo construtor.** O teste adianta o relógio uma hora sem esperar uma hora.
- **`.catch(() => {})`** na renovação por trás. Ninguém está esperando por ela, e um erro sem dono derruba o processo do Node.
- **`antiga: true`** sai daqui e chega até o corpo da resposta. A informação não se perde no caminho.

## Cem perguntas, uma conversa

A leitura vence às 12h00. Nesse segundo, cem clientes pedem. Sem cuidado, a estação recebe cem perguntas iguais, justo quando está lenta. Isso se chama **estouro de cache**, ou *cache stampede*.

`#conversas` guarda a **promessa**, e não a resposta. Quem chega depois encontra a conversa em andamento e espera por ela junto com os outros. Quando termina, `finally` limpa o lugar.

## Desistir sem desligar

`comPrazo` tem um detalhe que muda tudo: o cliente para de esperar, mas a conversa **continua**. Se a estação responder com atraso, a leitura vai para a gaveta, e o próximo cliente a encontra pronta.

Cancelar pareceria mais limpo. Só que uma estação sempre um pouco mais lenta que o prazo nunca seria lida, e todo pedido recomeçaria do zero.

## Várias estações de uma vez

```ts src/aplicacao/painel.ts
import type { Leitura } from '../dominio/leitura.ts'
import type { Consulta } from './consulta.ts'

export interface Painel {
  leituras: (Leitura & { antiga: boolean })[]
  faltando: { estacao: string; motivo: string }[]
  idade: number // a da leitura mais velha
  daGaveta: boolean
}

/** Junta várias estações. Quem não respondeu no prazo aparece na lista do que falta. */
export async function montarPainel(consulta: Consulta, estacoes: readonly string[], prazo: number): Promise<Painel> {
  const painel: Painel = { leituras: [], faltando: [], idade: 0, daGaveta: true }
  const respostas = await Promise.allSettled(estacoes.map((e) => consulta.obter(e, prazo)))
  for (const [i, r] of respostas.entries()) {
    if (r.status === 'rejected') {
      painel.faltando.push({ estacao: estacoes[i]!, motivo: (r.reason as Error).message })
      continue
    }
    const { leitura, idade, antiga, daGaveta } = r.value
    painel.leituras.push({ ...leitura, antiga })
    painel.idade = Math.max(painel.idade, Math.floor(idade))
    painel.daGaveta &&= daGaveta
  }
  return painel
}
```

`Promise.all` desiste de tudo no primeiro erro. `Promise.allSettled` espera todos e conta como cada um terminou. É a diferença entre uma tela de erro e 38 estações na tela com o aviso de que faltam duas.

A `idade` do painel é a da leitura **mais velha**. Dizer a média, ou a mais nova, esconderia o pior caso.

## Conferir sem esperar uma hora

```ts testes/gaveta.test.ts
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { setTimeout as esperar } from 'node:timers/promises'
import { Consulta } from '../src/aplicacao/consulta.ts'
import { type Leitura, lerLeitura } from '../src/dominio/leitura.ts'
import { Disjuntor } from '../src/infra/disjuntor.ts'

const leitura = (temperatura: number): Leitura => ({ estacao: 'e01', temperatura, umidade: 50, vento: 5, medidaEm: '2026-01-01T12:00:00.000Z' })

test('leitura impossível não entra', () => {
  assert.throws(() => lerLeitura('e01', { ...leitura(999) }), /impossível/)
  assert.throws(() => lerLeitura('e01', null), /impossível/)
  assert.throws(() => lerLeitura('e01', { ...leitura(20), medidaEm: 'ontem' }), /sem hora/)
})

test('a vida de uma leitura: fresca, morna, emergência e vencida', async () => {
  let agora = 0
  let chamadas = 0
  let fora = false
  const fonte = {
    ler: async () => {
      chamadas++
      if (fora) throw new Error('fora do ar')
      return leitura(chamadas)
    },
  }
  const consulta = new Consulta(fonte, () => agora)
  const em = async (segundos: number) => {
    agora = segundos * 1000
    const { leitura, antiga } = await consulta.obter('e01', 100)
    return [leitura.temperatura, antiga]
  }
  assert.deepEqual(await em(0), [1, false])
  assert.deepEqual(await em(59), [1, false])
  assert.equal(chamadas, 1, 'fresca: nem pergunta')
  assert.deepEqual(await em(70), [1, false], 'morna: responde a velha')
  assert.equal(chamadas, 2, 'e renova por trás')
  assert.deepEqual(await em(71), [2, false])
  fora = true
  assert.deepEqual(await em(1000), [2, true], 'emergência: avisa que é antiga')
  await assert.rejects(em(5000), /fora do ar/, 'vencida: não inventa')
})

test('cem pedidos juntos viram uma conversa, e a resposta atrasada fica guardada', async () => {
  let chamadas = 0
  const consulta = new Consulta({ ler: async () => (chamadas++, await esperar(60), leitura(21)) })
  const juntos = await Promise.allSettled(Array.from({ length: 100 }, () => consulta.obter('e01', 20)))
  assert.ok(juntos.every((r) => r.status === 'rejected'), 'ninguém espera além do prazo')
  await esperar(60)
  assert.equal((await consulta.obter('e01', 20)).leitura.temperatura, 21)
  assert.equal(chamadas, 1)
})

test('o disjuntor abre, espera e testa com uma tentativa', async () => {
  let agora = 0
  let chamadas = 0
  const disjuntor = new Disjuntor({ limite: 3, pausa: 1000, agora: () => agora })
  const falhar = () => disjuntor.chamar(async () => (chamadas++, Promise.reject(new Error('não'))))
  for (let i = 0; i < 10; i++) await assert.rejects(falhar())
  assert.equal(chamadas, 3)
  agora = 1000
  await assert.rejects(falhar(), /não/)
  await assert.rejects(falhar(), /em pausa/)
  assert.equal(chamadas, 4)
  agora = 2000
  assert.equal(await disjuntor.chamar(async () => 'voltou'), 'voltou')
})
```

O teste **"a vida de uma leitura"** percorre as quatro fases em cerca de um milissegundo. O relógio é uma variável, e `em(1000)` quer dizer "agora se passaram mil segundos".

Em **"cem pedidos juntos"**, os cem desistem no prazo. A conversa segue, e o próximo encontra a leitura pronta, sem nova pergunta.

> [!nao] Chamar o velho de atual
>
> Se a resposta antiga sai igual à nova, o cache virou uma máquina de mentir. Quem decide se dá para voar com um vento medido há quarenta minutos é quem lê, e para isso precisa saber.

> [!atencao] A gaveta mora na memória
>
> Reiniciou, esvaziou. Com três cópias do servidor, há três gavetas, e cada uma faz as suas perguntas. Para quarenta estações, isso é aceitável. Com milhares, um cache dividido, como o Redis, passa a valer a pena.
