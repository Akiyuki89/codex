> [!definicao]
>
> O **Amazon SNS** (*Simple Notification Service*) entrega **uma mensagem a vários destinos** ao mesmo tempo. Você cria um **tópico**, que é um canal com nome. Quem quer ouvir faz uma **assinatura**. Quem tem algo a dizer **publica** no tópico, sem saber quem está ouvindo.

> [!analogia] O alto-falante da feira
>
> "Chegou manga de Petrolina!", diz o **alto-falante**. Quem falou não sabe quem ouviu. O freguês corre para a barraca, o fiscal anota, o carregador vem ajudar. Amanhã, um vendedor novo passa a ouvir, e **ninguém muda o microfone**. Mas quem estava fora da feira naquela hora perdeu o aviso.

```animacao
alto-falante-da-feira-aws
```

## O problema que ele resolve

Um pedido foi pago. O estoque precisa baixar, o cliente quer um e-mail, e o painel da Jandira deve piscar. Se o código do pagamento chama os três, um por um:

- o cliente espera a soma dos três;
- se o e-mail falhar, o que acontece com o pedido?
- o quarto interessado exige mexer no código do **pagamento**.

Com um tópico, o pagamento diz "pedido 1042 foi pago" uma vez e vai embora.

## Criar, assinar e publicar

```bash
TOPICO=$(aws sns create-topic --name pedido-pago --query TopicArn --output text)

aws sns subscribe --topic-arn $TOPICO \
  --protocol email --notification-endpoint jandira@quitanda.example >/dev/null
aws sns subscribe --topic-arn $TOPICO \
  --protocol sqs --notification-endpoint arn:aws:sqs:sa-east-1:123456789012:estoque >/dev/null

aws sns list-subscriptions-by-topic --topic-arn $TOPICO \
  --query 'Subscriptions[].[Protocol,Endpoint]' --output text
```

```text saída
email	jandira@quitanda.example
sqs	arn:aws:sqs:sa-east-1:123456789012:estoque
```

Dois assinantes. Agora, publicar:

```bash
TOPICO=arn:aws:sns:sa-east-1:123456789012:pedido-pago
aws sns publish --topic-arn $TOPICO \
  --subject "Pedido pago" \
  --message '{"pedido": "P-1042", "total": 64.90}'
```

```json saída
{
    "MessageId": "a18280ab-d47e-485a-a53a-82dcdd70bcea"
}
```

O `MessageId` diz que o SNS **aceitou** a mensagem. Não diz que alguém leu. (As saídas vêm de um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack).)

Na AWS, a assinatura de e-mail fica `PendingConfirmation`: chega uma mensagem com um link, e só depois do clique os avisos começam. É a proteção contra inscrever os outros. O emulador pula essa parte.

## Quem pode ouvir

| Protocolo | O destino | Uso comum |
|---|---|---|
| `sqs` | uma fila | trabalho que não pode se perder |
| `lambda` | uma função | reagir na hora |
| `https` | um endereço da web | avisar outro sistema |
| `firehose` | um fluxo de entrega | guardar tudo no S3 |
| `email`, `email-json` | uma caixa de correio | avisos para a **equipe** |
| `sms` | um telefone | códigos e urgências |
| `application` | notificação no celular | aplicativos |

O e-mail do SNS não serve para falar com **clientes**: não tem formato, e o limite é de 10 por segundo. Para isso existe o [SES](/conceitos/loja-na-aws-avisos-por-e-mail-e-eventos).

## Empurrar e tentar de novo

O SNS não espera ninguém vir buscar: ele **empurra**. Se o destino não responde, tenta outra vez:

| Destino | Tentativas |
|---|---|
| fila SQS, função Lambda | 100.015 vezes, ao longo de 23 dias |
| e-mail, SMS, celular | 50 vezes, ao longo de 6 horas |
| site (`https`) | você define, até uma hora no total |

Esgotou? A mensagem é **descartada**, a menos que a assinatura tenha uma [fila de mortos](/conceitos/dead-letter-queue-no-sqs).

E quem assina hoje não recebe o que foi dito ontem. O tópico comum não guarda nada. Para guardar, ponha uma [fila atrás dele](/conceitos/sns-com-sqs-um-para-muitos).

## Padrão ou FIFO

| | Padrão (*standard*) | FIFO |
|---|---|---|
| Ordem | quase sempre, sem promessa | garantida dentro de cada grupo |
| Repetição | pode acontecer | evitada por 5 minutos |
| Entrega para | todos da tabela acima | filas SQS |
| Assinaturas por tópico | 12,5 milhões | 100 |
| Guardar e repetir | não | sim, até 365 dias |

Comece pelo padrão. Como a mensagem **pode chegar duas vezes**, quem recebe precisa aguentar: veja [idempotência](/conceitos/idempotencia).

## Números e custo

- Mensagem de até **256 KB**. Dá para subir até 1 MB no tópico, com o atributo `MaximumMessageSize`.
- Cada pedaço de **64 KB** conta como um pedido: uma mensagem de 256 KB são quatro.
- `publish-batch` envia até 10 mensagens de uma vez.

```text 2 milhões de publicações por mês, entregues a filas
SNS, publicações  2.000.000 publicações  US$      1,00
------------------------------------------------------
Total do mês                             US$      1,00
```

Entregar em SQS e Lambda não tem preço por entrega. E-mail, SMS e `https` têm. **SMS é caro** e muda por país: antes de usar, olhe a [página de preços](https://aws.amazon.com/sns/pricing/) e ponha um teto de gasto.

## Quando não usar

- **Um destino só**, e a mensagem não pode sumir: vá direto a uma [fila](/conceitos/filas-standard-e-fifo-no-sqs).
- **Muitos tipos de evento e regras de roteamento**: o [EventBridge](/conceitos/event-bus-e-regras-no-eventbridge) filtra melhor.
- **Precisa da resposta agora**: publicar não devolve nada. Chame o serviço direto.

> [!atencao] Publicar antes de gravar
>
> O código publica "pedido pago" e **depois** grava no banco. O banco falha, e o estoque já saiu. Inverta, e o problema também inverte: gravou, caiu, ninguém soube. Gravar o aviso **junto** com o dado é a saída, e tem nome: [outbox](/conceitos/outbox-com-dynamodb-streams).
