> [!definicao]
>
> O **RabbitMQ** é um programa que recebe mensagens, guarda em filas e entrega a quem as processa. Quem envia não espera, e nem precisa saber quem vai cuidar. **AMQP** é o protocolo que ele fala, e `php-amqplib` é a biblioteca em PHP.

> [!analogia] O correio com aviso de recebimento
>
> Você leva a carta, e o balconista **carimba** o seu comprovante: ela está com eles. O carteiro só dá baixa quando o destinatário **assina**. Não havia ninguém? A carta volta para a agência e sai de novo. Depois de três viagens, vai para uma gaveta à parte, com o motivo anotado.

```animacao
aviso-de-recebimento-php
```

## Preparar as filas

```bash
composer require php-amqplib/php-amqplib
```

```php src/Filas.php
<?php

namespace Nino;

use PhpAmqpLib\Channel\AMQPChannel;
use PhpAmqpLib\Connection\{AMQPConnectionConfig, AMQPConnectionFactory};
use PhpAmqpLib\Wire\AMQPTable;

final class Filas
{
    public static function abrir(): AMQPChannel
    {
        $config = new AMQPConnectionConfig();
        $config->setHost(getenv('RABBIT') ?: '127.0.0.1');
        $config->setHeartbeat(30);

        $canal = AMQPConnectionFactory::create($config)->channel();

        $canal->queue_declare('nino.recibos.erros', durable: true, auto_delete: false, arguments: new AMQPTable(['x-queue-type' => 'quorum']));
        $canal->queue_declare('nino.recibos', durable: true, auto_delete: false, arguments: new AMQPTable([
            'x-queue-type' => 'quorum',
            'x-delivery-limit' => 2,                          // se o trabalhador cair com ela
            'x-dead-letter-exchange' => '',
            'x-dead-letter-routing-key' => 'nino.recibos.erros',
        ]));

        return $canal;
    }
}
```

Declarar é seguro repetir: se a fila existe **igual**, nada acontece. Se existe diferente, dá erro. `quorum` é o tipo recomendado para o que não pode se perder.

## Enviar

```php enviar.php
<?php

require 'vendor/autoload.php';

use Nino\Filas;
use PhpAmqpLib\Message\AMQPMessage;

$canal = Filas::abrir();
$canal->confirm_select();
$canal->set_ack_handler(fn (AMQPMessage $m) => print("guardada: {$m->getBody()}\n"));

foreach ([['pedido' => 42, 'para' => 'marta@example.com'], ['pedido' => 43, 'para' => ''], ['pedido' => 44, 'para' => 'bia@example.com']] as $recado) {
    $canal->basic_publish(new AMQPMessage(json_encode($recado), [
        'content_type' => 'application/json',
        'delivery_mode' => AMQPMessage::DELIVERY_MODE_PERSISTENT,
        'message_id' => "recibo-{$recado['pedido']}",
    ]), routing_key: 'nino.recibos');
}

$canal->wait_for_pending_acks(5);
```

```bash saída
guardada: {"pedido":42,"para":"marta@example.com"}
guardada: {"pedido":43,"para":""}
guardada: {"pedido":44,"para":"bia@example.com"}
```

Sem `confirm_select`, `basic_publish` só escreve no cabo. Se o servidor cair naquele instante, ninguém fica sabendo.

## Processar

```php trabalhar.php
<?php

require 'vendor/autoload.php';

use Nino\Filas;
use PhpAmqpLib\Exception\AMQPTimeoutException;
use PhpAmqpLib\Message\AMQPMessage;

/** Quantas vezes esta mensagem já foi entregue e voltou */
function vezes(AMQPMessage $m): int
{
    return $m->has('application_headers')
        ? $m->get('application_headers')->getNativeData()['x-acquired-count'] ?? 0
        : 0;
}

$canal = Filas::abrir();
$canal->basic_qos(0, 10, false);                      // no máximo 10 na mão

$canal->basic_consume('nino.recibos', callback: function (AMQPMessage $m): void {
    $recado = json_decode($m->getBody(), true, flags: JSON_THROW_ON_ERROR);

    try {
        if ($recado['para'] === '') {
            throw new RuntimeException('sem endereço');
        }
        echo "recibo do {$recado['pedido']} para {$recado['para']}\n";
        $m->ack();                                    // terminei
    } catch (RuntimeException $e) {
        $vez = 1 + vezes($m);
        echo "pedido {$recado['pedido']}: {$e->getMessage()}, vez $vez\n";
        $m->nack(requeue: $vez < 3);                  // tente de novo, ou gaveta
    }
});

try {
    while ($canal->is_consuming()) {
        $canal->wait(timeout: 1);
    }
} catch (AMQPTimeoutException) {
    echo "nada mais por aqui\n";
}

$canal->getConnection()->close();
```

```bash saída
recibo do 42 para marta@example.com
pedido 43: sem endereço, vez 1
recibo do 44 para bia@example.com
pedido 43: sem endereço, vez 2
pedido 43: sem endereço, vez 3
nada mais por aqui
na gaveta: {"pedido":43,"para":""}
```

O pedido 43 foi entregue três vezes. Na terceira, `requeue: false` o mandou para a fila de erros. Os outros não esperaram por ele.

:::perigo
Contar as voltas é com **você**. O `x-delivery-limit` da fila só conta quando o trabalhador **cai** com a mensagem na mão. No RabbitMQ 4.3, testamos um `nack(requeue: true)` sem contador: a mesma mensagem voltou quase sete mil vezes em seis segundos.
:::

## O recibo no lugar certo

- `ack` **depois** do trabalho. Antes, uma queda no meio perde a mensagem.
- Entre o trabalho e o `ack` o programa também pode cair, e ela será entregue de novo. O e-mail sai duas vezes. Guarde o `message_id` já processado e confira antes.

Toda fila séria entrega “**pelo menos** uma vez”. O “exatamente uma” é você quem constrói, no consumidor.

## O processo que fica ligado

O trabalhador é um PHP que não termina. Três cuidados: um supervisor que o religa, um limite de mensagens ou de tempo para ele se renovar, e a conexão com o banco, que cai de madrugada e precisa ser reaberta. E a cada publicação de código, reinicie-o: ele ainda roda o antigo.

## Com o framework

Symfony: `composer require symfony/amqp-messenger`, e o DSN `amqp://`. A troca é de configuração. Laravel: o pacote `vladimir-yuldashev/laravel-queue-rabbitmq`. Use a biblioteca direta quando **outro** sistema, em outra linguagem, lê ou escreve a mesma fila: os frameworks embrulham a mensagem no formato deles.

## O que fica

- [ ] Publico com confirmação e mensagem persistente.
- [ ] O recibo vem depois do trabalho.
- [ ] Existe uma fila de erros, e alguém a olha.
- [ ] Processar duas vezes não estraga nada.

> [!nao] RabbitMQ ou a fila no banco?
>
> Com um sistema só e volume pequeno, a fila no banco ou no Redis basta. O RabbitMQ se paga quando há vários sistemas, rotas diferentes para cada tipo de mensagem ou volume alto.

> [!atencao] Lembre assim
>
> Carimbo na ida, assinatura na chegada.
