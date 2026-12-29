> [!definicao]
>
> O **Kafka** guarda eventos em ordem, em um **tópico**, por dias ou para sempre. Quem lê, lê no seu ritmo, e outro pode ler o mesmo depois. A posição de cada leitor chama-se **offset**.

> [!analogia] O livro na biblioteca
>
> Na fila comum, a mensagem é um bilhete: leu, joga fora. O Kafka é um **livro**. O João está na página 12, a Bia na 80, cada um com o seu marcador. O livro não muda porque alguém leu. E quem chega hoje pode começar da página 1.

```animacao
livro-e-marcadores-php
```

## A extensão

```bash
pecl install rdkafka
```

Ela usa a `librdkafka`, uma biblioteca em C que precisa estar no sistema. Em dezembro de 2026, a versão 6.0.5 ainda **não compila** no PHP 8.6: os exemplos daqui rodaram no 8.5. Confira antes de atualizar o seu PHP.

## Publicar

```php publicar.php
<?php

$config = new RdKafka\Conf();
$config->set('bootstrap.servers', getenv('KAFKA') ?: '127.0.0.1:9092');
$config->set('acks', 'all');                      // espera todas as cópias
$config->set('enable.idempotence', 'true');       // nova tentativa não duplica
$config->setDrMsgCb(function ($kafka, RdKafka\Message $m): void {
    echo $m->err ? "não foi: {$m->errstr()}\n" : "offset {$m->offset}: {$m->payload}\n";
});

$produtor = new RdKafka\Producer($config);
$topico = $produtor->newTopic($argv[1]);

foreach ([[42, 'feito'], [43, 'feito'], [42, 'pago'], [42, 'entregue'], [43, 'cancelado']] as [$pedido, $fato]) {
    $topico->produce(RD_KAFKA_PARTITION_UA, 0, json_encode(['pedido' => $pedido, 'fato' => $fato]), key: (string) $pedido);
}

if ($produtor->flush(10_000) !== RD_KAFKA_RESP_ERR_NO_ERROR) {
    exit("nem tudo saiu\n");
}
```

```bash saída
offset 0: {"pedido":42,"fato":"feito"}
offset 1: {"pedido":43,"fato":"feito"}
offset 2: {"pedido":42,"fato":"pago"}
offset 3: {"pedido":42,"fato":"entregue"}
offset 4: {"pedido":43,"fato":"cancelado"}
```

`produce` só põe na bagagem. Quem manda é o `flush`, e sem ele o PHP termina e **as mensagens se perdem**. É o erro número um de quem usa Kafka em PHP.

## A chave

Um tópico é dividido em **partições**, para vários lerem em paralelo. A ordem só vale **dentro** de uma. Mensagens com a mesma chave vão sempre para a mesma partição. Com a chave `42`, “feito”, “pago” e “entregue” nunca trocam de lugar. Sem chave, “entregue” poderia ser lido antes de “feito”.

## Ler

```php ler.php
<?php

[, $topico, $grupo, $quantas] = $argv;

$config = new RdKafka\Conf();
$config->set('bootstrap.servers', getenv('KAFKA') ?: '127.0.0.1:9092');
$config->set('group.id', $grupo);
$config->set('auto.offset.reset', 'earliest');    // grupo novo começa da página 1
$config->set('enable.auto.commit', 'false');      // eu marco a página

$leitor = new RdKafka\KafkaConsumer($config);
$leitor->subscribe([$topico]);

for ($lidas = 0; $lidas < $quantas;) {
    $m = $leitor->consume(15_000);

    if ($m->err === RD_KAFKA_RESP_ERR__TIMED_OUT) {
        echo "$grupo: nada novo\n";
        break;
    }
    if ($m->err !== RD_KAFKA_RESP_ERR_NO_ERROR) {
        throw new RuntimeException($m->errstr());
    }

    $fato = json_decode($m->payload);
    echo "$grupo: pedido {$fato->pedido} {$fato->fato}\n";   // o trabalho
    $leitor->commit($m);                                     // só então o marcador
    $lidas++;
}

$leitor->close();
```

```bash saída
$ php ler.php nino.fatos painel 2
painel: pedido 42 feito
painel: pedido 43 feito

$ php ler.php nino.fatos painel 3
painel: pedido 42 pago
painel: pedido 42 entregue
painel: pedido 43 cancelado

$ php ler.php nino.fatos contabilidade 2
contabilidade: pedido 42 feito
contabilidade: pedido 43 feito
```

O `painel` leu duas, foi embora e voltou de onde parou. A `contabilidade`, um grupo novo, começou do início, e os mesmos fatos estavam lá.

Dois processos com o **mesmo** grupo dividem as partições entre si. É assim que se escala. Mais processos que partições: os que sobram ficam olhando.

## Marcar a página

Com o `commit` automático, o padrão, a página é marcada de tempos em tempos, tenha você terminado ou não. Aqui, marcamos depois do trabalho. Se cair entre um e outro, a mesma mensagem volta. Por isso, de novo: processar duas vezes não pode fazer mal.

Marcar uma por uma é seguro e lento. Em volume alto, marque a cada cem.

## Mensagem que não tem jeito

O Kafka não tem fila de erros pronta. Se a mensagem 7 quebra o seu código e você não anda, **tudo** atrás dela espera. A solução usual: publicar a defeituosa em um tópico `nino.fatos.erros`, com o motivo, e seguir.

## Na web

Publicar dentro de uma visita custa abrir a conexão a cada vez, o que é caro. Prefira gravar no banco e deixar um processo ligado publicar, com o [outbox](/conceitos/outbox-em-php).

## Kafka ou RabbitMQ?

| | RabbitMQ | Kafka |
| --- | --- | --- |
| Modelo | Fila de tarefas | Diário de fatos |
| Depois de lida | Some | Fica |
| Vários leitores | Uma cópia por fila | Todos leem o mesmo |
| Ordem | Por fila | Por partição |
| Trabalho para manter | Menor | Maior |

“Mande este recibo” é tarefa. “O pedido 42 foi pago”, que cinco sistemas querem saber, é fato.

## O que fica

- [ ] Há um `flush` antes de o programa acabar.
- [ ] A chave é o que precisa de ordem.
- [ ] O marcador só anda depois do trabalho.
- [ ] Conferi se a extensão existe para o meu PHP.

> [!nao] Há cliente sem extensão?
>
> Há bibliotecas em PHP puro, como a `longlang/phpkafka`. Instalam fácil e acompanham menos as novidades do protocolo. Outra saída é uma ponte HTTP na frente do Kafka.

> [!atencao] Lembre assim
>
> Fila é bilhete. Kafka é livro, com um marcador para cada leitor.
