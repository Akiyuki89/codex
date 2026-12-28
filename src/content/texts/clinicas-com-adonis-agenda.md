> [!definicao]
>
> Um **choque** acontece quando duas consultas do mesmo veterinário dividem algum minuto. Comparar começo e fim de cada uma funciona no papel. Com muita gente marcando ao mesmo tempo, a comparação fica velha antes de a gravação chegar.

> [!analogia] As poltronas do cinema
>
> O cinema não pergunta a que horas você chega nem a que horas sai. Ele numera as **poltronas** e vende cada uma só uma vez. Uma família de três leva três poltronas vizinhas. Se uma delas já foi, a compra inteira é desfeita, e ninguém senta no colo de ninguém.

```animacao
poltronas-do-cinema-adonisjs
```

## A regra: do relógio para as poltronas

```ts app/dominio/agenda.ts
import { RegraQuebrada } from '#dominio/regra_quebrada'

const QUARTO = 15
const ABRE = 8 * 60
const FECHA = 18 * 60

/**
 * Traduz "14:30 por 45 minutos" nos quartos de hora ocupados: [58, 59, 60].
 * O quarto 0 começa à meia-noite, e o 95 termina à meia-noite seguinte.
 */
export function quartosDaConsulta(hora: string, minutos: number): number[] {
  const [h, m] = hora.split(':').map(Number)
  const comeco = h * 60 + m
  const fim = comeco + minutos

  if (comeco % QUARTO !== 0 || minutos % QUARTO !== 0) {
    throw new RegraQuebrada('PEDIDO_INVALIDO', 'Use horários de 15 em 15 minutos')
  }
  if (minutos < QUARTO || comeco < ABRE || fim > FECHA) {
    throw new RegraQuebrada('PEDIDO_INVALIDO', 'A clínica atende das 8h às 18h')
  }
  return Array.from({ length: minutos / QUARTO }, (_, i) => comeco / QUARTO + i)
}
```

É só conta: 14:30 são 870 minutos desde a meia-noite, e 870 dividido por 15 dá 58. Nenhum banco, nenhum `await`.

Duas consultas se cruzam quando têm um quarto em comum. E essa pergunta o banco sabe responder sozinho, com uma chave primária.

## Marcar e cancelar

```ts app/casos/marcar_consulta.ts
import { inject } from '@adonisjs/core'
import { quartosDaConsulta } from '#dominio/agenda'
import { Agenda, type NovaConsulta } from '#casos/portas'

@inject()
export class MarcarConsulta {
  constructor(private agenda: Agenda) {}

  async executar(consulta: NovaConsulta): Promise<number> {
    const quartos = quartosDaConsulta(consulta.hora, consulta.minutos)

    return this.agenda.tudoOuNada(async (mesa) => {
      const id = await mesa.guardarConsulta(consulta)
      await mesa.ocupar(id, consulta, quartos)
      await mesa.criarLembrete(id, consulta)
      await mesa.anotar('consulta.marcada', { id, ...consulta })
      return id
    })
  }
}
```

```ts app/casos/cancelar_consulta.ts
import { inject } from '@adonisjs/core'
import { Agenda } from '#casos/portas'
import { RegraQuebrada } from '#dominio/regra_quebrada'

@inject()
export class CancelarConsulta {
  constructor(private agenda: Agenda) {}

  async executar(id: number): Promise<void> {
    await this.agenda.tudoOuNada(async (mesa) => {
      const cancelou = await mesa.cancelarConsulta(id)
      if (!cancelou) {
        throw new RegraQuebrada('NAO_ENCONTRADO', 'Não há consulta marcada com esse número')
      }
      await mesa.soltarHorarios(id)
      await mesa.cancelarLembrete(id)
      await mesa.anotar('consulta.cancelada', { id })
    })
  }
}
```

Leia em voz alta: guarda, ocupa, cria o lembrete, anota. O caso de uso virou uma lista de passos. A palavra que segura tudo é `tudoOuNada`.

## A mesa de verdade

