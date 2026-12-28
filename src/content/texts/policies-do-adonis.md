> [!definicao]
>
> Uma **policy** é uma classe que junta as regras de permissão de **um assunto**. Em vez de abilities soltas, você tem `ReservaPolicy` com `ver`, `cancelar` e `avaliar`.

> [!analogia] A caixa de cada jogo
>
> Na estante há truco, xadrez e dominó. Cada caixa traz o **seu** folheto de regras. Ninguém junta tudo num livrão. Quer saber se o cavalo pula? Abre a caixa do xadrez. A policy é o folheto que mora junto do jogo.

```animacao
caixa-de-cada-jogo-adonisjs
```

## Criar

```bash
node ace make:policy reserva cancelar avaliar --model=reserva
```

```text Saída
DONE:    create app/policies/reserva_policy.ts
```

```ts app/policies/reserva_policy.ts
import { BasePolicy } from '@adonisjs/bouncer'
import type { AuthorizerResponse } from '@adonisjs/bouncer/types'
import { DateTime } from 'luxon'
import type Reserva from '#models/reserva'
import type User from '#models/user'

export default class ReservaPolicy extends BasePolicy {
  before(user: User | null, acao: string) {
    if (user?.cargo === 'gerente' && acao !== 'avaliar') return true
  }

  cancelar(user: User, reserva: Reserva): AuthorizerResponse {
    return user.id === reserva.userId && reserva.entrada > DateTime.now()
  }

  avaliar(user: User, reserva: Reserva): AuthorizerResponse {
    return user.id === reserva.userId && reserva.saida < DateTime.now()
  }
}
```

Leia em português: o hóspede cancela a própria reserva, antes de chegar. E só avalia depois de sair. A gerência cancela qualquer uma, mas **não** escreve avaliação no lugar de ninguém.

## O before

| Devolve | O que acontece |
| --- | --- |
| `true` | Liberado, sem olhar a regra |
| `false` | Negado, sem olhar a regra |
| Nada | Segue para a regra da ação |

> [!nao] O return a mais
>
> Escrever `return user?.cargo === 'gerente'` no `before` parece igual e não é. Para o hóspede, ele devolve `false`, e **tudo** fica negado. Devolva `true` ou nada.

## Usar no controller

```ts app/controllers/reservas_controller.ts
import type { HttpContext } from '@adonisjs/core/http'
import Reserva from '#models/reserva'
import ReservaPolicy from '#policies/reserva_policy'

export default class ReservasController {
  async destroy({ bouncer, params }: HttpContext) {
    const reserva = await Reserva.findOrFail(params.id)
    await bouncer.with(ReservaPolicy).authorize('cancelar', reserva)

    await reserva.merge({ situacao: 'cancelada' }).save()
    return { situacao: reserva.situacao }
  }

  async show({ bouncer, params }: HttpContext) {
    const reserva = await Reserva.findOrFail(params.id)
    const regras = bouncer.with(ReservaPolicy)

    return {
      id: reserva.id,
      pode: {
        cancelar: await regras.allows('cancelar', reserva),
        avaliar: await regras.allows('avaliar', reserva),
      },
    }
  }
}
```

```ts start/routes.ts
import { middleware } from '#start/kernel'

router
  .resource('reservas', controllers.Reservas)
  .only(['show', 'destroy'])
  .use('*', middleware.auth())
```

Ana é gerente. Caio é hóspede, e a reserva 1 não é dele:

```bash
curl http://localhost:3333/reservas/1 -H "authorization: Bearer $CAIO"
curl -X DELETE http://localhost:3333/reservas/1 -H "authorization: Bearer $CAIO"
curl -X DELETE http://localhost:3333/reservas/1 -H "authorization: Bearer $ANA"
```

```text Saída
{"id":1,"pode":{"cancelar":false,"avaliar":false}}
{"errors":[{"message":"Access denied"}]}
{"situacao":"cancelada"}
```

O `show` mostra um padrão valioso: o servidor **conta à tela** o que a pessoa pode. O front-end mostra ou esconde os botões sem conhecer a regra. Se ela mudar, a tela acompanha. Num projeto com [transformers](/conceitos/transformers-no-adonis), esse `pode` fica dentro deles.

Nas páginas Edge, há um comando pronto: `@can('ReservaPolicy.cancelar', reserva)` … `@end`.

## Policy, ability ou middleware?

| Pergunta | Ferramenta |
| --- | --- |
| Está logado? | Middleware `auth` |
| Tem tal cargo, para um grupo inteiro de rotas? | Middleware próprio, ou ability |
| Pode fazer isto **com esta** coisa? | Policy |
| O quarto está livre nessas datas? | Nenhuma: é regra de negócio |

> [!sim] Uma ação, um método
>
> Mesmo que `editar` e `cancelar` sejam iguais hoje. Quando um mudar, o outro não muda junto.

> [!atencao] Fácil de testar
>
> A policy é uma classe comum. Num [teste](/conceitos/testes-no-adonis), crie um `User` e uma `Reserva` na memória e chame `new ReservaPolicy().cancelar(user, reserva)`. Sem servidor e sem banco. Teste sempre o caso do “não pode”.
