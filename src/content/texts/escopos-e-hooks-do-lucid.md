> [!definicao]
>
> Um **escopo** é um filtro de consulta com **nome**, que você aplica quando quer. Um **hook** é uma função que o model chama **sozinho** em certos momentos, como antes de salvar.

> [!analogia] O micro-ondas
>
> O botão **Pipoca** guarda tempo e potência. Você aperta quando quer: é o escopo. Já a **luz** acende toda vez que a porta abre, sem ninguém pedir: é o hook. Os dois poupam trabalho. Mas a luz também acende quando você não esperava.

```animacao
micro-ondas-adonisjs
```

## Escopos: filtros com nome

“Quarto disponível” quer dizer ativo e com lugar para tanta gente. Em vez de repetir isso em cada consulta:

```ts app/models/quarto.ts
import { column, hasMany, manyToMany, scope, beforeSave, beforeDelete } from '@adonisjs/lucid/orm'
import type { HasMany, ManyToMany } from '@adonisjs/lucid/types/relations'
import { QuartoSchema } from '#database/schema'
import Avaliacao from '#models/avaliacao'
import Comodidade from '#models/comodidade'
import Reserva from '#models/reserva'

export default class Quarto extends QuartoSchema {
  static disponivel = scope((consulta, pessoas: number = 1) => {
    consulta.where('ativo', true).where('capacidade', '>=', pessoas)
  })

  @beforeSave()
  static arrumarNome(quarto: Quarto) {
    if (quarto.$dirty.nome) {
      quarto.nome = quarto.nome.trim().replace(/\s+/g, ' ')
    }
  }

  @beforeDelete()
  static async protegerHistorico(quarto: Quarto) {
    const reserva = await quarto.related('reservas').query().first()
    if (reserva) throw new Error('Quarto com reservas não pode ser apagado')
  }

  @column({ consume: Boolean })
  declare ativo: boolean

  @hasMany(() => Reserva)
  declare reservas: HasMany<typeof Reserva>

  @hasMany(() => Avaliacao)
  declare avaliacoes: HasMany<typeof Avaliacao>

  @manyToMany(() => Comodidade)
  declare comodidades: ManyToMany<typeof Comodidade>
}
```

```ts rascunho.ts
import Quarto from '#models/quarto'

const paraTres = await Quarto.query().withScopes((escopos) => escopos.disponivel(3))
console.log(paraTres.map((quarto) => quarto.nome))
```

```text Saída
[ 'Ipê' ]
```

O dia em que “disponível” mudar, você mexe numa linha. O escopo também funciona dentro de um `preload`.

## Hooks: o que roda sozinho

O model acima tem dois. Veja os dois em ação:

```ts rascunho.ts
import Quarto from '#models/quarto'

const cedro = await Quarto.create({ nome: '  Cedro   Rosa ', capacidade: 2, diariaCentavos: 21000 })
console.log(`[${cedro.nome}]`)

const jatoba = await Quarto.findOrFail(1)
await jatoba.delete().catch((erro) => console.log(erro.message))
```

```text Saída
[Cedro Rosa]
Quarto com reservas não pode ser apagado
```

Um erro lançado num hook `before` **cancela** a operação.

| Hook | Roda |
| --- | --- |
| `beforeSave` / `afterSave` | Ao criar **e** ao editar |
| `beforeCreate` / `afterCreate` | Só ao criar |
| `beforeUpdate` / `afterUpdate` | Só ao editar |
| `beforeDelete` / `afterDelete` | Ao apagar um objeto |
| `beforeFind`, `beforeFetch`, `beforePaginate` | Antes de buscar um, vários ou uma página |

> [!nao] Por que o $dirty
>
> O `beforeSave` roda em toda gravação. O caso clássico é cifrar a senha: sem conferir `$dirty`, ao trocar só o telefone, a senha já cifrada seria cifrada **de novo**, e a pessoa não entra mais. No kit, o `withAuthFinder` já cuida disso.

## Quando o hook não roda

```ts rascunho.ts
import Quarto from '#models/quarto'

await Quarto.query().where('id', 2).update({ nome: '  Ipê  ' })
const ipe = await Quarto.findOrFail(2)
console.log(`[${ipe.nome}]`)
```

```text Saída
[  Ipê  ]
```

O `update` em massa fala direto com o banco, e os espaços ficaram. O mesmo vale para o `delete` em massa. Regra que **não pode** falhar mora no banco, como um índice único ou uma chave estrangeira.

## Apagar sem apagar

O **soft delete** marca a linha com `deletado_em` em vez de remover. O Lucid não traz isso pronto. Você cria a coluna, e um escopo `naoApagados`. Dá para esconder tudo com `beforeFind`, `beforeFetch` e `beforePaginate`. Mas pense bem: um filtro invisível confunde quem lê a consulta depois.

> [!sim] Hook curto e local
>
> Arrumar um texto, preencher um código, impedir uma exclusão.

> [!nao] Hook que manda e-mail
>
> O `afterSave` roda **antes** de a [transação](/conceitos/transacoes-no-lucid) terminar. Se ela for desfeita, o e-mail já foi. Use um [evento](/conceitos/eventos-no-adonis) depois de gravar.

> [!atencao] O teste do susto
>
> Antes de criar um hook, pergunte: “quem chamar `save()` daqui a um ano vai se assustar com isto?”. Se sim, faça um método com nome, como `quarto.desativar()`, e deixe a ação à vista.
