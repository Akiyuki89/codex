> [!definicao]
>
> Um **Mailable** é uma classe que representa um e-mail: assunto, texto, anexos. Uma **notificação** é um aviso a uma pessoa, que pode ir por um ou mais caminhos: e-mail, banco, mensagem no celular.

> [!analogia] A secretária e os recados
>
> Você diz: “avise a Marta que as flores saíram”. A secretária sabe que a Marta gosta de **mensagem**, que o João só lê **carta** e que a Bia pediu os dois. Você deu o recado uma vez. Como ele chega é problema dela. Já uma carta especial, com papel timbrado, você mesmo redige: essa é o Mailable.

```animacao
secretaria-e-os-recados-php
```

## Um e-mail

```bash
php artisan make:mail ReciboDoPedido --markdown=emails.recibo
```

```php app/Mail/ReciboDoPedido.php
<?php

namespace App\Mail;

use App\Models\Pedido;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class ReciboDoPedido extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    public function __construct(public Pedido $pedido) {}

    public function envelope(): Envelope
    {
        return new Envelope(subject: "Recibo do pedido {$this->pedido->id}");
    }

    public function content(): Content
    {
        return new Content(markdown: 'emails.recibo');
    }
}
```

```blade resources/views/emails/recibo.blade.php
<x-mail::message>
# Obrigado, {{ $pedido->cliente->nome }}!

O seu pedido já está sendo preparado.

<x-mail::button :url="url('/pedidos/' . $pedido->id)">
Acompanhar a entrega
</x-mail::button>

Um abraço,<br>
{{ config('app.name') }}
</x-mail::message>
```

As marcas `x-mail::` viram um HTML que funciona nos programas de e-mail, que são cheios de manias. Ele monta também a versão em **texto puro**, para quem não abre HTML.

```php enviar.php
<?php

use App\Mail\ReciboDoPedido;
use App\Models\Cliente;
use Illuminate\Support\Facades\Mail;

$marta = Cliente::create(['nome' => 'Marta', 'email' => 'marta@example.com']);
$pedido = $marta->pedidos()->create();

$recibo = new ReciboDoPedido($pedido);
$recibo->assertSeeInText('Obrigado, Marta!');

Mail::to($marta->email)->sendNow($recibo);
echo "enviado\n";
```

Rodando com `php enviar.php`:

```text saída
enviado
— no registro:
From: Floricultura do Nino <hello@example.com>
To: marta@example.com
Subject: Recibo do pedido 1
MIME-Version: 1.0
Date: Tue, 29 Dec 2026 18:23:13 +0000
Message-ID: …
Content-Type: multipart/alternative; boundary=…

--(separador)
Content-Type: text/plain; charset=utf-8
Content-Transfer-Encoding: quoted-printable

Floricultura do Nino: http://localhost:8000

# Obrigado, Marta!

O seu pedido já está sendo preparado.

Acompanhar a entrega: http://localhost:8000/pedidos/1

Um abraço,
Floricultura do Nino

© 2026 Floricultura do Nino. All rights reserved.

--(separador)
Content-Type: text/html; charset=utf-8
```

## Em casa, nada sai

Com `MAIL_MAILER=log`, o e-mail vai para o arquivo de registro, como acima. Para **ver** como fica, use o [Mailpit](https://mailpit.axllent.org), um programa que recebe tudo e mostra em uma página. Ou devolva o Mailable em uma rota só de casa: o Laravel o desenha no navegador.

Todo time tem a história do teste que mandou e-mail para dez mil clientes. `Mail::alwaysTo('eu@example.com')`, fora da produção, impede.

## Uma notificação

```php app/Notifications/SaiuParaEntrega.php
<?php

namespace App\Notifications;

use App\Models\Pedido;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class SaiuParaEntrega extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(private Pedido $pedido) {}

    /** @return list<string> */
    public function via(object $pessoa): array
    {
        return $pessoa->prefere_email ? ['mail', 'database'] : ['database'];
    }

    public function toMail(object $pessoa): MailMessage
    {
        return (new MailMessage)
            ->subject('Suas flores saíram!')
            ->greeting("Olá, {$pessoa->nome}")
            ->line('A Dora acabou de sair com o seu pedido.')
            ->action('Ver no mapa', url("/pedidos/{$this->pedido->id}"));
    }

    /** @return array<string, mixed> */
    public function toArray(object $pessoa): array
    {
        return ['pedido' => $this->pedido->id, 'texto' => 'Suas flores saíram'];
    }
}
```

O modelo da pessoa usa `Notifiable`, e então: `$marta->notify(new SaiuParaEntrega($pedido))`.

O canal `database` grava em uma tabela. É de lá que vem o sininho com o número: `$marta->unreadNotifications`. Outros canais existem em pacotes: Slack, SMS, Telegram, WhatsApp.

| Use | Quando |
| --- | --- |
| Mailable | Um documento: recibo, contrato, boletim |
| Notificação | Um aviso curto, que pode ir por vários caminhos |

## Pela fila

As duas classes implementam `ShouldQueue`. Mandar um e-mail leva de um a três segundos, e o serviço às vezes não responde. Ninguém deve esperar por isso depois de clicar.

## Chegar de verdade

Mandar é fácil. Chegar à caixa de entrada, não. Três registros no domínio provam que o e-mail é seu:

- **SPF** — a lista de quem pode mandar em seu nome.
- **DKIM** — uma assinatura em cada mensagem.
- **DMARC** — o que fazer com quem não passar nos dois.

Sem eles, os grandes provedores recusam. Use um serviço de envio: ele cuida da reputação. E trate os **retornos**: endereço que não existe deve sair da lista, senão a sua reputação cai para todos.

:::perigo
Promoção só para quem aceitou, com um jeito fácil de sair. Recibo e aviso de entrega são outra coisa: fazem parte da compra. Separe os dois, até no endereço de envio.
:::

## No teste

```php
Mail::fake();
// ... compra ...
Mail::assertQueued(ReciboDoPedido::class, fn ($m) => $m->hasTo('marta@example.com'));
```

`Notification::fake()` funciona do mesmo jeito.

## O que fica

- [ ] Nenhum e-mail sai de dentro da página.
- [ ] Fora da produção, nada chega a clientes.
- [ ] SPF, DKIM e DMARC conferidos.
- [ ] A pessoa escolhe como quer ser avisada.

> [!nao] O botão do e-mail aponta para `localhost`
>
> A fila não sabe de qual endereço veio a visita. Ela usa o `APP_URL` do `.env`. Corrija lá.

> [!atencao] Lembre assim
>
> Dê o recado uma vez. A secretária sabe como cada um gosta de receber.
