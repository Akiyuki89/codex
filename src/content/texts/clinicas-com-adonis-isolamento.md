> [!definicao]
>
> **Isolar** é garantir que uma clínica nunca leia nem mude os dados de outra. Confiar na memória de quem programa não basta. Com cem buscas no código, um dia alguém esquece o filtro em uma.

> [!analogia] A fita da excursão
>
> Na entrada do ônibus, cada criança ganha uma **fita colorida no pulso**. O monitor conta só a cor da turma dele, e não precisa decorar rostos. Criança sem fita não sobe. O perigo não é ver gente demais, é alguém circular sem cor nenhuma.

```animacao
fita-da-excursao-adonisjs
```

## As tabelas

```ts database/migrations/1798400000000_create_clinicas_tables.ts
import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  async up() {
    this.schema.createTable('clinicas', (table) => {
      table.increments('id')
      table.string('nome').notNullable()
      table.string('fuso').notNullable()
    })

    this.schema.alterTable('users', (table) => {
      table.integer('clinica_id').references('clinicas.id')
    })

    this.schema.createTable('pets', (table) => {
      table.increments('id')
      table.integer('clinica_id').notNullable().references('clinicas.id')
      table.string('nome').notNullable()
      table.string('tutor').notNullable()
      table.string('telefone').notNullable()
      table.unique(['clinica_id', 'id'])
    })

    this.schema.createTable('veterinarios', (table) => {
      table.increments('id')
      table.integer('clinica_id').notNullable().references('clinicas.id')
      table.string('nome').notNullable()
      table.unique(['clinica_id', 'id'])
    })

    this.schema.createTable('consultas', (table) => {
      table.increments('id')
      table.integer('clinica_id').notNullable()
      table.integer('pet_id').notNullable()
      table.integer('veterinario_id').notNullable()
      table.string('dia', 10).notNullable()
      table.string('hora', 5).notNullable()
      table.integer('minutos').notNullable()
      table.integer('centavos').notNullable()
      table.string('estado').notNullable()
      table.index(['clinica_id', 'dia', 'hora'])
      table.unique(['clinica_id', 'id'])
      // O par obriga o pet e o veterinário a serem da mesma clínica da consulta.
      table.foreign(['clinica_id', 'pet_id']).references(['clinica_id', 'id']).inTable('pets')
      table
        .foreign(['clinica_id', 'veterinario_id'])
        .references(['clinica_id', 'id'])
        .inTable('veterinarios')
    })

    this.schema.createTable('horarios_ocupados', (table) => {
      table.integer('clinica_id').notNullable()
      table.integer('veterinario_id').notNullable()
      table.string('dia', 10).notNullable()
      table.integer('quarto').notNullable()
      table.integer('consulta_id').notNullable().index()
      table.primary(['clinica_id', 'veterinario_id', 'dia', 'quarto'])
    })

    this.schema.createTable('lembretes', (table) => {
      table.increments('id')
      table.integer('clinica_id').notNullable()
      table.integer('consulta_id').notNullable().unique()
      table.string('telefone').notNullable()
      table.string('texto').notNullable()
      table.string('estado').notNullable()
      table.integer('tentativas').notNullable().defaultTo(0)
      table.bigInteger('quando').notNullable()
      table.string('erro').nullable()
      table.index(['estado', 'clinica_id', 'quando'])
    })

    this.schema.createTable('auditoria', (table) => {
      table.increments('id')
      table.integer('clinica_id').notNullable()
      table.integer('usuario_id').notNullable()
      table.string('acao').notNullable()
      table.text('detalhes').notNullable()
      table.string('quando').notNullable()
      table.index(['clinica_id', 'id'])
    })
    for (const acao of ['update', 'delete']) {
      this.schema.raw(`create trigger auditoria_sem_${acao} before ${acao} on auditoria
        begin select raise(abort, 'a auditoria não muda'); end`)
    }

    this.schema.createTable('relatorios', (table) => {
      table.increments('id')
      table.integer('clinica_id').notNullable()
      table.integer('ano').notNullable()
      table.string('estado').notNullable()
      table.text('resumo').nullable()
      table.string('erro').nullable()
    })
    this.schema.raw(`create unique index relatorio_em_andamento on relatorios (clinica_id, ano)
      where estado in ('esperando', 'fazendo')`)
  }

  async down() {
    const tabelas = 'relatorios auditoria lembretes horarios_ocupados consultas veterinarios pets'
    for (const tabela of tabelas.split(' ')) this.schema.dropTable(tabela)
    this.schema.alterTable('users', (table) => table.dropColumn('clinica_id'))
    this.schema.dropTable('clinicas')
  }
}
```

