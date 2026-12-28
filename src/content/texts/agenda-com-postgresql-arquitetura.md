> [!definicao]
>
> **Arquitetura limpa** é pôr cada decisão no lugar que tem as informações para tomá-la, e deixar as ferramentas do lado de fora. Aqui, isso significa **dividir as regras** entre o programa e o banco.

> [!analogia] O porteiro e o síndico
>
> O porteiro olha a pessoa que chegou: tem convite, está vestida, é a hora da festa? Ele decide **só com o que está na frente dele**. Se o salão já está reservado, quem sabe é o síndico, que tem **o livro de todos os moradores**. O domínio é o porteiro. O banco é o síndico.

```animacao
porteiro-e-sindico-postgresql
```

## Quem decide o quê

| Regra | Depende de | Fica |
| --- | --- | --- |
| A consulta dura de 10 minutos a 4 horas | Só do pedido | No domínio |
| Não se marca no passado | Do pedido e da hora | No domínio |
| A clínica atende das 7h às 21h | Só do pedido | No domínio |
| A médica não pode estar em dois lugares | **Das outras consultas** | No banco |
| Uma clínica não vê a outra | **De quem pergunta** | No banco |

O critério cabe numa frase: se é preciso olhar outras linhas para responder, a regra é do banco. Fora dele, entre olhar e gravar sempre cabe alguém no meio.

## O domínio

```ts src/dominio/consulta.ts
export type Pedido = {
  id: string
  profissional: number
  paciente: number
  inicio: Date
  minutos: number
}
export type Consulta = Pedido & { dia: string; fim: Date; situacao: 'marcada' | 'realizada' | 'cancelada' }
export type Horario = { profissional: number; nome: string; inicio: Date; fim: Date }

const FRASES = {
  ocupado: 'Esse horário acabou de ser ocupado',
  passado: 'Esse horário já passou',
  duracao: 'A consulta dura de 10 minutos a 4 horas, de 5 em 5',
  expediente: 'A clínica atende das 7h às 21h',
  desconhecido: 'Paciente ou profissional não é desta clínica',
  inexistente: 'Essa consulta não existe',
}
export class RegraQuebrada extends Error {
  readonly motivo: keyof typeof FRASES
  constructor(motivo: keyof typeof FRASES) {
    super(FRASES[motivo])
    this.motivo = motivo
  }
}

const relogio = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Sao_Paulo',
  dateStyle: 'short',
  timeStyle: 'short',
  hourCycle: 'h23',
})

/** O dia e a hora que o paciente vê no relógio da parede, esteja o servidor onde estiver. */
export function naParede(data: Date) {
  const [dia, hora] = relogio.format(data).split(', ')
  return { dia, hora }
}

export function planejar(pedido: Pedido, agora: Date): Consulta {
  const { inicio, minutos } = pedido
  if (minutos < 10 || minutos > 240 || minutos % 5 !== 0) throw new RegraQuebrada('duracao')
  if (inicio <= agora) throw new RegraQuebrada('passado')
  const fim = new Date(inicio.getTime() + minutos * 60_000)
  const [abre, fecha] = [naParede(inicio), naParede(fim)]
  if (abre.dia !== fecha.dia || abre.hora < '07:00' || fecha.hora > '21:00') throw new RegraQuebrada('expediente')
  return { ...pedido, dia: abre.dia, fim, situacao: 'marcada' }
}

/** Avisa um dia antes. Se já falta menos que isso, avisa agora. */
export const horaDoLembrete = (c: Consulta, agora: Date) =>
  new Date(Math.max(c.inicio.getTime() - 24 * 3_600_000, agora.getTime()))
```

O `naParede` merece atenção. Uma consulta às 20h30 em São Paulo já é **o dia seguinte** em Londres, onde o servidor pode estar. Guardar o dia errado põe o paciente na agenda errada. O programa converte uma vez, aqui, e o banco confere de novo.

## As portas

```ts src/aplicacao/portas.ts
import type { Consulta, Horario } from '../dominio/consulta.ts'

export type Lembrete = { quando: Date; texto: string }
export type Aviso = { consulta: string; telefone: string; texto: string; tentativas: number }

/** Tudo aqui vale para uma clínica só: quem monta a agenda diz qual. */
export interface Agenda {
  /** Grava a consulta e o lembrete juntos, ou nenhum dos dois. */
  marcar(consulta: Consulta, lembrete: Lembrete): Promise<void>
  remarcar(consulta: Consulta, lembrete: Lembrete): Promise<void>
  cancelar(id: string): Promise<void>
  doDia(dia: string): Promise<Consulta[]>
  livres(busca: { especialidade: string; de: string; ate: string; minutos: number }): Promise<Horario[]>
}

export interface FilaDeLembretes {
  /** Pega alguns avisos vencidos, sem disputar com os outros trabalhadores. */
  pegar(quantos: number): Promise<Aviso[]>
  concluir(consulta: string): Promise<void>
  adiar(consulta: string, segundos: number): Promise<void>
}

export interface Mensageiro {
  enviar(chave: string, telefone: string, texto: string): Promise<void>
}
export type Relogio = () => Date
```

