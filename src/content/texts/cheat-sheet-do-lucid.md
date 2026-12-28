> [!definicao]
>
> Uma página para **consultar** enquanto escreve o acesso ao banco. Se um item for novidade, siga o link do título.

## [Migrations](/conceitos/migrations-no-adonis)

| Comando | Faz |
| --- | --- |
| `node ace make:migration create_mesas_table` | Cria o arquivo |
| `node ace migration:run` | Aplica as que faltam e refaz o schema |
| `node ace migration:run --dry-run` | Só mostra o SQL |
| `node ace migration:status` | O que foi e o que falta |
| `node ace migration:rollback` | Desfaz o último lote |
| `node ace migration:fresh --seed` | **Apaga tudo**, refaz e semeia |
| `node ace db:seed` | Roda os seeders |

```ts database/migrations/1800000000001_create_mesas_table.ts
import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  async up() {
    this.schema.createTable('mesas', (table) => {
      table.increments('id')
      table.string('nome', 80).notNullable().unique()
      table.text('descricao').nullable()
      table.integer('lugares').unsigned().notNullable().defaultTo(2)
      table.boolean('ativa').notNullable().defaultTo(true)
      table.date('comprada_em').nullable()
      table.json('medidas').nullable()
      table.integer('quarto_id').unsigned().references('quartos.id').onDelete('SET NULL').index()
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()
    })
  }

  async down() {
    this.schema.dropTable('mesas')
  }
}
```

```ts app/models/mesa.ts
import { belongsTo, scope } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import { MesaSchema } from '#database/schema'
import Quarto from '#models/quarto'

export default class Mesa extends MesaSchema {
  static grande = scope((consulta) => {
    consulta.where('lugares', '>=', 4)
  })

  @belongsTo(() => Quarto)
  declare quarto: BelongsTo<typeof Quarto>
}
```

## [Criar, ler, mudar, apagar](/conceitos/crud-no-lucid)

```ts rascunho.ts
import Mesa from '#models/mesa'

const mesa = await Mesa.create({ nome: 'Varanda', lugares: 4, quartoId: 1 })
await Mesa.createMany([{ nome: 'Canto' }, { nome: 'Longa', lugares: 8 }])
await Mesa.updateOrCreate({ nome: 'Canto' }, { lugares: 3 })
await mesa.merge({ lugares: 5 }).save()

const achada = await Mesa.findByOrFail('nome', 'Canto')
await achada.delete()

const restantes = await Mesa.query().orderBy('id')
console.log(restantes.map(({ nome, lugares }) => `${nome}: ${lugares}`))
```

```text Saída
[ 'Varanda: 5', 'Longa: 8' ]
```

| Quero | Escrevo |
| --- | --- |
| Pelo id, ou 404 | `Mesa.findOrFail(id)` |
| Por uma coluna, ou `null` | `Mesa.findBy('nome', 'Canto')` |
| Vários ids | `Mesa.findMany([1, 2])` |
| Achar ou criar | `Mesa.firstOrCreate({ nome }, { lugares: 2 })` |
| Reler do banco | `await mesa.refresh()` |
| Mudar muitos, **sem hooks** | `Mesa.query().where('ativa', false).update({ lugares: 0 })` |

## [Consultas](/conceitos/query-builder-do-lucid)

| Quero | Escrevo |
| --- | --- |
| Comparar | `.where('lugares', '>=', 4)` |
| Um OU com parênteses | `.where((g) => g.where('a', 1).orWhere('b', 2))` |
| Uma lista | `.whereIn('id', [1, 2])` |
| Vazio | `.whereNull('descricao')` |
| Contém | `.whereILike('nome', '%var%')` |
| Só se houver filtro | `.if(nome, (q) => q.where('nome', nome))` |
| Ordenar e cortar | `.orderBy('nome').limit(10)` |
| O primeiro | `.first()` ou `.firstOrFail()` |
| Uma [página](/conceitos/paginacao-no-lucid) | `.paginate(pagina, 20)` |
| Ver o SQL | `.toQuery()` |