```ts app/adaptadores/agenda_no_banco.ts
import db from '@adonisjs/lucid/services/db'
import type { TransactionClientContract } from '@adonisjs/lucid/types/database'
import { DateTime } from 'luxon'
import { Agenda, type Mesa, type NovaConsulta } from '#casos/portas'
import { anotar } from '#adaptadores/auditoria_no_banco'
import { clinicaAtual } from '#clinica/contexto'
import { quandoLembrar } from '#dominio/lembrete'
import { RegraQuebrada } from '#dominio/regra_quebrada'
import Clinica from '#models/clinica'
import Consulta from '#models/consulta'
import Pet from '#models/pet'

/** Troca a recusa do banco, que é técnica, por uma frase que a recepção entende. */
async function traduzindo<T>(codigo: string, regra: RegraQuebrada, fazer: () => Promise<T>) {
  try {
    return await fazer()
  } catch (erro) {
    throw (erro as { code?: string }).code === codigo ? regra : erro
  }
}

class MesaNoBanco implements Mesa {
  constructor(private trx: TransactionClientContract) {}

  async guardarConsulta(nova: NovaConsulta) {
    const naoAchou = new RegraQuebrada('NAO_ENCONTRADO', 'Pet ou veterinário não encontrado')
    const consulta = await traduzindo('SQLITE_CONSTRAINT_FOREIGNKEY', naoAchou, () =>
      Consulta.create({ ...nova, estado: 'marcada' }, { client: this.trx })
    )
    return consulta.id
  }

  async ocupar(consultaId: number, nova: NovaConsulta, quartos: number[]) {
    const ocupado = new RegraQuebrada('HORARIO_OCUPADO', 'Esse horário acabou de ser ocupado')
    const linhas = quartos.map((quarto) => ({
      clinica_id: clinicaAtual().clinicaId,
      veterinario_id: nova.veterinarioId,
      dia: nova.dia,
      quarto,
      consulta_id: consultaId,
    }))
    await traduzindo('SQLITE_CONSTRAINT_PRIMARYKEY', ocupado, () =>
      this.trx.table('horarios_ocupados').multiInsert(linhas)
    )
  }

  async cancelarConsulta(consultaId: number) {
    const [mudadas] = await Consulta.query({ client: this.trx })
      .where({ id: consultaId, estado: 'marcada' })
      .update({ estado: 'cancelada' })
    return mudadas === 1
  }

  async soltarHorarios(consultaId: number) {
    await this.trx.from('horarios_ocupados').where('consulta_id', consultaId).delete()
  }

  async criarLembrete(consultaId: number, { petId, dia, hora }: NovaConsulta) {
    const { clinicaId } = clinicaAtual()
    const clinica = await Clinica.findOrFail(clinicaId, { client: this.trx })
    const pet = await Pet.findOrFail(petId, { client: this.trx })
    const inicio = DateTime.fromISO(`${dia}T${hora}`, { zone: clinica.fuso })
    const quando = quandoLembrar(inicio.toMillis(), Date.now())
    if (quando === null) return

    await this.trx.table('lembretes').insert({
      clinica_id: clinicaId,
      consulta_id: consultaId,
      telefone: pet.telefone,
      texto: `Olá, ${pet.tutor}! ${pet.nome} tem consulta em ${inicio.toFormat('dd/MM')} às ${hora}, na ${clinica.nome}.`,
      estado: 'esperando',
      quando,
    })
  }

  async cancelarLembrete(consultaId: number) {
    await this.trx
      .from('lembretes')
      .where({ consulta_id: consultaId, estado: 'esperando' })
      .update({ estado: 'cancelado' })
  }

  anotar(acao: string, detalhes: object) {
    return anotar(this.trx, acao, detalhes)
  }
}

export class AgendaNoBanco extends Agenda {
  tudoOuNada<T>(passos: (mesa: Mesa) => Promise<T>): Promise<T> {
    return db.transaction((trx) => passos(new MesaNoBanco(trx)))
  }
}

export function consultasDoDia(dia: string) {
  return Consulta.query()
    .join('pets', 'pets.id', 'consultas.pet_id')
    .join('veterinarios', 'veterinarios.id', 'consultas.veterinario_id')
    .where({ dia, estado: 'marcada' })
    .orderBy('hora')
    .select('consultas.id', 'hora', 'minutos')
    .select('pets.nome as pet', 'pets.tutor', 'veterinarios.nome as veterinario')
    .pojo()
}
```

O que olhar:

- Em `ocupar`, não existe pergunta “está livre?”. O programa **tenta** gravar. Se outra pessoa chegou antes, o banco recusa, e a transação inteira volta atrás.
- `traduzindo` troca o código do banco por uma frase útil. Qualquer outro erro segue seu caminho, sem disfarce.
- Em `criarLembrete`, o fuso da clínica transforma “14:30” em um instante de verdade.
- `cancelarConsulta` já traz a condição `estado: 'marcada'`. Dois cliques em cancelar liberam o horário uma vez só.
- `consultasDoDia` busca pet e veterinário na mesma consulta, e não um de cada vez dentro de um laço. O laço teria o [problema N+1](/conceitos/problema-n-mais-1).

