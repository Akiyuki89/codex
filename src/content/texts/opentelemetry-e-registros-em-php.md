> [!definicao]
>
> **Rastreamento** é registrar os passos de uma visita com o tempo de cada um. O conjunto é o **rastro** (*trace*), e cada passo é um ***span***. **OpenTelemetry** é o padrão aberto para gerar esses dados, aceito por muitas ferramentas. Aqui a tela é o **Jaeger**.

> [!analogia] O rastreio da encomenda
>
> “Postado, saiu de Campinas, parado três dias em Curitiba, saiu para entrega.” Você não sabe só que atrasou: sabe **onde**. O mesmo código vale em todas as cidades. Se cada agência usasse um número próprio, ninguém ligaria uma ponta à outra.

```animacao
rastreio-da-encomenda-php
```

## O que instalar

São duas partes. As bibliotecas criam e enviam os spans, e a **extensão** `opentelemetry` observa funções do PHP sem você mudar o código:

```bash
pie install open-telemetry/ext-opentelemetry
composer require open-telemetry/sdk open-telemetry/exporter-otlp \
    open-telemetry/opentelemetry-auto-pdo
```

A configuração vai em variáveis de ambiente:

```bash
OTEL_PHP_AUTOLOAD_ENABLED=true
OTEL_SERVICE_NAME=loja
OTEL_TRACES_EXPORTER=otlp
OTEL_EXPORTER_OTLP_PROTOCOL=http/protobuf
OTEL_EXPORTER_OTLP_ENDPOINT=http://127.0.0.1:4318
```

**OTLP** é o formato de envio. O Jaeger entende, e Tempo, Datadog, Grafana e outros também.

## Um rastro

O span de `PDO` vem de graça. O do cálculo é nosso:

```php pedido.php
<?php

use OpenTelemetry\API\Globals;

require 'vendor/autoload.php';

$rastreador = Globals::tracerProvider()->getTracer('loja');

$visita = $rastreador->spanBuilder('GET /pedidos/{id}')->startSpan();
$dentro = $visita->activate();

try {
    $pdo = new PDO('pgsql:host=127.0.0.1;dbname=floricultura', 'lia', 'laboratorio');
    $pdo->query("SELECT pg_sleep(0.04), 'pedido 71'")->fetchAll();

    $calculo = $rastreador->spanBuilder('calcular desconto')->startSpan();
    $calculo->setAttribute('pedido.itens', 3);
    usleep(15_000);
    $calculo->end();
} finally {
    $dentro->detach();
    $visita->end();
}

echo $visita->getContext()->getTraceId(), "\n";
```

- **`activate`** diz: “os próximos spans são filhos deste”.
- **`setAttribute`** guarda um dado do passo. Vale a regra dos logs: nada sensível.
- **`finally`** garante que o span termine mesmo com um erro. Span que não termina não é enviado.

O Jaeger mostra isto em barras. Aqui, o mesmo rastro lido pela API dele:

```text saída
loja    GET /pedidos/{id}                       60.1 ms
loja      PDO::__construct                       2.5 ms
loja      PDO::query                            41.3 ms
loja      PDOStatement::fetchAll                 0.0 ms
loja      calcular desconto                     15.2 ms
```

A resposta está na coluna da direita: a consulta levou quase todo o tempo, e melhorar o cálculo do desconto não mudaria nada.

## Atravessar dois sistemas

A loja chama o serviço de frete, outro programa. Para os dois ficarem no mesmo rastro, a chamada leva o cabeçalho **`traceparent`**, com o número do rastro e o do span atual:

```php loja.php
<?php

use OpenTelemetry\API\Globals;
use OpenTelemetry\API\Trace\SpanKind;

require 'vendor/autoload.php';

$rastreador = Globals::tracerProvider()->getTracer('loja');
$visita = $rastreador->spanBuilder('POST /pedidos')->startSpan();
$dentro = $visita->activate();

$chamada = $rastreador->spanBuilder('GET frete')->setSpanKind(SpanKind::KIND_CLIENT)->startSpan();
$noFrete = $chamada->activate();

$cabecalhos = [];
Globals::propagator()->inject($cabecalhos);      // escreve o traceparent

file_get_contents($argv[1], context: stream_context_create([
    'http' => ['header' => array_map(fn ($c, $v) => "$c: $v", array_keys($cabecalhos), $cabecalhos)],
]));

$noFrete->detach();
$chamada->end();
$dentro->detach();
$visita->end();

fwrite(STDERR, $cabecalhos['traceparent'] . "\n");
echo $visita->getContext()->getTraceId(), "\n";
```

Do outro lado, o serviço lê o cabeçalho e continua a história:

```php frete/index.php
<?php

use OpenTelemetry\API\Globals;

require __DIR__ . '/../vendor/autoload.php';

$pai = Globals::propagator()->extract(array_change_key_case(getallheaders()));

$span = Globals::tracerProvider()->getTracer('frete')
    ->spanBuilder('calcular rota')
    ->setParent($pai)
    ->startSpan();

usleep(60_000);
$span->end();

echo 1500;
```

Rodando com `php frete/index.php`:

```text saída
loja    POST /pedidos                           67.8 ms
loja      GET frete                             67.5 ms
frete       calcular rota                       60.2 ms
```

A primeira coluna é o serviço. Um rastro só, dois programas. É aqui que o rastreamento ganha de longe dos logs separados.

Na prática você quase não escreve isso. Há pacotes de instrumentação para Laravel, Symfony, Guzzle, `curl` e outros, que criam os spans e passam o cabeçalho sozinhos. Escreva à mão só os passos **do negócio**.

## Quanto guardar

Um rastro por visita enche o disco e custa caro. A **amostragem** guarda uma parte:

```bash
OTEL_TRACES_SAMPLER=parentbased_traceidratio
OTEL_TRACES_SAMPLER_ARG=0.1
```

Dez por cento. `parentbased` quer dizer: se o sistema anterior decidiu guardar, guarde também, para o rastro não sair pela metade.

O envio também tem custo. No PHP-FPM, ele acontece no **fim da visita**. Mande para um **coletor** no mesmo computador, um programa que recebe rápido e repassa depois. Se o coletor cair, a loja não pode cair junto: confira o tempo limite do envio.

## O número do rastro no log

Coloque o número do rastro em cada linha de log, com o *processor* mostrado em [logs estruturados](/conceitos/logs-estruturados-em-php). A métrica avisa que está lento, o rastro mostra em que passo, e o log conta o que aconteceu ali.

> [!nao] Comece por um caminho
>
> Escolha a página mais importante, ligue os pacotes prontos e olhe dez rastros. Quase sempre aparece uma surpresa na primeira hora: uma consulta repetida ou uma chamada que ninguém lembrava.

> [!atencao] O que fica
>
> Rastro é a visita, span é o passo. O `traceparent` une os sistemas. Use instrumentação pronta, acrescente os passos do negócio e guarde uma amostra.
