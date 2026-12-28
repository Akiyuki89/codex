> [!definicao]
>
> Neste **projeto**, você junta as peças da trilha em uma API pequena e completa. A pousada tem quartos, e cada pessoa reserva o seu. O desafio é a **reserva dupla**: dois pedidos para os mesmos dias, e só um pode ganhar.

> [!analogia] O caderno da recepção
>
> Antes de escrever o nome, a recepcionista olha se a linha está vazia. Ela olha e escreve **sem largar o caderno**. Se largasse no meio, outra pessoa poderia escrever ali. A transação é não largar o caderno.

## 1. As tabelas

Comece com o [kit de API](/conceitos/criar-projeto-adonisjs). Crie a migration com `node ace make:migration create_quartos_table` e preencha:

```ts database/migrations/1800000000001_create_quartos_table.ts
import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  async up() {
    this.schema.createTable('quartos', (table) => {
      table.increments('id')
      table.string('nome', 60).notNullable().unique()
      table.integer('diaria_centavos').unsigned().notNullable()
    })

    this.schema.createTable('reservas', (table) => {
      table.increments('id')
      table.integer('user_id').unsigned().notNullable().references('users.id')
      table.integer('quarto_id').unsigned().notNullable().references('quartos.id')
      table.date('entrada').notNullable()
      table.date('saida').notNullable()
      table.integer('total_centavos').unsigned().notNullable()
      table.timestamp('created_at').notNullable()
      table.index(['quarto_id', 'entrada'])
    })
  }

  async down() {
    this.schema.dropTable('reservas')
    this.schema.dropTable('quartos')
  }
}
```

O `node ace migration:run` cria as tabelas e escreve as classes em `database/schema.ts`. Os models partem delas:

```ts app/models/quarto.ts
import { QuartoSchema } from '#database/schema'

export default class Quarto extends QuartoSchema {}
```

```ts app/models/reserva.ts
import { belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import { ReservaSchema } from '#database/schema'
import Quarto from '#models/quarto'

export default class Reserva extends ReservaSchema {
  @belongsTo(() => Quarto)
  declare quarto: BelongsTo<typeof Quarto>
}
```

```ts database/seeders/quarto_seeder.ts
import { BaseSeeder } from '@adonisjs/lucid/seeders'
import Quarto from '#models/quarto'

export default class extends BaseSeeder {
  async run() {
    await Quarto.updateOrCreateMany('nome', [
      { nome: 'Jatobá', diariaCentavos: 24_000 },
      { nome: 'Ipê', diariaCentavos: 38_000 },
    ])
  }
}
```

## 2. O que se aceita

```ts app/validators/reserva.ts
import vine from '@vinejs/vine'

const periodo = {
  entrada: vine.date().afterOrEqual('today'),
  saida: vine.date().afterField('entrada'),
}

export const periodoValidator = vine.create(periodo)

export const reservaValidator = vine.create({
  quartoId: vine.number().positive(),
  ...periodo,
})
```

## 3. A regra

```ts app/services/reservas.ts
import type { DateTime } from 'luxon'
import { Exception } from '@adonisjs/core/exceptions'
import db from '@adonisjs/lucid/services/db'
import type { TransactionClientContract } from '@adonisjs/lucid/types/database'
import Quarto from '#models/quarto'
import Reserva from '#models/reserva'

type Periodo = { entrada: DateTime; saida: DateTime }
type Pedido = Periodo & { userId: number; quartoId: number }

function queCruzam({ entrada, saida }: Periodo, client?: TransactionClientContract) {
  return Reserva.query({ client })
    .where('entrada', '<', saida.toISODate()!)
    .where('saida', '>', entrada.toISODate()!)
}

export default class Reservas {
  livres(periodo: Periodo) {
    return Quarto.query()
      .whereNotIn('id', queCruzam(periodo).select('quartoId'))
      .orderBy('nome')
  }

  async criar({ userId, quartoId, entrada, saida }: Pedido) {
    return db.transaction(async (trx) => {
      const quarto = await Quarto.query({ client: trx })
        .where('id', quartoId)
        .ifDialect('postgres', (consulta) => consulta.forUpdate())
        .firstOrFail()

      const ocupado = await queCruzam({ entrada, saida }, trx).where('quartoId', quartoId).first()
      if (ocupado) {
        throw new Exception('Quarto ocupado nessas datas', { status: 409, code: 'E_OCUPADO' })
      }

      const noites = Math.round(saida.diff(entrada, 'days').days)
      const totalCentavos = noites * quarto.diariaCentavos
      return Reserva.create(
        { userId, quartoId, entrada, saida, totalCentavos },
        { client: trx }
      )
    })
  }
}
```

