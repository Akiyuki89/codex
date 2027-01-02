> [!definicao]
>
> Enviar e-mail em C# são dez linhas. Difícil é **chegar**: os provedores desconfiam de todo mundo. Este artigo mostra o envio com a **MailKit**, a biblioteca que a própria Microsoft indica, e o que fazer para não cair no lixo.

> [!analogia] A carta e o correio desconfiado
>
> Você escreve a carta em um minuto. Mas o correio do destinatário **não o conhece**. Ele confere: o remetente autorizou este carteiro? A assinatura confere? Esse endereço já mandou muita propaganda? Sem resposta boa, a carta vai para a **caixa do porão**, e ninguém avisa você.

```animacao
correio-desconfiado-cs
```

## Enviar

```csharp recibo.cs
#:package MailKit@5.*
using MailKit;
using MailKit.Net.Smtp;
using MailKit.Security;
using MimeKit;

var m = new MimeMessage();
m.From.Add(new MailboxAddress("Lavanderia da Rute", "recibos@lavanderia.example"));
m.To.Add(new MailboxAddress("Ana", "ana@cliente.example"));
m.Subject = "Pedido 7 está pronto";
m.Headers.Add("X-Pedido", "7");

var corpo = new BodyBuilder
{
    TextBody = "Oi, Ana! O pedido 7 está pronto. Total: R$ 38,00.",
    HtmlBody = "<p>Oi, Ana! O <b>pedido 7</b> está pronto.</p><p>Total: R$ 38,00.</p>",
};
corpo.Attachments.Add("recibo.txt", "1 vestido, R$ 38,00"u8.ToArray());
m.Body = corpo.ToMessageBody();

using var carteiro = new SmtpClient { Timeout = 10_000 };
await carteiro.ConnectAsync("localhost", 2525, SecureSocketOptions.None);   // em produção: 587 e StartTls
var resultado = await carteiro.SendAsync(m);
Console.WriteLine(resultado.ResponseText);
await carteiro.DisconnectAsync(quit: true);
```

```text resposta do servidor
recebida
```

```text o que chegou na caixa de teste
de: Lavanderia da Rute <recibos@lavanderia.example>
assunto: Pedido 7 está pronto
- text/plain
- text/html
- text/plain recibo.txt
```

Três partes: o texto puro, o HTML e o anexo. Quem lê escolhe entre as duas primeiras. Sem a versão em texto, a mensagem parece mais suspeita, e leitores de tela sofrem.

Para testar na sua máquina, o **Mailpit** é um servidor que recebe tudo, **não entrega a ninguém** e mostra em uma página.

O `System.Net.Mail.SmtpClient`, que vem no .NET, ainda funciona, e a documentação dele recomenda usar outra coisa.

## SMTP ou API do provedor?

| | SMTP | API: Amazon SES, SendGrid, Resend, Postmark… |
| --- | --- | --- |
| Trocar de provedor | Mudar o endereço | Mudar código |
| Saber se chegou | Não | Sim, por [webhook](/conceitos/webhooks-enviar-e-receber-com-seguranca-em-csharp) |
| Velocidade | Várias idas e voltas | Uma |

Nunca monte o seu próprio servidor de envio. Um endereço novo não tem reputação, e quase tudo vai para o lixo.

## Nunca no meio do pedido

```csharp trecho: ruim
await banco.SaveChangesAsync();
await carteiro.SendAsync(mensagem);   // demorou 8 s, ou falhou: e o pedido já foi gravado
```

Grave na [outbox](/conceitos/outbox-em-csharp) ou enfileire no [Hangfire](/conceitos/hangfire-e-quartz-net). O envio tenta de novo sozinho, e a pessoa não espera.

## Três registros no DNS

| Registro | Diz ao mundo |
| --- | --- |
| **SPF** | Estes servidores podem mandar em meu nome |
| **DKIM** | Toda mensagem minha vem com esta assinatura |
| **DMARC** | Se as duas falharem, recuse, e me conte |

Os grandes provedores exigem os três de quem manda em volume. O seu serviço de envio fornece os valores, e você cola no DNS.

## Bons modos

- Descadastrar em **um clique**, para tudo que não for essencial.
- Endereço que não existe devolve um aviso de retorno. **Pare** de mandar para ele: insistir derruba a sua reputação.
- Recibo e propaganda saem de endereços **diferentes**. Assim a propaganda não leva os recibos para o lixo.

## Montar o HTML

E-mail não é navegador: nada de `flex` nem de folha de estilo externa em vários leitores. Componentes **Razor** podem ser transformados em texto fora de uma página, com o `HtmlRenderer`, e servem de modelo.

## SMS e WhatsApp

Sempre pela API de um provedor, com um [cliente HTTP](/conceitos/httpclient-e-ihttpclientfactory-no-dotnet) comum. Cada mensagem **custa**. Ponha um teto por dia e por pessoa: um erro em laço manda dez mil em minutos.

> [!nao] Nunca no assunto
>
> O assunto aparece na tela bloqueada do celular. Nada de código de acesso, valor de dívida ou diagnóstico ali.

> [!atencao] Dados dos outros
>
> Lista de e-mails é dado pessoal. No ambiente de testes, troque o destinatário por um endereço seu, no código que envia. Já houve empresa que mandou "teste 123" para a base inteira.
