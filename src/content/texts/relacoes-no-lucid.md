> [!definicao]
>
> Uma **relação** é a ligação entre duas tabelas. No Lucid, você declara essa ligação no [model](/conceitos/models-do-lucid) e depois navega por ela: das reservas de um quarto ao quarto de uma reserva.

> [!analogia] A pulseirinha da maternidade
>
> Quem usa a pulseira é o **bebê**, e nela está o nome da mãe. A mãe não carrega uma lista de filhos na roupa. Para achar os filhos dela, alguém olha as pulseiras. A coluna `quarto_id`, na reserva, é a pulseira.

```animacao
pulseirinha-da-maternidade-adonisjs
```

## Quem guarda a chave

A tabela `reservas` tem a coluna `quarto_id`. Isso decide os nomes:

| Relação | Leia assim | Vai no model que |
| --- | --- | --- |
| `belongsTo` | A reserva **pertence a** um quarto | Tem a coluna `quarto_id` |
| `hasMany` | O quarto **tem muitas** reservas | É apontado pela coluna |
| `hasOne` | O hóspede **tem um** documento | É apontado, no máximo uma vez |

Na [migration](/conceitos/migrations-no-adonis), a coluna nasce assim: `table.integer('quarto_id').unsigned().references('quartos.id')`. O `references` faz o banco recusar uma reserva de quarto que não existe.

## Declarar dos dois lados

```ts app/models/reserva.ts
import { belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import { ReservaSchema } from '#database/schema'
import Quarto from '#models/quarto'
import User from '#models/user'

export default class Reserva extends ReservaSchema {
  @belongsTo(() => Quarto)
  declare quarto: BelongsTo<typeof Quarto>

  @belongsTo(() => User)
  declare user: BelongsTo<typeof User>
}
```

```ts app/models/quarto.ts
import { column, hasMany } from '@adonisjs/lucid/orm'
import type { HasMany } from '@adonisjs/lucid/types/relations'
import { QuartoSchema } from '#database/schema'
import Reserva from '#models/reserva'

export default class Quarto extends QuartoSchema {
  @column({ consume: Boolean })
  declare ativo: boolean

  @hasMany(() => Reserva)
  declare reservas: HasMany<typeof Reserva>
}
```

Pelo nome, o Lucid deduz a coluna: `Quarto` com chave `id` vira `quartoId`. Se a sua for outra, escreva `@hasMany(() => Reserva, { foreignKey: 'idDoQuarto' })`.

A função `() => Reserva` não é enfeite. Os dois arquivos importam um ao outro. Com a função, a busca só acontece depois que ambos carregaram.

## Consultar pela relação

```ts rascunho.ts
import { DateTime } from 'luxon'
import Quarto from '#models/quarto'

const jatoba = await Quarto.findOrFail(1)

const confirmadas = await jatoba.related('reservas').query().where('situacao', 'confirmada')
console.log(confirmadas.map((reserva) => reserva.entrada.toISODate()))

const nova = await jatoba.related('reservas').create({
  userId: 3,
  entrada: DateTime.fromISO('2027-04-01'),
  saida: DateTime.fromISO('2027-04-03'),
  totalCentavos: 48000,
})
console.log(nova.quartoId)
```

```text Saída
[ '2027-01-10' ]
1
```

O `related('reservas').query()` já vem filtrado por aquele quarto. O `create` preenche o `quartoId` sozinho. Fica difícil errar o dono.

## Erro comum: a relação que veio vazia

```ts rascunho.ts
import Reserva from '#models/reserva'

const reserva = await Reserva.findOrFail(1)
console.log(reserva.quarto)

await reserva.load('quarto')
console.log(reserva.quarto.nome)
```

```text Saída
undefined
Jatobá
```

A declaração só ensina o caminho. Ela não busca nada. Peça com `load`, para um objeto que você já tem, ou com [preload](/conceitos/preload-no-lucid), para uma lista.

## Pelo caminho do meio

O `hasManyThrough` atravessa uma tabela. “As avaliações de todos os quartos de um prédio” passa por `quartos` para chegar em `avaliacoes`. Use quando a pergunta se repete; para um caso só, uma consulta com `join` resolve.

> [!sim] Declare os dois lados
>
> Mesmo que hoje você só use um. Custa duas linhas, e a consulta de amanhã sai natural.

> [!nao] Apagar em cascata sem pensar
>
> `onDelete('CASCADE')` apaga os filhos junto com o pai. Bom para itens de um pedido. Perigoso para reservas, que são histórico.

> [!atencao] Crie o índice
>
> A chave estrangeira não ganha índice sozinha no PostgreSQL nem no SQLite. Sem ele, “as reservas deste quarto” lê a tabela inteira. Ponha `table.index(['quarto_id'])` na migration.
