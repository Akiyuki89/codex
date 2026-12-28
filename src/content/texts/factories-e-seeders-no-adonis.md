> [!definicao]
>
> Uma **factory** é uma receita para fabricar registros com dados inventados. Um **seeder** é um arquivo que semeia o banco, com dados inventados ou com os de base. Os dois se completam.

> [!analogia] Os figurantes da novela
>
> A cena da feira precisa de gente. A produção não procura quarenta feirantes de verdade: chama **figurantes**, e diz só o que importa, “dois de chapéu”. A factory manda os figurantes. O seeder é quem monta a **cena**: põe cada um no lugar antes de gravar.

```animacao
figurantes-da-novela-adonisjs
```

## A receita

O comando `node ace make:factory Quarto` cria o arquivo. O `faker` já vem junto e inventa os dados:

```ts database/factories/quarto_factory.ts
import Factory from '@adonisjs/lucid/factories'
import Quarto from '#models/quarto'
import { AvaliacaoFactory } from '#database/factories/avaliacao_factory'

export const QuartoFactory = Factory.define(Quarto, ({ faker }) => ({
  nome: `Quarto ${faker.string.alphanumeric(8)}`,
  capacidade: faker.number.int({ min: 1, max: 4 }),
  diariaCentavos: faker.number.int({ min: 150, max: 400 }) * 100,
  ativo: true,
}))
  .state('desativado', (quarto) => {
    quarto.ativo = false
  })
  .relation('avaliacoes', () => AvaliacaoFactory)
  .build()
```

```ts database/factories/avaliacao_factory.ts
import Factory from '@adonisjs/lucid/factories'
import Avaliacao from '#models/avaliacao'
import { UserFactory } from '#database/factories/user_factory'

export const AvaliacaoFactory = Factory.define(Avaliacao, async ({ faker, $trx }) => {
  const user = await UserFactory.client($trx!).create()
  return { userId: user.id, nota: faker.number.int({ min: 1, max: 5 }) }
}).build()
```

```ts database/factories/user_factory.ts
import Factory from '@adonisjs/lucid/factories'
import User from '#models/user'

export const UserFactory = Factory.define(User, ({ faker }) => ({
  fullName: faker.person.fullName(),
  email: faker.internet.email({ provider: 'pousada.test' }).toLowerCase(),
  password: 'so-para-treino',
})).build()
```

## Fabricar

```ts rascunho.ts
import { QuartoFactory } from '#database/factories/quarto_factory'

const um = await QuartoFactory.merge({ nome: 'Cedro' }).create()
console.log(um.nome, um.$isPersisted)

const tres = await QuartoFactory.apply('desativado').createMany(3)
console.log(tres.map((quarto) => quarto.ativo))

const avaliado = await QuartoFactory.with('avaliacoes', 5).create()
console.log(avaliado.avaliacoes.length)

const soNaMemoria = await QuartoFactory.make()
console.log(soNaMemoria.$isPersisted)
```

```text Saída
Cedro true
[ false, false, false ]
5
false
```

| Chamada | Faz |
| --- | --- |
| `create` / `createMany(3)` | Grava no banco |
| `make` | Só monta o objeto, sem banco |
| `makeStubbed` | Monta e inventa um id, sem banco |
| `merge({...})` | Fixa o que importa para você |
| `apply('estado')` | Usa uma variação com nome |
| `with('relacao', 5)` | Cria os ligados junto |

O segredo é o `merge`: diga **só** o que aquele caso precisa. O resto a receita inventa.

## Montar a cena

O comando `node ace make:seeder comodidade` cria o arquivo:

```ts database/seeders/comodidade_seeder.ts
import { BaseSeeder } from '@adonisjs/lucid/seeders'
import Comodidade from '#models/comodidade'

export default class extends BaseSeeder {
  async run() {
    await Comodidade.updateOrCreateMany('nome', [
      { nome: 'Wi-Fi' },
      { nome: 'Banheira' },
      { nome: 'Aceita animais' },
    ])
  }
}
```

```bash
node ace db:seed --files database/seeders/comodidade_seeder.ts
node ace db:seed --files database/seeders/comodidade_seeder.ts
```

```text Saída
❯ completed database/seeders/comodidade_seeder
❯ completed database/seeders/comodidade_seeder
```

Rodou duas vezes e nada duplicou, porque o `updateOrCreateMany` procura pelo nome antes. O Adonis **não** anota quais seeders já rodaram. Com `create`, a cada rodada viriam repetidos.

## Dois tipos de seeder

- **De base**: comodidades, estados, planos. Rodam em todo ambiente e usam `updateOrCreateMany`.
- **De brincadeira**: quartos e hóspedes inventados. Só no desenvolvimento, com `static environment = ['development']` na classe.

Sem essa linha, um `db:seed` em produção enche o sistema real de gente falsa. Se um seeder depende de outro, numere os arquivos: `01_comodidade_seeder.ts`.

> [!sim] Banco novo em um comando
>
> `node ace migration:fresh --seed` apaga, refaz e semeia. Ótimo quando você troca de branch. Nunca rode em produção.

> [!atencao] Dados falsos, domínio falso
>
> Use e-mails terminados em `.test`. Esse final é reservado e nunca chega a ninguém. Já aconteceu de um teste mandar mensagem para pessoas reais porque o e-mail inventado existia.
