> [!definicao]
>
> Um **evento** é um aviso de que algo aconteceu. Um **listener** é quem escuta o aviso e faz alguma coisa. O **emitter** é o serviço do Adonis que liga os dois.

> [!analogia] O sino da escola
>
> O sino toca. As crianças guardam o caderno, a cozinha serve o lanche, o porteiro abre o pátio. O sino **não sabe** de nada disso. Se amanhã houver um clube de xadrez no recreio, ninguém mexe no sino.

```animacao
sino-da-escola-adonisjs
```

## O problema

Ao criar uma reserva, é preciso mandar o e-mail, avisar a limpeza e somar pontos. Se tudo isso mora no controller, ele cresce a cada ideia nova. Com um evento, o controller só anuncia.

## O fato

```bash
node ace make:event reserva_criada
```

```text Saída
DONE:    create app/events/reserva_criada.ts
```

```ts app/events/reserva_criada.ts
import { BaseEvent } from '@adonisjs/core/events'
import type Reserva from '#models/reserva'

export default class ReservaCriada extends BaseEvent {
  constructor(public reserva: Reserva) {
    super()
  }
}
```

O nome conta algo que **já aconteceu**. “ReservaCriada” é um fato. “EnviarEmail” seria uma ordem, e aí você deveria chamar a função.

## Quem reage

```ts app/listeners/avisar_limpeza.ts
import type ReservaCriada from '#events/reserva_criada'
import logger from '@adonisjs/core/services/logger'

export default class AvisarLimpeza {
  async handle({ reserva }: ReservaCriada) {
    logger.info(`limpeza: preparar o quarto ${reserva.quartoId}`)
  }
}
```

```ts app/listeners/somar_pontos.ts
import type ReservaCriada from '#events/reserva_criada'

export default class SomarPontos {
  async handle({ reserva }: ReservaCriada) {
    throw new Error(`tabela de pontos fora do ar (reserva ${reserva.id})`)
  }
}
```

A ligação fica em um arquivo só, que você cria com `node ace make:preload events`:

```ts start/events.ts
import { events } from '#generated/events'
import { listeners } from '#generated/listeners'
import emitter from '@adonisjs/core/services/emitter'
import logger from '@adonisjs/core/services/logger'

emitter.listen(events.ReservaCriada, [listeners.AvisarLimpeza, listeners.SomarPontos])

emitter.onError((_evento, erro) => {
  logger.error({ err: erro }, 'um listener falhou')
})
```

## O anúncio

```ts start/routes.ts
import { events } from '#generated/events'
import Reserva from '#models/reserva'

router.post('/anunciar', async () => {
  const reserva = await Reserva.firstOrFail()
  events.ReservaCriada.dispatch(reserva)
  return { ok: true }
})
```

```bash
curl -X POST http://localhost:3333/anunciar
```

```json Resposta
{ "ok": true }
```

```text No terminal do servidor
[22:25:32.773] INFO (427373): limpeza: preparar o quarto 1
[22:25:32.773] ERROR (427373): um listener falhou
      "message": "tabela de pontos fora do ar (reserva 1)",
```

Um listener quebrou, e o outro fez a sua parte. A resposta também não sofreu.

> [!nao] Sem o onError, o servidor cai
>
> Um erro em um listener, sem `await` e sem `emitter.onError`, **encerra o processo** inteiro. Registre o `onError` antes do primeiro evento.

## Esperar ou não

| Escreva | Efeito |
| --- | --- |
| `Evento.dispatch(...)` | Anuncia e segue |
| `await Evento.dispatch(...)` | Espera todos os listeners |

Com o `await`, a pessoa espera o e-mail sair. Se é preciso esperar, talvez aquilo não seja uma reação, e sim parte do trabalho.

> [!nao] Evento não é fila
>
> Os listeners rodam na memória, **neste** processo. Se o servidor cair no meio, a reação se perde e ninguém tenta de novo. O arranjo comum é: o listener só põe um trabalho na [fila](/conceitos/filas-no-adonis).

> [!nao] Anunciar antes da hora
>
> Dentro de uma [transação](/conceitos/transacoes-no-lucid), o banco ainda pode desistir. Anuncie depois do *commit*, ou a Bia recebe o e-mail de uma reserva que não existe.

> [!sim] Quando não usar
>
> Se só uma coisa reage, e vai ser assim, chame a função. O evento esconde o caminho: quem lê o controller não vê o que acontece depois.

> [!atencao] O Adonis também toca o sino
>
> O framework e os pacotes emitem eventos prontos: `http:request_completed`, com a duração de cada pedido, `session_auth:login_succeeded`, `mail:sent`, `cache:miss` e outros. Escute com `emitter.on('nome', ...)`. É um jeito limpo de medir sem mexer nas rotas.