Repare na promessa de `marcar`: grava a consulta e o lembrete juntos, **ou nenhum dos dois**. A porta não diz como. Quem implementa é que vai usar uma transação.

## Os casos de uso

```ts src/aplicacao/recepcao.ts
import { horaDoLembrete, naParede, planejar, type Pedido } from '../dominio/consulta.ts'
import type { Agenda, FilaDeLembretes, Mensageiro, Relogio } from './portas.ts'

export function criarRecepcao({ agenda, agora }: { agenda: Agenda; agora: Relogio }) {
  const preparar = (pedido: Pedido) => {
    const consulta = planejar(pedido, agora())
    const { dia, hora } = naParede(consulta.inicio)
    const texto = `Sua consulta é em ${dia.split('-').reverse().join('/')}, às ${hora}.`
    return [consulta, { quando: horaDoLembrete(consulta, agora()), texto }] as const
  }
  return {
    marcar: async (pedido: Pedido) => agenda.marcar(...preparar(pedido)),
    remarcar: async (pedido: Pedido) => agenda.remarcar(...preparar(pedido)),
    cancelar: agenda.cancelar,
    doDia: agenda.doDia,
    livres: agenda.livres,
  }
}

/** Uma rodada de lembretes. Devolve quantos pegou, para saber se há mais. */
export async function enviarLembretes(fila: FilaDeLembretes, mensageiro: Mensageiro, quantos = 20) {
  const avisos = await fila.pegar(quantos)
  await Promise.all(
    avisos.map(async ({ consulta, telefone, texto, tentativas }) => {
      try {
        await mensageiro.enviar(consulta, telefone, texto)
        await fila.concluir(consulta)
      } catch {
        await fila.adiar(consulta, 30 * 2 ** tentativas) // 1, 2, 4, 8 minutos
      }
    }),
  )
  return avisos.length
}
```

## A montagem

```ts src/montar.ts
import { setTimeout as esperar } from 'node:timers/promises'
import type { Mensageiro } from './aplicacao/portas.ts'
import { criarRecepcao, enviarLembretes } from './aplicacao/recepcao.ts'
import { agendaNoPostgres } from './infra/agenda-no-postgres.ts'
import { abrirBanco } from './infra/banco.ts'
import { filaNoPostgres } from './infra/fila-no-postgres.ts'

export function montarRede(url: string, agora = () => new Date()) {
  const banco = abrirBanco(url)
  return {
    /** Quem chama já provou, no login, a que clínica pertence. */
    recepcao: (clinica: number) => criarRecepcao({ agenda: agendaNoPostgres(banco, clinica), agora }),
    fechar: () => banco.end(),
  }
}

export function montarTrabalhador(url: string, mensageiro: Mensageiro) {
  const banco = abrirBanco(url, 4)
  const fila = filaNoPostgres(banco)
  return {
    async atender(parar: AbortSignal) {
      while (!parar.aborted) {
        const pegos = await enviarLembretes(fila, mensageiro).catch((erro) => (console.error(erro.message), 0))
        if (pegos === 0) await esperar(1_000, undefined, { signal: parar }).catch(() => {})
      }
      await banco.end()
    },
  }
}
```

`recepcao(7)` devolve uma recepção que só conhece a clínica 7. O número não aparece mais em nenhuma chamada, então ninguém esquece de passá-lo nem o troca por engano.

## A regra, testada sem banco

```ts testes/consulta.test.ts
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { horaDoLembrete, planejar } from '../src/dominio/consulta.ts'

const agora = new Date('2027-03-01T12:00:00-03:00')
const pedir = (inicio: string, minutos = 30) =>
  planejar({ id: 'a', profissional: 1, paciente: 1, inicio: new Date(inicio), minutos }, agora)

test('o dia é o da parede de São Paulo, e não o do servidor', () => {
  // 20h30 em São Paulo já é o dia seguinte em Londres.
  assert.equal(pedir('2027-03-02T23:30:00Z').dia, '2027-03-02')
})

test('fora do expediente, no passado ou curta demais, não marca', () => {
  assert.throws(() => pedir('2027-03-02T20:45:00-03:00'), { motivo: 'expediente' })
  assert.throws(() => pedir('2027-03-01T11:00:00-03:00'), { motivo: 'passado' })
  assert.throws(() => pedir('2027-03-02T10:00:00-03:00', 7), { motivo: 'duracao' })
})

test('lembrete sai um dia antes, ou já, se falta menos', () => {
  assert.equal(horaDoLembrete(pedir('2027-03-05T10:00:00-03:00'), agora).toISOString(), '2027-03-04T13:00:00.000Z')
  assert.deepEqual(horaDoLembrete(pedir('2027-03-01T15:00:00-03:00'), agora), agora)
})
```

> [!nao] Validar só no banco
>
> Dá para pôr tudo em `CHECK`, e a pessoa recebe `violates check constraint "dentro_do_dia"` na tela. O domínio existe para recusar cedo e explicar em português. O banco existe para o dia em que alguém não passar pelo domínio.

> [!atencao] Regra repetida não é erro aqui
>
> O dia da consulta é calculado no programa **e** conferido no banco. Parece desperdício. Só que um protege a experiência, e o outro protege os dados. Repita as poucas regras cujo estrago é grande, e deixe as demais em um lugar só.