```ts rascunho.ts
import db from '@adonisjs/lucid/services/db'
import Mesa from '#models/mesa'

const grandes = await Mesa.query()
  .withScopes((escopos) => escopos.grande())
  .preload('quarto')
  .orderBy('lugares', 'desc')
console.log(grandes.map((mesa) => [mesa.nome, mesa.quarto?.nome]))

const pagina = await Mesa.query().orderBy('id').paginate(1, 1)
console.log(pagina.total, pagina.hasMorePages)

const [soma] = await db.from('mesas').sum('lugares as lugares')
console.log(soma)
```

```text Saída
[ [ 'Longa', undefined ], [ 'Varanda', 'Jatobá' ] ]
2 true
{ lugares: 13 }
```

## [Relações](/conceitos/relacoes-no-lucid)

| Relação | Quem tem a chave | Tipo |
| --- | --- | --- |
| `@belongsTo` | Este model | `BelongsTo<typeof Quarto>` |
| `@hasOne`, `@hasMany` | O outro model | `HasMany<typeof Reserva>` |
| `@manyToMany` | A tabela do meio | `ManyToMany<typeof Comodidade>` |

```ts rascunho.ts
import Quarto from '#models/quarto'

const quartos = await Quarto.query()
  .whereHas('reservas', (consulta) => consulta.where('situacao', 'confirmada'))
  .preload('reservas', (consulta) => consulta.orderBy('entrada'))
  .withCount('avaliacoes')
  .orderBy('id')

const [primeiro] = quartos
console.log(primeiro.nome, primeiro.reservas.length, primeiro.$extras.avaliacoes_count)

await primeiro.load('comodidades')
await primeiro.related('comodidades').sync([1])
console.log(await primeiro.related('comodidades').query().pojo())
```

```text Saída
Jatobá 1 2
[
  { id: 1, nome: 'Wi-Fi', pivot_quarto_id: 1, pivot_comodidade_id: 1 }
]
```

## [Transação](/conceitos/transacoes-no-lucid)

```ts rascunho.ts
import db from '@adonisjs/lucid/services/db'
import Mesa from '#models/mesa'

const tentativa = db.transaction(async (trx) => {
  const mesa = await Mesa.query({ client: trx }).firstOrFail()
  await mesa.merge({ lugares: 99 }).save()
  await Mesa.create({ nome: mesa.nome }, { client: trx })
})

await tentativa.catch((erro) => console.log(erro.code))
console.log((await Mesa.query().firstOrFail()).lugares)
```

```text O nome repetido falhou, e o 99 voltou atrás
SQLITE_CONSTRAINT_UNIQUE
5
```

## [Factory](/conceitos/factories-e-seeders-no-adonis)

```ts database/factories/mesa_factory.ts
import factory from '@adonisjs/lucid/factories'
import Mesa from '#models/mesa'

export const MesaFactory = factory
  .define(Mesa, ({ faker }) => ({
    nome: `Mesa ${faker.string.alphanumeric(8)}`,
    lugares: faker.number.int({ min: 2, max: 8 }),
  }))
  .state('quebrada', (mesa) => {
    mesa.ativa = false
  })
  .build()
```

| Quero | Escrevo |
| --- | --- |
| Gravar uma | `await MesaFactory.create()` |
| Gravar três, com estado | `await MesaFactory.apply('quebrada').createMany(3)` |
| Fixar um valor | `await MesaFactory.merge({ lugares: 6 }).create()` |
| Só na memória | `await MesaFactory.make()` |

## Hooks

`@beforeSave()`, `@beforeCreate()`, `@beforeUpdate()`, `@beforeDelete()` e os `after…` de mesmo nome são métodos `static` do model. Há também `@beforeFind()`, `@beforeFetch()` e `@beforePaginate()`. Veja [escopos e hooks](/conceitos/escopos-e-hooks-do-lucid).

> [!atencao] Viu a mesma consulta se repetir?
>
> É o [N+1](/conceitos/preload-no-lucid). Troque a busca dentro do laço por um `preload` antes dele.
