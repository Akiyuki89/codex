> [!definicao]
>
> O **Amazon EventBridge** é um **barramento de eventos** (*event bus*). Os sistemas contam o que aconteceu, "pedido pago", "foto enviada", e o barramento compara cada evento com uma lista de **regras**. Combinou, o evento vai para o destino da regra. Quem conta não conhece quem ouve, e as regras moram em um lugar só.

> [!analogia] A agência de notícias
>
> Os repórteres mandam **fatos** para a agência: "choveu granizo em Petrolina". Cada jornal deixou lá um pedido: "tudo sobre **clima**", "só o que fala de **fruta**". A agência lê a manchete e despacha para quem interessa. O repórter não sabe quem publicou. E o jornal novo não precisa telefonar para **nenhum** repórter.

```animacao
agencia-de-noticias-aws
```

## A cara de um evento

```json evento.json
{
  "id": "1",
  "account": "123456789012",
  "region": "sa-east-1",
  "time": "2027-01-02T13:00:00Z",
  "source": "loja.pedidos",
  "detail-type": "PedidoPago",
  "resources": [],
  "detail": {
    "pedido": "P-1042",
    "total": 250,
    "cliente": { "bairro": "Centro" }
  }
}
```

Três campos são seus: `source` (quem contou), `detail-type` (o que aconteceu, no **passado**) e `detail` (os dados). O resto, a AWS preenche.

## A regra

```json padrao.json
{
  "source": ["loja.pedidos"],
  "detail-type": ["PedidoPago"],
  "detail": {
    "total": [{ "numeric": [">=", 200] }],
    "cliente": { "bairro": [{ "anything-but": ["Vila"] }] }
  }
}
```

Antes de criar qualquer coisa, dá para testar o padrão contra um evento de exemplo:

```bash
aws events test-event-pattern \
  --event-pattern file://padrao.json --event file://evento.json
```

```json saída
{
    "Result": true
}
```

Use isso nos testes automáticos do projeto. Um padrão errado não dá erro: ele só nunca combina.

Agora o barramento, a regra e o destino. O `InputTransformer` muda o formato no caminho, para o destino receber só o que precisa:

```json alvo.json
[{
  "Id": "fila",
  "Arn": "arn:aws:sqs:sa-east-1:123456789012:grandes",
  "InputTransformer": {
    "InputPathsMap": { "pedido": "$.detail.pedido", "total": "$.detail.total" },
    "InputTemplate": "{\"pedido\": <pedido>, \"valor\": <total>, \"aviso\": \"pedido grande: <pedido>\"}"
  }
}]
```

```bash criar.sh
aws events create-event-bus --name loja >/dev/null
aws events put-rule --event-bus-name loja --name grandes \
  --event-pattern file://padrao.json >/dev/null
aws events put-targets --event-bus-name loja --rule grandes \
  --targets file://alvo.json --query FailedEntryCount
```

```bash contar.sh
aws events put-events --entries '[
  {"EventBusName": "loja", "Source": "loja.pedidos", "DetailType": "PedidoPago",
   "Detail": "{\"pedido\": \"P-1042\", \"total\": 250, \"cliente\": {\"bairro\": \"Centro\"}}"},
  {"EventBusName": "loja", "Source": "loja.pedidos", "DetailType": "PedidoPago",
   "Detail": "{\"pedido\": \"P-1043\", \"total\": 20, \"cliente\": {\"bairro\": \"Centro\"}}"},
  {"EventBusName": "loja", "Source": "loja.pedidos", "DetailType": "PedidoPago",
   "Detail": "isto não é JSON"}
]' --query '[FailedEntryCount, Entries[2]]'
```

```json saída
[
    1,
    {
        "ErrorCode": "MalformedDetail",
        "ErrorMessage": "Detail is malformed."
    }
]
```

O comando **não falhou**, mas um dos três eventos foi recusado. Sempre olhe o `FailedEntryCount`. Na fila, o que chegou:

```json saída
{"pedido":"P-1042","valor":250,"aviso":"pedido grande: P-1042"}
```

Só o P-1042. O de R$ 20 foi aceito e não combinou com ninguém. (Tudo rodou em um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack).)

Como no SNS, o destino precisa **aceitar**: a fila tem que ter uma política para `events.amazonaws.com`, e a função, uma permissão.

## O barramento que você já tem

Toda conta nasce com um barramento chamado `default`. Por ele passam os avisos da própria AWS: uma instância que desligou, um arquivo novo no S3, um deploy que falhou. Uma regra nele faz coisas como "se alguém abrir a porta 22 para o mundo, avise".

Para os **seus** eventos, crie um barramento separado. Não misture.

## Dois barramentos com nomes parecidos

Em janeiro de 2027, a AWS tem duas versões:

| | Clássico (*Classic*) | Novo (*Custom Event Bus*) |
|---|---|---|
| Como liga | regras, com até 5 destinos | assinantes, um destino cada |
| Guarda os eventos | não; há o [arquivo](/conceitos/arquivar-e-repetir-eventos-no-eventbridge) | sim, de 1 a 365 dias |
| Ordem | não promete | por grupo |
| Repetir o passado | pelo arquivo | começando de um ponto |
| São Paulo | **sim** | **não**, nessa data |

A AWS recomenda o novo para projetos novos. Como ele não está em São Paulo, a quitanda usa o clássico, e é dele que este artigo fala. Confira a [tabela por região](https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-feature-availability.html) antes de escolher.

## Números

- Até **10 eventos** por chamada, que somados não passam de **1 MB**.
- **300 regras** por barramento e **5 destinos** por regra.
- Se o destino falha, tenta por **24 horas**, até 185 vezes. Depois, descarta, a menos que o destino tenha uma [fila de mortos](/conceitos/dead-letter-queue-no-sqs).
- Entrega **pelo menos uma vez**: pode repetir. Guarde o `id` do evento para reconhecer.

```text 5 milhões de eventos seus por mês
EventBridge, eventos próprios  5.000.000 eventos  US$      5,00
---------------------------------------------------------------
Total do mês                                      US$      5,00
```

Os eventos que a AWS manda para o barramento padrão são gratuitos. Cada 64 KB do evento conta como um.

## EventBridge ou SNS?

```ramos
O que você precisa?
Muitos tipos de evento, regras ricas -> EventBridge
Reagir ao que acontece na AWS -> EventBridge
Uma mensagem para milhares ou milhões de ouvintes -> SNS
E-mail, SMS ou notificação no celular -> SNS
A menor demora possível -> SNS
Um só destino, que lê no ritmo dele -> SQS
```

> [!atencao] A regra que alimenta a si mesma
>
> Uma função ouve `PedidoAtualizado` e, no fim, **publica** `PedidoAtualizado`. A regra chama a função de novo, que publica de novo… São milhões de chamadas em uma hora. Filtre por algo que muda, como a situação, e ponha um [alerta de gasto](/conceitos/alertas-de-custo-com-aws-budgets).
