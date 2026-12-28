> [!definicao]
>
> Um **fake** é uma versão de mentira de um serviço, usada só no teste. Ele não envia, não cobra e não grava lá fora. Em vez disso, **anota** o que pediram, para você conferir.

> [!analogia] O boneco do teste de batida
>
> A fábrica precisa saber o que acontece com o motorista. Não põe uma pessoa no carro: põe um **boneco cheio de sensores**. Ele ocupa o mesmo lugar, e depois diz onde bateu. O carro, porém, é **de verdade**. Se o carro também fosse de papelão, o teste não provaria nada.

```animacao
boneco-do-teste-de-batida-adonisjs
```

## O que já vem pronto

| Fake | Troca | Confere com |
| --- | --- | --- |
| `mail.fake()` | O envio de e-mail | `mails.assertSent`, `assertQueued` |
| `emitter.fake()` | Os listeners | `assertEmitted` |
| `drive.fake()` | O disco | `assertExists` |
| `QueueManager.fake()` | A fila | `assertPushed` |
| `hash.fake()` | O hash lento da senha | Só para ganhar tempo |

## Testar um e-mail

```ts app/mails/boas_vindas_notification.ts
import { BaseMail } from '@adonisjs/mail'

export default class BoasVindasNotification extends BaseMail {
  subject = 'Boas-vindas à pousada'

  constructor(private para: string) {
    super()
  }

  prepare() {
    this.message.to(this.para).text('Que bom ter você aqui!')
  }
}
```

```ts app/services/cobranca.ts
export default class Cobranca {
  async cobrar(centavos: number): Promise<string> {
    const r = await fetch('https://pagamentos.example/cobrar', {
      method: 'POST',
      body: JSON.stringify({ centavos }),
    })
    return ((await r.json()) as { recibo: string }).recibo
  }
}
```

```ts app/controllers/pagamentos_controller.ts
import { inject } from '@adonisjs/core'
import type { HttpContext } from '@adonisjs/core/http'
import mail from '@adonisjs/mail/services/main'
import BoasVindasNotification from '#mails/boas_vindas_notification'
import Cobranca from '#services/cobranca'

@inject()
export default class PagamentosController {
  constructor(private cobranca: Cobranca) {}

  async store({ request }: HttpContext) {
    const recibo = await this.cobranca.cobrar(request.input('centavos'))
    await mail.sendLater(new BoasVindasNotification(request.input('email')))
    return { recibo }
  }
}
```

Este controller faz duas coisas que um teste não pode fazer de verdade: **cobrar** e **escrever** para alguém.

```ts tests/functional/pagamentos.spec.ts
import { test } from '@japa/runner'
import mail from '@adonisjs/mail/services/main'
import BoasVindasNotification from '#mails/boas_vindas_notification'
import Cobranca from '#services/cobranca'

class CobrancaFalsa extends Cobranca {
  pedidos: number[] = []

  async cobrar(centavos: number) {
    this.pedidos.push(centavos)
    return 'recibo-de-teste'
  }
}

test('cobra e manda o e-mail', async ({ client, assert, swap }) => {
  using fake = mail.fake()
  const cobranca = new CobrancaFalsa()
  swap(Cobranca, cobranca)

  const resposta = await client
    .post('/pagamentos')
    .json({ centavos: 48_000, email: 'bia@pousada.test' })

  resposta.assertBody({ recibo: 'recibo-de-teste' })
  assert.deepEqual(cobranca.pedidos, [48_000])
  fake.mails.assertQueued(BoasVindasNotification, ({ message }) =>
    message.hasTo('bia@pousada.test')
  )
})
```

```bash
node ace test functional
```

```text Saída
  ✔ cobra e manda o e-mail (34.31ms)
 PASSED
Tests  1 passed (1)
```

## Como o swap funciona

O controller não cria a `Cobranca`. Ele a **pede**, e o [contêiner](/conceitos/injecao-de-dependencia-no-adonis) entrega. No teste, o `swap` diz ao contêiner: “entregue esta aqui”. No fim, ele volta ao normal sozinho.

É por isso que vale pôr a conversa com o mundo de fora em uma classe. Com o `fetch` solto dentro do controller, não haveria onde pôr o boneco.

## A palavra using

O `using` é do JavaScript moderno. Quando a função acaba, mesmo com erro, ele chama a limpeza da variável. Aqui, devolve o e-mail de verdade. Com um `const`, o fake continuaria ligado para os testes seguintes.

## O relógio

Para testar um convite que vence em 24 horas, não espere um dia. O Japa traz `freezeTime`, que para o relógio, e `timeTravel('25 hours')`, que o adianta. Os dois voltam sozinhos.

> [!nao] Fake demais
>
> Um teste em que tudo é de mentira só prova que os bonecos funcionam. O **banco** não precisa de fake: use o de verdade, com [transação](/conceitos/testes-com-banco-no-adonis). Troque só o que está fora da sua casa.

> [!sim] O boneco mente com o tempo
>
> O serviço de pagamento muda, e o seu fake não. Tenha ao menos um teste que fale com o ambiente de **testes** do fornecedor, rodando uma vez por dia, separado dos outros.

> [!atencao] Teste também o dia ruim
>
> Faça o fake lançar um erro: `cobrar` que falha, disco cheio. O que a pessoa vê? A reserva ficou pela metade? São os casos que ninguém testa à mão.
