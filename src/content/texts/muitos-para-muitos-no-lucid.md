> [!definicao]
>
> Uma relação **muitos para muitos** existe quando cada lado pode ter vários do outro. Um quarto tem várias comodidades, e a mesma comodidade está em vários quartos. A ligação mora numa tabela do meio, a **tabela pivô**.

> [!analogia] O elenco dos filmes
>
> Uma atriz fez vários filmes, e cada filme tem vários atores. Onde anotar isso? Nem na ficha da atriz, nem na do filme. Existe uma lista só de **pares**: “Fernanda, em Central do Brasil, como Dora”. O papel não é da atriz nem do filme. Ele é **do par**.

```animacao
elenco-dos-filmes-adonisjs
```

## A tabela do meio

Ela leva o nome das duas, no singular e em ordem alfabética: `comodidade_quarto`. A criação dela é assim:

```ts database/migrations/1790000000004_create_comodidade_quarto_table.ts
import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'comodidade_quarto'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.integer('quarto_id').unsigned().references('quartos.id').onDelete('CASCADE')
      table.integer('comodidade_id').unsigned().references('comodidades.id').onDelete('CASCADE')
      table.string('observacao', 80).nullable()
      table.primary(['quarto_id', 'comodidade_id'])
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
```

O `primary` com as duas colunas impede o mesmo par de aparecer duas vezes.

## Declarar no model

```ts app/models/quarto.ts
import { column, hasMany, manyToMany } from '@adonisjs/lucid/orm'
import type { HasMany, ManyToMany } from '@adonisjs/lucid/types/relations'
import { QuartoSchema } from '#database/schema'
import Avaliacao from '#models/avaliacao'
import Comodidade from '#models/comodidade'
import Reserva from '#models/reserva'

export default class Quarto extends QuartoSchema {
  @column({ consume: Boolean })
  declare ativo: boolean

  @hasMany(() => Reserva)
  declare reservas: HasMany<typeof Reserva>

  @hasMany(() => Avaliacao)
  declare avaliacoes: HasMany<typeof Avaliacao>

  @manyToMany(() => Comodidade, { pivotColumns: ['observacao'] })
  declare comodidades: ManyToMany<typeof Comodidade>
}
```

O `pivotColumns` pede para trazer também a coluna extra. Do outro lado, `Comodidade` pode declarar `quartos` do mesmo jeito.

## Ligar, desligar, igualar

```ts rascunho.ts
import Quarto from '#models/quarto'

const quarto = await Quarto.findByOrFail('nome', 'Araucária')

async function mostrar(momento: string) {
  await quarto.load('comodidades', (consulta) => consulta.orderBy('id'))
  const nomes = quarto.comodidades.map(({ nome, $extras }) => {
    return $extras.pivot_observacao ? `${nome} (${$extras.pivot_observacao})` : nome
  })
  console.log(momento.padEnd(8), nomes)
}

await mostrar('começo')

await quarto.related('comodidades').attach({ 1: { observacao: 'só no saguão' } })
await mostrar('attach')

await quarto.related('comodidades').detach([2])
await mostrar('detach')

await quarto.related('comodidades').sync([2, 3])
await mostrar('sync')
```

```text Saída
começo   [ 'Rede na varanda' ]
attach   [ 'Wi-Fi (só no saguão)', 'Rede na varanda' ]
detach   [ 'Wi-Fi (só no saguão)' ]
sync     [ 'Rede na varanda', 'Café da manhã' ]
```

- `attach` **acrescenta** pares.
- `detach([2])` tira aquele par. Sem argumento, tira **todos** daquele quarto. A comodidade em si continua existindo.
- `sync([2, 3])` compara e deixa **exatamente** aquela lista: criou o 2 e o 3, removeu o 1.

O `sync` é perfeito para uma tela com caixinhas de marcar: mande os marcados e pronto. Se a tela só acrescenta, passe `false` no fim, e nada é removido.

## Filtrar pela pivô

```ts rascunho.ts
import Quarto from '#models/quarto'

const comWifi = await Quarto.query()
  .whereHas('comodidades', (consulta) => consulta.where('comodidades.nome', 'Wi-Fi'))
  .orderBy('id')
console.log(comWifi.map((quarto) => quarto.nome))

const comObservacao = await Quarto.query().whereHas('comodidades', (consulta) => {
  consulta.wherePivot('observacao', 'só no saguão')
})
console.log(comObservacao.length)
```

```text Saída
[ 'Jatobá', 'Ipê', 'Pitanga' ]
0
```

O `whereHas` responde “quais quartos **têm**…”. Dentro dele, `where` olha a comodidade, e `wherePivot` olha a tabela do meio.

> [!nao] attach repetido
>
> O `attach` não verifica se o par já existe. Com a chave primária dupla, o banco recusa e dá erro. Sem ela, o quarto fica com dois Wi-Fi.

> [!sim] Quando a pivô vira gente
>
> Se o par ganha vida própria, com situação, datas e regras, ele merece um model. A reserva é isso: liga hóspede e quarto, e tem tanta coisa que virou `Reserva`.

> [!atencao] Um lote, uma transação
>
> `attach`, `detach` e `sync` rodam numa transação própria. Se o terceiro par falhar, os dois primeiros voltam atrás. Para juntar com outras gravações, abra você a [transação](/conceitos/transacoes-no-lucid).
