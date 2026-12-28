> [!definicao]
>
> **Autorizar** é decidir se uma pessoa já identificada **pode** fazer aquilo. O **Bouncer** é o pacote oficial do Adonis para escrever essas regras num lugar só. Cada regra solta se chama **ability**.

> [!analogia] A lista na geladeira
>
> Os pais saem e deixam a lista para a babá: “doce, só depois do jantar”, “televisão, só o seu programa”. A criança pergunta, a babá consulta a **lista**. Ela não inventa e não negocia. O controller pergunta, e o Bouncer consulta.

```animacao
lista-na-geladeira-adonisjs
```

## Escrever as regras

Depois de `node ace add @adonisjs/bouncer`, elas moram em `app/abilities/main.ts`:

```ts app/abilities/main.ts
import { Bouncer } from '@adonisjs/bouncer'
import type Reserva from '#models/reserva'
import type User from '#models/user'

export const verCaixa = Bouncer.ability((user: User) => {
  return user.cargo === 'gerente'
})

export const cancelarReserva = Bouncer.ability((user: User, reserva: Reserva) => {
  return user.id === reserva.userId || user.cargo === 'gerente'
})
```

A primeira olha só para a **pessoa**. A segunda olha para a pessoa **e** para a coisa. É a diferença que um middleware de cargo não alcança: ele não conhece a reserva.

## Perguntar

```ts start/routes.ts
import { middleware } from '#start/kernel'
import Reserva from '#models/reserva'
import { cancelarReserva, verCaixa } from '#abilities/main'

router
  .group(() => {
    router.get('/caixa', async ({ bouncer }) => {
      await bouncer.authorize(verCaixa)
      return { total: 148000 }
    })

    router.delete('/reservas/:id', async ({ bouncer, params, response }) => {
      const reserva = await Reserva.findOrFail(params.id)
      if (await bouncer.denies(cancelarReserva, reserva)) {
        return response.forbidden({ mensagem: 'Esta reserva não é sua' })
      }
      await reserva.merge({ situacao: 'cancelada' }).save()
      return { situacao: reserva.situacao }
    })
  })
  .use(middleware.auth())
```

Você passa só a reserva. O Bouncer põe o usuário logado na frente, sozinho.

A reserva 1 é da Bia. A 2 é do Caio. Vamos entrar como **Bia**:

```bash
curl http://localhost:3333/caixa -H "authorization: Bearer $BIA"
curl -X DELETE http://localhost:3333/reservas/1 -H "authorization: Bearer $BIA"
curl -X DELETE http://localhost:3333/reservas/2 -H "authorization: Bearer $BIA"
```

```text Saída
{"errors":[{"message":"Access denied"}]}
{"situacao":"cancelada"}
{"mensagem":"Esta reserva não é sua"}
```

## As quatro perguntas

| Método | Devolve |
| --- | --- |
| `authorize(regra, coisa)` | Nada, ou lança um erro que vira **403** |
| `allows(regra, coisa)` | `true` se pode |
| `denies(regra, coisa)` | `true` se **não** pode |
| `execute(regra, coisa)` | Um objeto com a resposta, a mensagem e o status |

O `authorize` é o mais seguro. Se você esquecer de tratar, ele barra do mesmo jeito. Já esquecer o `if` em volta do `allows` libera todo mundo.

## Uma recusa com explicação

A regra pode devolver mais do que sim ou não:

```ts app/abilities/main.ts
import { AuthorizationResponse } from '@adonisjs/bouncer'

export const verReserva = Bouncer.ability((user: User, reserva: Reserva) => {
  if (user.id === reserva.userId) return true
  return AuthorizationResponse.deny('Reserva não encontrada', 404)
})
```

O 404 no lugar do 403 é um truque honesto: o 403 **confirma** que a reserva existe. Quando a existência já é segredo, finja que não há nada.

## Visitantes

Sem ninguém logado, toda regra responde não. Para uma regra que vale também para visitante, declare: `Bouncer.ability({ allowGuest: true }, (user: User | null, quarto: Quarto) => …)`.

> [!sim] Muitas regras da mesma coisa
>
> Ver, editar, cancelar, avaliar uma reserva: passe para uma [policy](/conceitos/policies-do-adonis).

> [!nao] Só esconder o botão
>
> A tela sem o botão “Apagar” ajuda a pessoa certa. A pessoa errada chama a rota direto. Confira nos dois lugares.

> [!atencao] Busque já filtrado
>
> Melhor que buscar a reserva e depois conferir o dono é buscar só entre as da pessoa: `user.related('reservas').query().where('id', id).firstOrFail()`. O que não é dela dá 404, sem regra para esquecer. Use o Bouncer para o que a consulta não resolve.