Repare em `consultas`. A chave estrangeira usa **duas colunas**: o pet precisa existir **e** ser da mesma clínica. Mesmo que o código erre, o banco recusa a mistura.

Os `unique(['clinica_id', 'id'])` existem por causa disso: uma chave de duas colunas precisa apontar para um par único.

```bash
node ace migration:run
```

O comando também gera `database/schema.ts`, com uma classe para cada tabela. Os models partem dela.

## A fita no pulso

```ts app/clinica/contexto.ts
import { AsyncLocalStorage } from 'node:async_hooks'

type Contexto = { clinicaId: number; usuarioId: number }

const gaveta = new AsyncLocalStorage<Contexto>()

/** Tudo o que rodar dentro de `fazer` pertence a esta clínica. */
export function naClinica<T>(contexto: Contexto, fazer: () => T): T {
  return gaveta.run(contexto, fazer)
}

export function clinicaAtual(): Contexto {
  const contexto = gaveta.getStore()
  // Sem clínica, o programa para. Devolver "todas" seria o pior erro possível.
  if (!contexto) throw new Error('Nenhuma clínica no contexto')
  return contexto
}
```

`AsyncLocalStorage` é uma gaveta que acompanha o pedido. Enquanto ele espera o banco, outros pedidos passam, cada um com a própria gaveta. Quem está fundo no código pergunta `clinicaAtual()` e recebe a resposta certa, sem carregar o número de função em função.

```ts app/middleware/clinica_middleware.ts
import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'
import { naClinica } from '#clinica/contexto'

export default class ClinicaMiddleware {
  async handle({ auth, response }: HttpContext, next: NextFn) {
    const { id: usuarioId, clinicaId } = auth.getUserOrFail()
    if (clinicaId === null) {
      return response.forbidden({ erro: 'SEM_CLINICA' })
    }
    return naClinica({ clinicaId, usuarioId }, next)
  }
}
```

A clínica sai de `auth.getUserOrFail()`. Se viesse do corpo ou do endereço, bastaria trocar um número para entrar na casa do vizinho.

## O filtro que ninguém precisa lembrar

```ts app/clinica/da_clinica.ts
import type { NormalizeConstructor } from '@adonisjs/core/types/helpers'
import { beforeCreate, ModelQueryBuilder } from '@adonisjs/lucid/orm'
import type { LucidModel } from '@adonisjs/lucid/types/model'
import { clinicaAtual } from '#clinica/contexto'

function semOuSolto(): never {
  throw new Error('Agrupe o "ou": where((q) => q.where(...).orWhere(...))')
}

/** orWhere, orWhereIn, orHas... Todos os jeitos de escrever "ou" que o Lucid oferece. */
const TRAVAS: Record<string, () => never> = {}
for (let tipo = ModelQueryBuilder.prototype; tipo; tipo = Object.getPrototypeOf(tipo)) {
  for (const nome of Object.getOwnPropertyNames(tipo)) {
    if (/^or(Where|Has|DoesntHave)/.test(nome)) TRAVAS[nome] = semOuSolto
  }
}

/** Um model com este complemento só enxerga e só grava dados da clínica atual. */
export function DaClinica<T extends NormalizeConstructor<LucidModel>>(Base: T) {
  class ModelDaClinica extends Base {
    static query(...args: any[]): any {
      const { clinicaId } = clinicaAtual()
      const consulta = super.query(...args).where(`${this.table}.clinica_id`, clinicaId)
      // "clinica = 1 e A ou B" devolveria o B de todas as clínicas.
      return Object.assign(consulta, TRAVAS)
    }

    @beforeCreate()
    static carimbar(linha: any) {
      linha.clinicaId = clinicaAtual().clinicaId
    }
  }
  return ModelDaClinica as T
}
```

No Lucid, `find`, `findBy`, `first` e as atualizações em lote passam por `query`. Trocando esse método, o filtro entra em todos. Ao criar, `carimbar` escreve a clínica por cima de qualquer valor recebido.

Nos models, uma linha basta:

