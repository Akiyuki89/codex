## amqplib

| Quero | Chamada |
| --- | --- |
| Conectar | `amqp.connect(url)` |
| Canal com confirmação | `conexao.createConfirmChannel()` |
| Criar exchange | `canal.assertExchange(nome, "topic", { durable: true })` |
| Criar fila | `canal.assertQueue(nome, { durable: true, arguments })` |
| Ligar | `canal.bindQueue(fila, exchange, padrao)` |
| Publicar | `canal.publish(exchange, chave, buffer, { persistent: true, messageId })` |
| Esperar confirmação | `await canal.waitForConfirms()` |
| Limitar | `await canal.prefetch(10)` |
| Consumir | `canal.consume(fila, fn)` |

## Resposta do consumidor

| Resposta | Resultado |
| --- | --- |
| `ack(msg)` | Terminou |
| `reject(msg, true)` | Devolve e conta falha |
| `nack(msg, false, true)` | Devolve sem contar (4.3+) |
| `nack(msg, false, false)` | Vai para a DLQ |

## Argumentos de fila

| Argumento | Para quê |
| --- | --- |
| `x-queue-type` | `quorum`, `classic` ou `stream` |
| `x-dead-letter-exchange` | Para onde vão as que falham |
| `x-dead-letter-routing-key` | Com qual etiqueta |
| `x-delivery-limit` | Quantas falhas antes da DLQ (padrão 20) |
| `x-delayed-retry-type` / `-min` / `-max` | Retry com atraso (4.3+) |
| `x-message-ttl` | Prazo, em ms |
| `x-max-length` e `x-overflow` | Tamanho máximo e o que fazer |
| `x-single-active-consumer` | Só um consumindo |

## Exchanges

| Tipo | Regra |
| --- | --- |
| `direct` | Igual |
| `topic` | `*` uma palavra, `#` zero ou mais |
| `fanout` | Todas |
| `headers` | Cabeçalhos |

## Linha de comando

```bash
rabbitmqctl list_queues name type messages_ready messages_unacknowledged consumers
rabbitmqctl list_bindings
rabbitmqctl list_connections name user state
rabbitmqctl purge_queue estoque          # apaga as mensagens
rabbitmqctl export_definitions topologia.json
rabbitmq-diagnostics alarms
rabbitmq-queues quorum_status estoque
```

## Portas

| Porta | Uso |
| --- | --- |
| 5672 / 5671 | AMQP / AMQP com TLS |
| 15672 | Painel e API |
| 15692 | Métricas |
| 4369 / 25672 | Entre os nós do cluster |

## Erros comuns

| Erro | Causa |
| --- | --- |
| `404 NOT_FOUND` | A exchange ou a fila não existe |
| `406 PRECONDITION_FAILED` | Declarada com argumentos diferentes, ou ack repetido |
| `403 ACCESS_REFUSED` | Sem permissão |
| `transient_nonexcl_queues` | Fila compartilhada com `durable: false` |
