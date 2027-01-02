> [!definicao]
>
> O **Amazon SES** (*Simple Email Service*) é o carteiro da AWS. Seu programa entrega a mensagem a ele, e ele conversa com o Gmail, o Outlook e os demais. Serve para o e-mail que o sistema manda sozinho: confirmação de pedido, senha nova, nota fiscal. Ele não é uma caixa de entrada para pessoas.

> [!analogia] O balcão do correio
>
> Para mandar cem cartas, a Jandira não bate de porta em porta. Ela vai ao **balcão do correio**, mostra um documento para provar quem é, entrega o maço e recebe um **recibo**. O recibo diz que o correio aceitou as cartas. Não diz que alguém as leu, nem que o endereço existe.

```animacao
balcao-do-correio-aws
```

## Prove que o remetente é seu

O remetente confirmado se chama **identidade**. Há dois tipos:

- **Endereço**: o SES manda um link para `jandira@...`, e você clica. Bom para o primeiro teste.
- **Domínio**: você cria três registros no DNS, e qualquer endereço do domínio passa a valer. É o certo para produção, e está em [SPF, DKIM e DMARC no SES](/conceitos/spf-dkim-e-dmarc-no-ses).

```bash identidade.sh
aws sesv2 create-email-identity --email-identity quitandadajandira.com.br
```

A identidade vale em **uma região**. Confirmada em São Paulo, ela não existe na Virgínia.

## Envie pelo terminal

```bash enviar.sh
aws sesv2 send-email \
  --from-email-address 'Quitanda da Jandira <pedidos@quitandadajandira.com.br>' \
  --destination ToAddresses=ana@exemplo.com \
  --content '{
    "Simple": {
      "Subject": {"Data": "Recebemos o pedido 1042"},
      "Body": {"Text": {"Data": "Oi, Ana! Sua cesta sai amanhã cedo."}}
    }
  }'
```

```text saída
{
    "MessageId": "oblhpwcwicpuxfch-ifjkmbmf-cukb-jyax-tnla-jgtarkqtkhhn-bedxtl"
}
```

Quem respondeu foi um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack): nenhum e-mail saiu deste computador. Na AWS, a resposta tem a mesma forma. O `MessageId` é o **recibo**. Guarde esse número junto do pedido: é por ele que você liga uma devolução, horas depois, ao cliente certo.

Se o remetente não foi confirmado, o SES recusa:

```bash errado.sh
aws sesv2 send-email --from-email-address pedidos@outra-loja.com.br \
  --destination ToAddresses=ana@exemplo.com \
  --content '{"Simple": {"Subject": {"Data": "Oi"}, "Body": {"Text": {"Data": "Oi"}}}}'
```

```text saída

aws: [ERROR]: An error occurred (MessageRejected) when calling the SendEmail operation: Email address not verified pedidos@outra-loja.com.br
```

Na AWS o texto é um pouco diferente, e traz a região: `Email address is not verified. The following identities failed the check in region ...`. Leia a região antes de tudo. Muita gente confirmou o domínio em uma e está enviando por outra.

## Envie pelo programa

```py enviar.py
import html
import boto3

ses = boto3.client("sesv2")

def confirmar(pedido):
    nome = html.escape(pedido["nome"])
    resposta = ses.send_email(
        FromEmailAddress="Quitanda da Jandira <pedidos@quitandadajandira.com.br>",
        Destination={"ToAddresses": [pedido["email"]]},
        ReplyToAddresses=["atendimento@quitandadajandira.com.br"],
        Content={"Simple": {
            "Subject": {"Data": f"Recebemos o pedido {pedido['numero']}"},
            "Body": {
                "Text": {"Data": f"Oi, {pedido['nome']}! Sua cesta sai amanhã cedo."},
                "Html": {"Data": f"<p>Oi, <b>{nome}</b>! Sua cesta sai amanhã cedo.</p>"},
            },
        }},
    )
    return resposta["MessageId"]

recibo = confirmar({"nome": "Ana", "email": "ana@exemplo.com", "numero": 1042})
print("aceito pelo SES:", bool(recibo))
```

O resultado:

