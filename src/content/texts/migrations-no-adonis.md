> [!definicao]
>
> Uma **migration** é um arquivo que descreve **uma mudança** na estrutura do banco: criar uma tabela, acrescentar uma coluna. Juntas, em ordem, elas constroem o banco inteiro do zero.

> [!analogia] As dobras do origami
>
> O tsuru sai de uma folha lisa e vinte dobras, **em ordem**. Qualquer pessoa com a mesma lista chega ao mesmo pássaro. Errou a última? Desfaz só ela. As migrations são a lista de dobras do seu banco. Seu colega baixa o projeto, segue a lista e tem um banco igual ao seu.

```animacao
dobras-do-origami-adonisjs
```

## Criar uma tabela

```bash
node ace make:migration quartos
```

```text Saída
DONE:    create database/migrations/1798408917654_create_quartos_table.ts
```

O número no nome é a hora da criação. É ele que garante a ordem. Preencha o arquivo:

```ts database/migrations/1790000000001_create_quartos_table.ts
import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'quartos'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      table.string('nome', 80).notNullable().unique()
      table.integer('capacidade').unsigned().notNullable()
      table.integer('diaria_centavos').unsigned().notNullable()
      table.boolean('ativo').notNullable().defaultTo(true)

      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
```

```bash
node ace migration:run
```

```text Saída
❯ migrating database/migrations/1790000000001_create_quartos_table
❯ migrated database/migrations/1790000000001_create_quartos_table
Migrated in 28 ms
❯ Scanned "sqlite" database and found 3 tables
❯ Scanned table auth_access_tokens
❯ Scanned table quartos
❯ Scanned table users
❯ Creating schema classes for scanned tables
[ success ] Schema classes generated (11 ms)
```

Repare nas linhas finais: ele leu o banco e gerou as classes. Veja o que saiu:

```ts database/schema.ts (trecho gerado, não edite)
export class QuartoSchema extends BaseModel {
  static $columns = ['ativo', 'capacidade', 'createdAt', 'diariaCentavos', 'id', 'nome', 'updatedAt'] as const
  $columns = QuartoSchema.$columns
  @column()
  declare ativo: boolean
  @column()
  declare capacidade: number
  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime
  @column()
  declare diariaCentavos: number
  @column({ isPrimary: true })
```

`diaria_centavos` no banco virou `diariaCentavos` no código. O [model](/conceitos/models-do-lucid) vai herdar daqui.

> [!sim] Dinheiro em centavos
>
> Guarde valores como inteiros. `380.10` vira conta torta; `38010` não.

## Mudar uma tabela que já existe

O nome do arquivo conta a intenção. Com `add_…_to_quartos_table`, o comando já prepara um `alterTable`:

```bash
node ace make:migration add_descricao_to_quartos_table
```

```text Saída
DONE:    create database/migrations/1798408918543_alter_quartos_table.ts
```

```ts database/migrations/1790000000002_alter_quartos_table.ts
import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'quartos'

  async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.text('descricao').nullable()
    })
  }

  async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumn('descricao')
    })
  }
}
```

Coluna nova em tabela com dados precisa ser `nullable` ou ter `defaultTo`. Senão, o que o banco poria nas linhas antigas?

## Os comandos

| Comando | Faz |
| --- | --- |
| `migration:run` | Aplica as que faltam |
| `migration:run --dry-run` | Só mostra o SQL |
| `migration:status` | Lista o que foi e o que falta |
| `migration:rollback` | Desfaz o último lote |
| `migration:fresh --seed` | **Apaga tudo**, refaz e semeia |

O Adonis sabe o que já rodou por uma tabela chamada `adonis_schema`.

> [!nao] Não edite o passado
>
> Mudar uma migration que já rodou não muda o banco de ninguém: ela está marcada como feita. Escreva uma nova.

> [!atencao] Em produção, só para a frente
>
> Ligue `disableRollbacksInProduction: true` na configuração de migrations. Um `down` que remove uma coluna apaga dados reais. Para corrigir, crie outra migration. Se precisar mover dados, faça isso dentro de `this.defer(async (db) => …)`, que roda na ordem certa.
