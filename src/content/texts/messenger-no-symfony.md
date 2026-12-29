> [!definicao]
>
> O **Messenger** leva mensagens de quem pede a quem faz. Uma mensagem é um objeto simples, “emita a nota do pedido 42”. O caminho pode ser direto, na mesma hora, ou passar por uma fila.

> [!analogia] O correio interno da firma
>
> Você põe um bilhete na **bandeja de saída**. Quem carrega o malote olha o destino: os urgentes entrega na hora, os outros vão na leva das quatro. Você não sabe quem vai ler, só escreveu o que precisa. E bilhete que volta três vezes vai para a **caixa de extraviados**, que alguém confere.

```animacao
correio-interno-da-firma-php
```

## O bilhete e quem o lê

```php src/Message/EmitirNota.php
<?php

namespace App\Message;

final readonly class EmitirNota
{
    public function __construct(public int $pedidoId) {}
}
```

```php src/MessageHandler/EmitirNotaHandler.php
<?php

namespace App\MessageHandler;

use App\Message\EmitirNota;
use Symfony\Component\Messenger\Attribute\AsMessageHandler;
use Symfony\Component\Messenger\Exception\UnrecoverableMessageHandlingException;

#[AsMessageHandler]
final class EmitirNotaHandler
{
    private static int $vezes = 0;

    public function __invoke(EmitirNota $mensagem): void
    {
        if ($mensagem->pedidoId <= 0) {
            throw new UnrecoverableMessageHandlingException('Pedido inválido');   // nem adianta repetir
        }

        if (++self::$vezes < 3) {
            echo '  tentativa ', self::$vezes, ": a prefeitura não respondeu\n";
            throw new \RuntimeException('Prefeitura fora do ar');
        }

        echo "  nota do pedido {$mensagem->pedidoId} emitida\n";
    }
}
```

(As duas primeiras falhas são de propósito, para o exemplo.)

O Symfony liga os dois pelo **tipo** do parâmetro.

## O caminho

```yaml
framework:
    messenger:
        failure_transport: falhas
        transports:
            lenta:
                dsn: '%env(MESSENGER_TRANSPORT_DSN)%'
                retry_strategy: { max_retries: 3, delay: 60000, multiplier: 5 }
            falhas: 'doctrine://default?queue_name=falhas'
        routing:
            App\Message\EmitirNota: lenta
```

Sem uma linha em `routing`, a mensagem é tratada **na hora**, no mesmo lugar. Com ela, vai para a fila. O seu código não muda. O `#[AsMessage('lenta')]` em cima da classe faz o mesmo papel.

O `dsn` pode ser o banco (`doctrine://`), Redis, RabbitMQ (`amqp://`), Amazon SQS e outros.

## Mandar e consumir

No controlador, é uma linha: `$bus->dispatch(new EmitirNota($pedido->id()));`. Em uma janela, a compra. Na outra, o trabalhador:

```bash saída
$ php bin/console app:comprar
Obrigado pela compra!

$ php bin/console messenger:consume lenta
  tentativa 1: a prefeitura não respondeu
  tentativa 2: a prefeitura não respondeu
  nota do pedido 42 emitida

$ php bin/console messenger:stats
 ----------- -------
  Transport   Count
 ----------- -------
  lenta       0
  falhas      0
 ----------- -------
```

## Só o número

`new EmitirNota($pedido)`, com a entidade inteira, parece mais cômodo e dá problema. Ela seria gravada na fila como estava, e daqui a uma hora o pedido já mudou. Mande o `id`, e o handler busca o estado **atual**.

A mensagem também vive mais que o código. Se você renomear a classe com mensagens na fila, elas não abrem mais. Mudou o formato? Faça uma classe nova e deixe a antiga até a fila esvaziar.

## A mesma mensagem, duas vezes

Toda fila entrega “ao menos uma vez”. O handler confere se já foi feito, ou usa uma [chave única](/conceitos/consumidor-idempotente) no banco. É a mesma conversa das [filas do Laravel](/conceitos/filas-no-laravel).

## Gravar e avisar

```php
$em->persist($pedido);
$em->flush();
$bus->dispatch(new EmitirNota($pedido->id()));    // e se o servidor cair ANTES desta linha?
```

O pedido existe, e a nota nunca sai. Se a fila é o **mesmo banco**, ponha tudo em uma transação: ou entram os dois, ou nenhum. Com uma fila de fora, a saída se chama *outbox*, e tem um artigo só dela.

## As falhas

```bash
php bin/console messenger:failed:show
php bin/console messenger:failed:retry
php bin/console messenger:failed:remove 12
```

Alguém precisa olhar. Um alerta quando `messenger:stats` mostrar algo em `falhas` resolve.

## Na produção

```bash
php bin/console messenger:consume lenta --time-limit=3600 --memory-limit=128M
```

Com o Supervisor ou o systemd, que o sobem de novo a cada hora. Ao publicar, `messenger:stop-workers`: eles terminam o que estão fazendo e voltam com o código novo.

O Messenger também agenda: `#[AsCronTask('0 7 * * *')]` ou `#[AsPeriodicTask('5 minutes')]` em uma classe, com o componente *Scheduler*.

## Não é só para filas

O caminho por onde a mensagem passa, o **bus**, aceita middlewares: abrir transação, registrar, validar. Por isso muita gente o usa também para casos de uso comuns, na mesma hora: um bus de comandos e outro de consultas. É a base do CQRS.

## O que fica

- [ ] A mensagem leva só números e textos.
- [ ] O handler aguenta ser chamado duas vezes.
- [ ] Existe um transporte de falhas, e alguém o olha.
- [ ] A publicação reinicia os trabalhadores.

> [!nao] Como testo?
>
> Em `test`, use o transporte `in-memory://`. A mensagem fica guardada, e você confere: “foi enviado um `EmitirNota` com 42”. E testa o handler sozinho, chamando-o como uma função.

> [!atencao] Lembre assim
>
> Bilhete na bandeja. O malote sabe o que é urgente. E alguém confere os extraviados.