```ts app/models/pet.ts
import { compose } from '@adonisjs/core/helpers'
import { PetSchema } from '#database/schema'
import { DaClinica } from '#clinica/da_clinica'

export default class Pet extends compose(PetSchema, DaClinica) {}
```

Crie `consulta.ts`, `veterinario.ts` e `relatorio.ts` do mesmo jeito, trocando o nome. `clinica.ts` estende `ClinicaSchema` sem o complemento, porque ela é a dona, e não o conteúdo.

## O “ou” que vazava

A primeira versão só tinha o `where`. Ela passou nos testes até escrevermos esta busca, com duas clínicas no banco:

```ts
await Pet.query().where('nome', 'Rex').orWhere('nome', 'Mel')
```

```text
select * from `pets` where `pets`.`clinica_id` = 1 and `nome` = 'Rex' or `nome` = 'Mel'
```

Estávamos na clínica 1. Voltaram pets da 1 **e da 2**. No SQL, o “e” é resolvido antes do “ou”. O banco leu: “Rex da clínica 1, **ou** qualquer Mel”. Por isso `TRAVAS` troca todos os métodos de “ou” por um erro que ensina a agrupar.

## Uma conta nova, uma clínica nova

```ts app/controllers/new_account_controller.ts
import db from '@adonisjs/lucid/services/db'
import type { HttpContext } from '@adonisjs/core/http'
import Clinica from '#models/clinica'
import User from '#models/user'
import { signupValidator } from '#validators/user'

export default class NewAccountController {
  /** Uma conta nova é uma clínica nova, com a pessoa que assinou dentro dela. */
  async store({ request, response }: HttpContext) {
    const { clinica, fullName, email, password } = await request.validateUsing(signupValidator)

    const user = await db.transaction(async (client) => {
      const { id } = await Clinica.create(clinica, { client })
      return User.create({ clinicaId: id, fullName, email, password }, { client })
    })
    const token = await User.accessTokens.create(user)
    return response.created({ clinicaId: user.clinicaId, token: token.value!.release() })
  }
}
```

As duas gravações vão juntas. Se o usuário falhar, a clínica não fica órfã. Em `app/validators/user.ts`, o cadastro ganha a clínica:

```ts app/validators/user.ts
export const signupValidator = vine.create({
  clinica: vine.object({
    nome: vine.string().minLength(1).maxLength(80),
    fuso: vine.string().in(Intl.supportedValuesOf('timeZone')),
  }),
```

O **fuso** é importante: “14:30” em Manaus e em São Paulo são instantes diferentes, e o lembrete depende disso. Em `app/models/user.ts`, dê prazo aos tokens com `DbAccessTokensProvider.forModel(User, { expiresIn: '30 days' })`.

## O cadastro

```ts app/controllers/cadastros_controller.ts
import type { HttpContext } from '@adonisjs/core/http'
import { ultimasAnotacoes } from '#adaptadores/auditoria_no_banco'
import Pet from '#models/pet'
import Veterinario from '#models/veterinario'
import { petValidator, veterinarioValidator } from '#validators/clinica'

export default class CadastrosController {
  async pets() {
    return Pet.query().orderBy('nome').limit(100)
  }

  async pet({ params }: HttpContext) {
    return Pet.findOrFail(params.id)
  }

  async novoPet({ request, response }: HttpContext) {
    return response.created(await Pet.create(await request.validateUsing(petValidator)))
  }

  async novoVeterinario({ request, response }: HttpContext) {
    const dados = await request.validateUsing(veterinarioValidator)
    return response.created(await Veterinario.create(dados))
  }

  async auditoria() {
    return ultimasAnotacoes(50)
  }
}
```

Procure a palavra clínica nesse arquivo. Ela só aparece na linha que importa as validações. É esse o ganho: a tela comum fica comum, e o isolamento não depende dela.

> [!nao] Responder 403 para o que é do vizinho
>
> “Proibido” confirma que o pet 812 existe. Com paciência, alguém descobre quantos clientes o concorrente tem. Para quem olha de fora, o que é do outro **não existe**: a resposta é 404.

> [!atencao] O que o filtro não alcança
>
> Consultas escritas direto com `db.from(...)` não passam pelo model. Precisamos delas em adaptadores, e ali o cuidado volta a ser humano. No PostgreSQL, a [segurança por linha](/conceitos/multi-tenant-no-postgresql) fecharia essa porta dentro do próprio banco. O SQLite não tem esse recurso.
