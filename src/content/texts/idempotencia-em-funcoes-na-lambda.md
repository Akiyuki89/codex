> [!definicao]
>
> Uma operação **idempotente** dá o mesmo resultado se for feita uma ou cinco vezes. "Mude o endereço para Rua das Flores, 10" é. "Cobre R$ 64,90" não é. Como filas e gatilhos da AWS entregam **pelo menos uma vez**, toda função que cobra, envia ou desconta precisa virar idempotente.

> [!analogia] O botão do elevador
>
> Você aperta o botão e a luz acende. A pessoa ao lado aperta de novo, e de novo. Vem **um elevador**. O segundo aperto encontra a luz acesa e não faz nada. O segredo é a luz: o painel **lembra** que já foi chamado.

```animacao
botao-do-elevador-aws
```

## De onde vem a repetição

| Origem | Por que repete |
| --- | --- |
| Cliente no celular | a internet caiu antes da resposta, e o aplicativo tentou de novo |
| [SQS](/conceitos/visibility-timeout-no-sqs) padrão | entrega pelo menos uma vez, por projeto |
| Chamada assíncrona | a função falhou no fim, e a [Lambda repete](/conceitos/erros-novas-tentativas-e-dlq-na-lambda) |
| Streams | o lote voltou por causa de um vizinho |
| Você | reenviou a fila de mortos |

## A luz do botão

A memória precisa ficar **fora** da função, porque a segunda chegada pode cair em outra cópia. Uma tabela do DynamoDB serve, com prazo para apagar sozinha:

```bash tabela.sh
aws dynamodb create-table --table-name quitanda-idempotencia \
  --billing-mode PAY_PER_REQUEST \
  --attribute-definitions AttributeName=id,AttributeType=S \
  --key-schema AttributeName=id,KeyType=HASH --query TableDescription.TableStatus --output text
aws dynamodb update-time-to-live --table-name quitanda-idempotencia \
  --time-to-live-specification Enabled=true,AttributeName=expiration >/dev/null
```

A [Powertools](/conceitos/powertools-for-aws-lambda) faz o resto:

```py funcao.py
from aws_lambda_powertools.utilities.idempotency import (
    DynamoDBPersistenceLayer, IdempotencyConfig, idempotent)

guarda = DynamoDBPersistenceLayer(table_name="quitanda-idempotencia")
regra = IdempotencyConfig(
    event_key_jmespath="pedido",                 # o que identifica o pedido
    payload_validation_jmespath="centavos",      # o que não pode mudar
    raise_on_no_idempotency_key=True,
    expires_after_seconds=24 * 60 * 60)

def cobrar_cartao(pedido, centavos):
    print(f"  ** cobrando {centavos} centavos do {pedido}")
    return {"recibo": f"R-{pedido}", "centavos": centavos}

@idempotent(persistence_store=guarda, config=regra)
def handler(evento, contexto):
    return cobrar_cartao(evento["pedido"], evento["centavos"])
```

Cinco chamadas seguidas, com a tabela em um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack):

```text saída
1. primeira chegada
  ** cobrando 6490 centavos do P812
  resposta: {'recibo': 'R-P812', 'centavos': 6490}
2. o mesmo pedido, de novo
  resposta: {'centavos': 6490, 'recibo': 'R-P812'}
3. outro pedido
  ** cobrando 3990 centavos do P813
  resposta: {'recibo': 'R-P813', 'centavos': 3990}
4. P812 com outro valor
  recusado: IdempotencyValidationError
5. sem número do pedido
  recusado: IdempotencyKeyError
```

A segunda devolveu **o recibo da primeira**, sem passar pelo cartão. A quarta foi recusada: mesmo número com outro valor não é repetição, é engano ou fraude. E a quinta não passou porque pedimos `raise_on_no_idempotency_key`. Sem essa opção, um evento sem número passa **sem proteção**, com um aviso no log.

Na tabela ficou isto:

```bash
aws dynamodb scan --table-name quitanda-idempotencia --max-items 1 \
  --query 'Items[0].{status:status.S,dados:data.S}'
```

```json saída
{
    "status": "COMPLETED",
    "dados": "{\"centavos\": 6490, \"recibo\": \"R-P812\"}"
}
```

## Por dentro

**O caminho da primeira e da segunda chegada**

```fluxo
Calcular a chave | nome da função mais um resumo do número do pedido
Anotar "em andamento" | escrita que só vale se a chave não existir
Conseguiu anotar? | é a primeira: execute
Não conseguiu, e está pronto | devolva a resposta guardada
Não conseguiu, e ainda está em andamento | recuse; quem chamou tenta depois
Terminou | guarde a resposta, com prazo para sumir
```

O passo que decide é a [escrita condicional](/conceitos/escrita-condicional-e-trava-otimista-no-dynamodb). Duas cópias tentam anotar ao mesmo tempo, e o DynamoDB deixa **uma** passar. "Ler para ver se existe e depois gravar" não serve: as duas leem "não existe" no mesmo milésimo.

Se a função der erro, a anotação é **apagada**, para a nova tentativa poder trabalhar. Se ela morrer por tempo esgotado, a anotação fica "em andamento" até o limite daquela execução, e depois é ignorada.

## A chave certa

```ramos
O que identifica o trabalho?
Número do pedido, criado pelo cliente antes de enviar -> Boa chave
Conteúdo inteiro do evento -> Ruim se ele traz hora ou número da tentativa
messageId da SQS -> Cobre a reentrega da fila, e não o aplicativo que enviou duas vezes
Um número sorteado dentro da função -> Não serve, é novo a cada tentativa
```

## O buraco que sobra

A função cobrou o cartão e **morreu antes** de anotar o recibo. Na volta, a tabela não sabe da cobrança. Nenhum banco resolve isso sozinho, porque a cobrança aconteceu do lado de fora. A saída é mandar a **mesma chave** ao provedor de pagamento: quase todos aceitam um cabeçalho, em geral `Idempotency-Key`, e devolvem a cobrança original.

O mesmo cuidado vale para e-mail. Provedor sem chave pode enviar duas vezes, e aí a pergunta é do negócio: um recibo repetido incomoda, uma cobrança repetida vira processo.

## Quanto custa

Cada pedido novo faz duas escritas. Cada repetido, uma tentativa de escrita:

```text 1 milhão de pedidos por mês
DynamoDB, escritas  2.000.000 escritas  US$      1,88
DynamoDB, guardar              0,10 GB  US$      0,04
-----------------------------------------------------
Total do mês                            US$      1,91
```

Preços de São Paulo em 1º de janeiro de 2027. O registro some sozinho depois do prazo, então a tabela não cresce.

## Quando não precisa

- Gravar por cima: `put_item` com o mesmo número e o mesmo conteúdo já é idempotente.
- Só ler.
- Somar em contador que tolera erro, como visitas à página.

Um fluxo com várias etapas pagas, como cobrar, reservar e despachar, pede mais que uma chave: veja [funções duráveis](/conceitos/lambda-managed-instances-e-funcoes-duraveis) ou o [Step Functions](/conceitos/standard-e-express-no-step-functions).

> [!atencao] O prazo precisa cobrir a repetição mais tardia
>
> O padrão da biblioteca é **1 hora**. Uma mensagem que ficou três dias na fila de mortos e foi reenviada encontra a tabela vazia, e cobra de novo. Use um prazo maior que o tempo de guarda das suas filas.
