> [!definicao]
>
> O pacote **Mail** monta e envia e-mails. Você escreve a **mensagem**: para quem, assunto e texto. O **mailer**, que é o serviço de entrega, vem da configuração.

> [!analogia] O cartão-postal
>
> De um lado, a foto. Do outro, o recado, o endereço e o selo. Você escreve sempre do mesmo jeito. Quem leva pode ser o avião, o barco ou a bicicleta: isso é com o correio. E você não fica na agência esperando o cartão chegar.

```animacao
cartao-postal-adonisjs
```

## Instalar

```bash
node ace add @adonisjs/mail
```

Escolha o serviço. Os endereços e as senhas ficam no `.env`. Em desenvolvimento, aponte para uma caixa de mentira no seu computador, como o Mailpit, para não escrever a ninguém de verdade.

## Uma classe para cada e-mail

```bash
node ace make:mail reserva_confirmada
```

```text Saída
DONE:    create app/mails/reserva_confirmada_notification.ts
```

```ts app/mails/reserva_confirmada_notification.ts
import type User from '#models/user'
import { BaseMail } from '@adonisjs/mail'

export default class ReservaConfirmadaNotification extends BaseMail {
  subject = 'Sua reserva está confirmada'

  constructor(
    private hospede: User,
    private entrada: string
  ) {
    super()
  }

  prepare() {
    this.message
      .to(this.hospede.email)
      .htmlView('emails/reserva', { nome: this.hospede.fullName, entrada: this.entrada })
      .text(`Olá! Esperamos você em ${this.entrada}.`)
  }
}
```

```html resources/views/emails/reserva.edge
<h1>Até breve, {{ nome }}!</h1>
<p>Esperamos você em <b>{{ entrada }}</b>.</p>
```

O texto é um arquivo [Edge](/conceitos/edge-no-adonis), e os dados são escapados. A versão em texto puro ajuda quem lê sem imagens e os filtros de spam.

## Enviar

```ts start/routes.ts
import mail from '@adonisjs/mail/services/main'
import User from '#models/user'
import ReservaConfirmadaNotification from '#mails/reserva_confirmada_notification'

router.post('/confirmar', async ({ response }) => {
  const bia = await User.findByOrFail('email', 'bia@pousada.test')
  await mail.sendLater(new ReservaConfirmadaNotification(bia, '10 de janeiro'))
  return response.accepted({ ok: true })
})
```

```text O que chegou na caixa de teste, decodificado
From: Pousada <ola@pousada.test>
To: bia@pousada.test
Subject: Sua reserva está confirmada

Olá! Esperamos você em 10 de janeiro.

<h1>Até breve, Bia Lima!</h1>
<p>Esperamos você em <b>10 de janeiro</b>.</p>
```

| Método | O que acontece |
| --- | --- |
| `mail.send` | Envia e **espera** o serviço responder |
| `mail.sendLater` | Põe na lista e segue |

Prefira o `sendLater`. O serviço de e-mail pode levar segundos, ou estar fora do ar, e a reserva não deve falhar por isso.

> [!nao] A lista do sendLater mora na memória
>
> Se o processo cair ou reiniciar, os e-mails que faltavam **somem**, sem aviso. Serve para começar. Para o que não pode se perder, use uma fila.

## Ligar à fila

O `mail.setMessenger` diz para onde o `sendLater` manda. Com o pacote de [filas](/conceitos/filas-no-adonis), fica assim:

```ts app/jobs/enviar_email.ts
import { Job } from '@adonisjs/queue'
import mail from '@adonisjs/mail/services/main'
import type { MailersList, MessageBodyTemplates, NodeMailerMessage } from '@adonisjs/mail/types'

interface Dados {
  mailer: string
  message: NodeMailerMessage
  views: MessageBodyTemplates
}

export default class EnviarEmail extends Job<Dados> {
  static options = { queue: 'emails', maxRetries: 3 }

  async execute() {
    const { mailer, message, views } = this.payload
    await mail.use(mailer as keyof MailersList).sendCompiled({ message, views })
  }
}
```

```ts start/mail.ts
import EnviarEmail from '#jobs/enviar_email'
import mail from '@adonisjs/mail/services/main'

mail.setMessenger((mailer) => ({
  async queue({ message, views }) {
    await EnviarEmail.dispatch({ mailer: mailer.name, message, views })
  },
}))
```

Registre o `start/mail.ts` nos `preloads` do `adonisrc.ts`. Nada muda em quem chama: continua sendo `sendLater`. Se o envio falhar, a fila tenta de novo.

> [!sim] Links completos
>
> Em um e-mail não existe “este site”. Um link precisa do domínio inteiro. Use `urlFor` com o `prefixUrl`, a partir do `APP_URL`, como em [rotas nomeadas](/conceitos/rotas-nomeadas-no-adonis).

> [!atencao] Caiu no spam?
>
> Quase nunca é o código. O seu domínio precisa dos registros **SPF, DKIM e DMARC** no DNS, que provam que aquele serviço pode escrever em seu nome. O painel do serviço de e-mail mostra quais criar.
