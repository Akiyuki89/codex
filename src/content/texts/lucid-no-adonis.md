> [!definicao]
>
> O **Lucid** é a parte do Adonis que conversa com o banco de dados. Ele é um **ORM**: uma ferramenta que deixa você tratar linhas de uma tabela como objetos do JavaScript. Por baixo, tudo vira [SQL](/conceitos/o-que-e-sql).

> [!analogia] A bibliotecária
>
> Você pede “aquele livro da Clarice, o mais antigo”. Você não sabe o corredor nem o código da estante. A bibliotecária sabe: ela traduz o seu pedido para a etiqueta certa, busca e entrega na sua mão. O banco é o acervo. O Lucid é a bibliotecária.

```animacao
bibliotecaria-adonisjs
```

## As quatro peças

| Peça | O que é | Onde fica |
| --- | --- | --- |
| Conexão | O endereço do banco | `config/database.ts` |
| Migration | O passo que cria ou muda uma tabela | `database/migrations` |
| Schema | As colunas em TypeScript, **geradas** | `database/schema.ts` |
| Model | A classe que você usa no dia a dia | `app/models` |

O caminho é sempre o mesmo:

**Do rascunho à consulta**

```fluxo
Você escreve a migration
O comando cria a tabela no banco
O Adonis lê a tabela e gera o schema
O model herda as colunas do schema
Você consulta pelo model
```

Você não repete a lista de colunas em lugar nenhum. O banco é a fonte da verdade.

## A mesma pergunta de três jeitos

```ts rascunho.ts
import db from '@adonisjs/lucid/services/db'
import Quarto from '#models/quarto'

const comModel = await Quarto.query().where('capacidade', '>', 2).orderBy('nome')
console.log(comModel.map((quarto) => quarto.nome))

const semModel = await db
  .from('quartos')
  .where('capacidade', '>', 2)
  .orderBy('nome')
  .select('nome', 'diaria_centavos')
console.log(semModel)

const sqlPuro = await db.rawQuery('select count(*) as total from quartos where capacidade > ?', [2])
console.log(sqlPuro)
```

```text Saída
[ 'Ipê', 'Pitanga' ]
[
  { nome: 'Ipê', diaria_centavos: 38000 },
  { nome: 'Pitanga', diaria_centavos: 31000 }
]
[ { total: 2 } ]
```

- Com **model**, você recebe objetos `Quarto`, com métodos e relações. Use quase sempre.
- Com **`db`**, vêm linhas cruas, com o nome real da coluna. Bom para relatórios.
- Com **SQL puro**, você pode tudo. Bom para uma consulta que o construtor não expressa.

> [!nao] Nunca cole um valor no SQL
>
> Escrever o texto com `${nome}` no meio deixa um visitante mandar comandos ao seu banco. Isso é **injeção de SQL**. Use o `?` e passe o valor na lista ao lado, como acima. O model e o `db` já fazem isso por você.

## Trocar de banco

O kit começa com **SQLite**, que é um arquivo em `tmp/db.sqlite3`. Não há servidor para instalar, e os exemplos desta trilha rodam nele. Para usar o [PostgreSQL](/conceitos/o-que-e-postgresql), instale o driver com `npm install pg` e troque a conexão:

```ts config/database.ts
import env from '#start/env'
import { defineConfig } from '@adonisjs/lucid'

const dbConfig = defineConfig({
  connection: 'postgres',
  connections: {
    postgres: {
      client: 'pg',
      connection: env.get('DATABASE_URL'),
      migrations: { naturalSort: true, paths: ['database/migrations'] },
      schemaGeneration: { enabled: true, rulesPaths: ['./database/schema_rules.js'] },
    },
  },
})

export default dbConfig
```

O endereço do banco, com a senha, mora no `.env`. As migrations e os models continuam iguais.

O que muda na prática: o `rawQuery` no PostgreSQL devolve um objeto, e as linhas ficam em `.rows`. E o SQLite guarda verdadeiro e falso como 1 e 0, o que pede um ajuste no [model](/conceitos/models-do-lucid).

> [!sim] SQLite de verdade
>
> Serve para aprender, para testes e para sistemas pequenos num servidor só.

> [!nao] Quando sair dele
>
> Vários servidores ao mesmo tempo ou muita escrita simultânea pedem PostgreSQL ou MySQL.

> [!atencao] ORM não dispensa SQL
>
> O Lucid escreve o SQL, mas quem percebe que uma consulta está lenta é você. Aprenda a ver o que ele gera: `consulta.toQuery()` mostra o texto, e `debug: true` na conexão imprime tudo no terminal.