A primeira ordem de cada transação já é uma gravação. Quem começa lendo e depois tenta gravar pode ser recusado pelo SQLite, se outro processo gravou no meio.

## A auditoria

```ts app/adaptadores/auditoria_no_banco.ts
import db from '@adonisjs/lucid/services/db'
import type { TransactionClientContract } from '@adonisjs/lucid/types/database'
import { clinicaAtual } from '#clinica/contexto'

/** Exige a transação de quem chama: a anotação vale se, e só se, a mudança valer. */
export async function anotar(trx: TransactionClientContract, acao: string, detalhes: object) {
  const { clinicaId, usuarioId } = clinicaAtual()
  await trx.table('auditoria').insert({
    clinica_id: clinicaId,
    usuario_id: usuarioId,
    acao,
    detalhes: JSON.stringify(detalhes),
    quando: new Date().toISOString(),
  })
}

export function ultimasAnotacoes(quantas: number) {
  return db
    .from('auditoria')
    .where('clinica_id', clinicaAtual().clinicaId)
    .orderBy('id', 'desc')
    .limit(quantas)
    .select('id', 'usuario_id as usuarioId', 'acao', 'detalhes', 'quando')
}
```

`anotar` **exige** a transação de quem chama. Se a mudança for desfeita, a anotação some junto. Se a anotação falhar, a mudança não acontece.

Volte à migração e procure `auditoria_sem_update`. É um **gatilho**: uma ordem que o banco obedece sozinho. Ele aborta qualquer tentativa de mudar ou apagar uma linha, venha ela do sistema ou de alguém no terminal.

## O controller e as validações

```ts app/controllers/agenda_controller.ts
import { inject } from '@adonisjs/core'
import type { HttpContext } from '@adonisjs/core/http'
import { consultasDoDia } from '#adaptadores/agenda_no_banco'
import { CancelarConsulta } from '#casos/cancelar_consulta'
import { MarcarConsulta } from '#casos/marcar_consulta'
import { consultaValidator, diaValidator } from '#validators/clinica'

export default class AgendaController {
  async index({ request }: HttpContext) {
    const { dia } = await request.validateUsing(diaValidator)
    return consultasDoDia(dia)
  }

  @inject()
  async store({ request, response }: HttpContext, marcar: MarcarConsulta) {
    const consulta = await request.validateUsing(consultaValidator)
    return response.created({ id: await marcar.executar(consulta) })
  }

  @inject()
  async destroy({ params, response }: HttpContext, cancelar: CancelarConsulta) {
    await cancelar.executar(params.id)
    return response.noContent()
  }
}
```

```ts app/validators/clinica.ts
import vine from '@vinejs/vine'

const id = () => vine.number().positive().withoutDecimals()
const nome = () => vine.string().minLength(1).maxLength(80)
const dia = () => vine.string().regex(/^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/)

export const diaValidator = vine.create({ dia: dia() })

export const petValidator = vine.create({
  nome: nome(),
  tutor: nome(),
  telefone: vine.string().regex(/^\+\d{10,15}$/),
})

export const veterinarioValidator = vine.create({ nome: nome() })

export const consultaValidator = vine.create({
  petId: id(),
  veterinarioId: id(),
  dia: dia(),
  hora: vine.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
  minutos: vine.number().range([15, 120]).withoutDecimals(),
  centavos: vine.number().range([0, 10_000_000]).withoutDecimals(),
})

export const relatorioValidator = vine.create({
  ano: vine.number().range([2000, 2100]).withoutDecimals(),
})
```

Dinheiro anda em **centavos inteiros**. Com casas decimais, 0,1 + 0,2 não dá 0,3 no computador.

> [!nao] Esquecer o `client` na transação
>
> Todo comando de dentro precisa receber `{ client: this.trx }`. Tiramos esse trecho de propósito, e os testes **congelaram** por 30 segundos. A transação segurava a única conexão, e o comando esquecido ficou esperando por ela.

> [!atencao] Quinze minutos para todos
>
> A grade é o que torna a trava possível. Uma clínica que marca de 10 em 10 minutos não cabe nela. Diminuir o quarto para 5 minutos resolve, e triplica as linhas gravadas. Horários totalmente livres pedem outra ferramenta, como as [restrições de exclusão](/conceitos/restricoes-avancadas-no-postgresql) do PostgreSQL.