```text saída
aceito pelo SES: True
```

Três cuidados moram nesse código:

- **Texto e HTML juntos.** Quem lê com leitor de tela, no relógio ou com HTML desligado recebe a versão de texto.
- **`html.escape` no nome.** Sem isso, um cliente cadastrado com `<a href=...>` no nome escreve dentro do seu e-mail.
- **`ReplyTo` de verdade.** O cliente vai responder. Um "não responda" perde a reclamação que você mais precisava ler.

## Um modelo para muitos

Com muitos e-mails iguais, guarde o texto no SES e mande só os dados:

```bash modelo.sh
aws ses create-template --template '{
  "TemplateName": "pedido-recebido",
  "SubjectPart": "Recebemos o pedido {{numero}}",
  "TextPart": "Oi, {{nome}}! Sua cesta sai {{quando}}."
}'
aws ses test-render-template --template-name pedido-recebido \
  --template-data '{"numero": "1042", "nome": "Ana", "quando": "amanhã cedo"}' \
  --query RenderedTemplate --output text
```

```text saída
Subject: Recebemos o pedido 1042

Oi, Ana! Sua cesta sai amanhã cedo.
```

O comando devolve o e-mail no formato cru; aqui ele está já decodificado. O teste mostra a mensagem montada sem enviar. Faça isso no seu processo de publicação: com um dado faltando, a AWS **aceita** o envio e só avisa depois, com um evento de *Rendering Failure*. Se ninguém escuta esse evento, o cliente fica sem o e-mail e você, sem saber.

## Quanto cabe em uma mensagem

Um e-mail carrega só texto. O anexo vira texto por uma conversão chamada **base64**, e cresce:

```py tamanho.py
from email.message import EmailMessage

m = EmailMessage()
m["From"], m["To"], m["Subject"] = "pedidos@quitandadajandira.com.br", "ana@exemplo.com", "Nota"
m.set_content("Segue a nota.")
m.add_attachment(b"x" * 3_000_000, maintype="application", subtype="pdf", filename="nota.pdf")
print(f"arquivo: {3_000_000 / 1e6:.2f} MB")
print(f"e-mail:  {len(m.as_bytes()) / 1e6:.2f} MB")
```

O resultado:

```text saída
arquivo: 3.00 MB
e-mail:  4.05 MB
```

O limite é de **40 MB** por mensagem já convertida, e de **50 destinatários**. Passou de alguns megabytes, mande um link: muitos provedores recusam antes do SES. Veja [presigned URLs](/conceitos/links-temporarios-presigned-urls-no-s3).

## Um e-mail por pessoa

Cinquenta pessoas no mesmo `ToAddresses` enxergam o endereço umas das outras. Isso é vazamento de dado pessoal. Faça uma chamada por cliente.

## Se o programa só fala SMTP

Sistemas antigos, impressoras e o WordPress enviam por **SMTP**, o protocolo clássico do e-mail. O SES atende em `email-smtp.sa-east-1.amazonaws.com`, porta 587. O usuário e a senha são criados no console do SES: a chave comum do IAM não serve como senha.

## A permissão mínima

```json permissao.json
{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Action": "ses:SendEmail",
    "Resource": "arn:aws:ses:sa-east-1:123456789012:identity/quitandadajandira.com.br",
    "Condition": {"StringEquals": {"ses:FromAddress": "pedidos@quitandadajandira.com.br"}}
  }]
}
```

Com a condição, uma função invadida não consegue escrever como `jandira@` nem como `financeiro@`.

> [!nao] Caixas de mentira para testar
>
> Testar com a caixa de um colega ensina pouco. O SES tem um simulador: `success@simulator.amazonses.com` finge entrega, `bounce@` finge endereço inexistente e `complaint@` finge reclamação. Funciona desde o primeiro dia e não mancha a sua reputação.

> [!atencao] Conta nova só envia para quem você confirmou
>
> Toda conta começa no **sandbox**. Até sair dele, o destinatário também precisa estar confirmado, e o pedido leva até alguns dias. Não descubra isso na véspera do lançamento. Veja [Sair do sandbox no SES](/conceitos/sair-do-sandbox-no-ses).
