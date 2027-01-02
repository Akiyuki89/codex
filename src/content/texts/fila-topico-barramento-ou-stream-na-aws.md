> [!definicao]
>
> Quando um programa precisa avisar outro sem esperar a resposta, ele deixa uma **mensagem**. A AWS tem quatro formatos principais para isso, e eles parecem iguais na primeira leitura. A diferença está em **quem recebe**, **quantas vezes** e **se dá para ouvir de novo**.

> [!analogia] Quatro jeitos de dar um recado
>
> Uma **pilha de fichas** no balcão: quem está livre pega a próxima, e ela sai da pilha. Um **alto-falante**: todos na sala ouvem. Um **porteiro** que lê o envelope e manda para o andar certo. E um **gravador** ligado o dia todo: qualquer pessoa volta a fita e escuta desde as 9h.

```animacao
quatro-recados-aws
```

## A pergunta de cada um

| | Serviço | Use quando a frase for |
|---|---|---|
| **Fila** | SQS | "alguém precisa fazer isto, uma vez" |
| **Tópico** | SNS | "isto aconteceu, e três sistemas querem saber agora" |
| **Barramento** | EventBridge | "isto aconteceu, e quem recebe depende do conteúdo" |
| **Stream** | Kinesis ou MSK | "milhares por segundo, na ordem, e quero reler ontem" |

## O caso do pedido pago

**Uma compra, três usos**

```fluxo
Pagamento confirmado | a API publica "pedido pago" no EventBridge
Regra 1 | vai para a fila do estoque, que separa a cesta
Regra 2 | só se o valor passa de 500, vai para a fila da conferência
Regra 3 | vai para a fila do e-mail
```

Repare que as filas **não sumiram**. Tópico e barramento espalham; a fila na ponta segura o trabalho se o destino estiver fora do ar. A dupla "espalhar e enfileirar" resolve a maior parte dos sistemas.

## Comparando o que importa

| | SQS | SNS | EventBridge | Kinesis |
|---|---|---|---|---|
| Quem recebe | um consumidor | todos os inscritos | quem casa com a regra | todos os leitores, cada um no seu ritmo |
| Guarda por | até 14 dias | não guarda | não guarda, mas tem arquivo opcional | de 1 a 365 dias |
| Reler | não | não | do arquivo | sim |
| Ordem | na fila FIFO, por grupo | no tópico FIFO | não prometida | por chave |
| Repetição | pode acontecer | pode acontecer | pode acontecer | pode acontecer |

A última linha é igual em todos. O seu código precisa aguentar a mesma mensagem duas vezes, com qualquer um. Veja [por que tudo repete](/conceitos/eventos-pelo-menos-uma-vez-por-que-tudo-repete-na-aws).

## O preço de cem milhões

```text SQS: enviar, receber e apagar, em lotes de dez
SQS Standard, chamadas  30.000.000 chamadas  US$     12,00
----------------------------------------------------------
Total do mês                                 US$     12,00
```

```text EventBridge: eventos próprios
EventBridge, eventos próprios  100.000.000 eventos  US$    100,00
-----------------------------------------------------------------
Total do mês                                        US$    100,00
```

O barramento custa mais por mensagem, e compensa quando a regra evita escrever e manter um programa que só distribui. Para um volume enorme, sempre do mesmo tipo e para o mesmo lugar, a fila direta é melhor. O Kinesis é cobrado de outro jeito, por capacidade e por volume. Preços de janeiro de 2027.

## Erros de escolha comuns

```ramos
O que dá errado em cada troca?
Usar Kinesis para mandar e-mails -> uma mensagem ruim trava as que vêm atrás; use fila
Usar fila para avisar três sistemas -> cada mensagem é pega por um só; use tópico ou barramento
Usar tópico direto para um sistema que cai -> a mensagem some depois das tentativas; ponha uma fila no meio
Usar EventBridge para resposta imediata -> a entrega costuma ser rápida, sem prazo garantido; chame a API
```

## E os outros nomes?

- **Amazon MQ**: para um sistema que já fala RabbitMQ ou ActiveMQ. Projeto novo não precisa dele.
- **MSK**: o Kafka gerenciado. Escolha se o time já usa Kafka, ou precisa das ferramentas dele.
- **Step Functions**: outra família. Não espalha avisos; ele **conduz** passos, e sabe em qual parou.
- **EventBridge Pipes**: um cano de um ponto a outro, com filtro no meio.

> [!atencao] A fila esconde o problema
>
> Com uma fila no meio, o sistema de trás pode estar parado há duas horas, e ninguém nota. Ponha alarme na **idade** da mensagem mais antiga. O tamanho da fila engana: mil mensagens podem ser um segundo de trabalho ou um dia.