Dois períodos se cruzam quando um começa **antes** de o outro terminar, e termina **depois** de ele começar. Sair no dia 12 e outro entrar no dia 12 não é conflito.

O `forUpdate` segura a linha do quarto no PostgreSQL. No SQLite, as transações já entram em fila.

## 4. Controller e rotas

```ts app/controllers/reservas_controller.ts
import { inject } from '@adonisjs/core'
import type { HttpContext } from '@adonisjs/core/http'
import Reserva from '#models/reserva'
import Reservas from '#services/reservas'
import { periodoValidator, reservaValidator } from '#validators/reserva'

@inject()
export default class ReservasController {
  constructor(private reservas: Reservas) {}

  async livres({ request }: HttpContext) {
    return this.reservas.livres(await request.validateUsing(periodoValidator))
  }

  async index({ auth }: HttpContext) {
    const { id } = auth.getUserOrFail()
    return Reserva.query().where('userId', id).preload('quarto').orderBy('entrada')
  }

  async store({ request, auth, response }: HttpContext) {
    const dados = await request.validateUsing(reservaValidator)
    const { id: userId } = auth.getUserOrFail()
    return response.created(await this.reservas.criar({ ...dados, userId }))
  }

  async destroy({ params, auth, response }: HttpContext) {
    const reserva = await Reserva.query()
      .where('id', params.id)
      .where('userId', auth.getUserOrFail().id)
      .firstOrFail()
    await reserva.delete()
    return response.noContent()
  }
}
```

```ts start/routes.ts
router.get('/quartos/livres', [controllers.Reservas, 'livres'])

router
  .resource('reservas', controllers.Reservas)
  .only(['index', 'store', 'destroy'])
  .use('*', middleware.auth())
```

O `destroy` procura pelo id **e** pelo dono. A reserva de outra pessoa dá 404, sem revelar que ela existe.

## 5. Usar

Cadastre duas pessoas em `/api/v1/auth/signup` e guarde os tokens em `$BIA` e `$CAIO`:

```bash
API=http://localhost:3333
MAIO='entrada=2030-05-10&saida=2030-05-12'

curl $API/reservas -H "authorization: Bearer $BIA" -d "quartoId=1&$MAIO" -w ' %{http_code}'
curl $API/reservas -H "authorization: Bearer $CAIO" -d "quartoId=1&$MAIO" \
  -o /dev/null -w '%{http_code}'
curl "$API/quartos/livres?$MAIO"
curl -X DELETE $API/reservas/1 -H "authorization: Bearer $CAIO" \
  -o /dev/null -w '%{http_code}'
```

```text Bia reserva, Caio não consegue, sobra o Ipê, e Caio não cancela o da Bia
{"userId":1,"quartoId":1,"entrada":"2030-05-10","saida":"2030-05-12","totalCentavos":48000,"createdAt":"2026-12-28T01:18:54.753+00:00","id":1} 201
409
[{"id":2,"nome":"Ipê","diariaCentavos":38000}]
404
```

> [!nao] Preço vem do banco
>
> O total é calculado no servidor, com a diária do quarto. Se a API aceitasse um `total` do pedido, alguém mandaria 1.

> [!sim] Para continuar
>
> Acrescente uma situação à reserva em vez de apagar, um [e-mail](/conceitos/email-no-adonis) de confirmação e um [transformer](/conceitos/transformers-no-adonis) para escolher os campos da resposta.

> [!atencao] Falta provar
>
> Dois pedidos **ao mesmo tempo** passam por esta regra? É o que os testes conferem na [segunda parte](/conceitos/projeto-reservas-da-pousada-testes-e-deploy).
