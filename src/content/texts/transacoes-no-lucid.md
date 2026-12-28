> [!definicao]
>
> Uma **transação** junta várias operações do banco num pacote só. Se todas derem certo, o pacote é confirmado: **commit**. Se uma falhar, tudo volta ao que era: **rollback**.

> [!analogia] Os dois sins do casamento
>
> No cartório, um diz “sim”. Depois o outro diz “sim”. Só então o casamento vale. Se o segundo sair correndo, o primeiro não fica meio casado: **nada aconteceu**. Não existe metade.

```animacao
dois-sins-adonisjs
```

## Tudo ou nada

A pousada troca um hóspede de quarto: cancela uma reserva e cria outra. Se a segunda parte falhar, a pessoa não pode ficar sem quarto nenhum.

```ts rascunho.ts
import db from '@adonisjs/lucid/services/db'
import Reserva from '#models/reserva'

async function trocarDeQuarto(reservaId: number, novoQuartoId: number) {
  return db.transaction(async (trx) => {
    const antiga = await Reserva.findOrFail(reservaId, { client: trx })
    await antiga.merge({ situacao: 'cancelada' }).save()

    return Reserva.create(
      {
        userId: antiga.userId,
        quartoId: novoQuartoId,
        entrada: antiga.entrada,
        saida: antiga.saida,
        totalCentavos: antiga.totalCentavos,
      },
      { client: trx }
    )
  })
}

await trocarDeQuarto(1, 999).catch((erro) => console.log(erro.code))
console.log((await Reserva.findOrFail(1)).situacao)

const nova = await trocarDeQuarto(1, 3)
console.log((await Reserva.findOrFail(1)).situacao, '->', nova.quartoId)
```

```text Saída
SQLITE_CONSTRAINT_FOREIGNKEY
confirmada
cancelada -> 3
```

O quarto 999 não existe, e o banco recusou. O cancelamento, que já tinha sido feito, **voltou atrás**. Você não escreveu o rollback: qualquer erro dentro da função faz isso.

## O client: trx

O `trx` é a conexão que está dentro do pacote. Toda operação precisa dizer que faz parte dele:

| Operação | Como entra |
| --- | --- |
| Buscar | `Model.findOrFail(id, { client: trx })` |
| Consultar | `Model.query({ client: trx })` |
| Criar | `Model.create(dados, { client: trx })` |
| Objeto novo | `objeto.useTransaction(trx)` |
| Objeto buscado com `trx` | Já entrou sozinho |
| Relação de um objeto com `trx` | Já entrou sozinha |

> [!nao] A consulta que ficou de fora
>
> Esquecer o `{ client: trx }` numa linha não dá erro. Ela grava na hora, por outra conexão, e **não** volta atrás. No SQLite, que tem um escritor por vez, ela pode até travar esperando a própria transação.

## A reserva dupla

Duas pessoas pedem o Jatobá para os mesmos dias, no mesmo segundo. As duas consultas dizem “está livre”, e as duas gravam. Isso se chama **condição de corrida**. A saída é conferir e gravar dentro da mesma transação, segurando a linha do quarto:

```ts app/services/reservar_quarto.ts
import { type DateTime } from 'luxon'
import { Exception } from '@adonisjs/core/exceptions'
import db from '@adonisjs/lucid/services/db'
import Quarto from '#models/quarto'
import Reserva from '#models/reserva'

type Pedido = { userId: number; quartoId: number; entrada: DateTime; saida: DateTime }

export async function reservarQuarto({ userId, quartoId, entrada, saida }: Pedido) {
  return db.transaction(async (trx) => {
    const quarto = await Quarto.query({ client: trx })
      .where('id', quartoId)
      .ifDialect('postgres', (consulta) => consulta.forUpdate())
      .firstOrFail()

    const ocupado = await Reserva.query({ client: trx })
      .where('quartoId', quartoId)
      .where('situacao', 'confirmada')
      .where('entrada', '<', saida.toSQLDate()!)
      .where('saida', '>', entrada.toSQLDate()!)
      .first()

    if (ocupado) {
      throw new Exception('Quarto ocupado nessas datas', { status: 409, code: 'E_OCUPADO' })
    }

    const noites = saida.diff(entrada, 'days').days
    return Reserva.create(
      { userId, quartoId, entrada, saida, totalCentavos: noites * quarto.diariaCentavos },
      { client: trx }
    )
  })
}
```

```ts rascunho.ts
import { DateTime } from 'luxon'
import { reservarQuarto } from '#services/reservar_quarto'

const dias = { entrada: DateTime.fromISO('2027-05-01'), saida: DateTime.fromISO('2027-05-04') }

const resultados = await Promise.allSettled([
  reservarQuarto({ userId: 2, quartoId: 1, ...dias }),
  reservarQuarto({ userId: 3, quartoId: 1, ...dias }),
])
console.log(resultados.map((r) => (r.status === 'fulfilled' ? 'reservou' : r.reason.message)))
```

```text Saída
[ 'reservou', 'Quarto ocupado nessas datas' ]
```

O `forUpdate` diz ao PostgreSQL: “ninguém mais mexe nesta linha até eu terminar”. O segundo pedido espera, e então vê a reserva do primeiro. O SQLite não tem essa trava, mas também não precisa: o Adonis usa uma conexão só, e as transações entram em fila.

As duas comparações de data dizem “começa antes de eu sair **e** termina depois de eu entrar”. É assim que se descobre se dois períodos se cruzam.

> [!sim] Transação curta
>
> Abra, grave, feche. Enquanto ela está aberta, outros esperam.

> [!nao] Nada de rede lá dentro
>
> Chamar o serviço de pagamento no meio da transação segura o banco por segundos. E cobrança não tem rollback.

> [!atencao] Depois do commit
>
> Para avisar só quando estiver gravado de verdade, use `trx.after('commit', () => …)`. O e-mail de confirmação sai se, e somente se, a reserva existe.
