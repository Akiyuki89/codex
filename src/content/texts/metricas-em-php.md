> [!definicao]
>
> **Métrica** é um número medido de tempos em tempos: pedidos por minuto, tempo de resposta, fila. **Prometheus** é um programa que visita uma página do seu sistema a cada poucos segundos, lê os números e os guarda para gráficos e alertas.

> [!analogia] O painel do carro
>
> O painel não conta a viagem. Mostra **velocidade, combustível e temperatura agora**. Basta uma olhada para saber se está tudo bem. Quando a luz acende, você para e abre o capô: aí entram os logs. Ninguém dirige lendo o manual do motor.

```animacao
painel-do-carro-php
```

## Os três tipos

| Tipo | Como se comporta | Exemplo |
| --- | --- | --- |
| Contador | só sobe | pedidos recebidos |
| Medidor (*gauge*) | sobe e desce | tarefas na fila |
| Histograma | conta quantos caíram em cada faixa | tempo de resposta |

## O problema do PHP

Em Java ou Node, o programa fica ligado, e um contador é uma variável. No PHP-FPM, cada visita começa do zero, e **há vários processos**. O contador precisa morar fora:

- **APCu**: memória dividida entre os processos de **um** servidor. Rápido, e some ao reiniciar.
- **Redis**: dividido entre servidores, com uma ida à rede a cada gravação.

## Contar e medir

```bash
composer require promphp/prometheus_client_php
```

```php medidas.php
<?php

use Prometheus\CollectorRegistry;
use Prometheus\Storage\APCng;

require 'vendor/autoload.php';

function medidas(): CollectorRegistry
{
    return new CollectorRegistry(new APCng());
}
```

```php public/index.php
<?php

require __DIR__ . '/../medidas.php';

$inicio = hrtime(true);

[$rota, $codigo] = match (parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH)) {
    '/pedidos' => ['/pedidos', 200],
    '/frete' => ['/frete', 200],
    default => ['outra', 404],
};

usleep($rota === '/frete' ? 120_000 : 8_000);   // o trabalho
http_response_code($codigo);

$segundos = (hrtime(true) - $inicio) / 1e9;

medidas()->getOrRegisterCounter('loja', 'visitas_total', 'Visitas recebidas', ['rota', 'codigo'])
    ->inc([$rota, (string) $codigo]);

medidas()->getOrRegisterHistogram(
    'loja', 'visita_segundos', 'Tempo de resposta', ['rota'],
    [0.01, 0.05, 0.1, 0.25, 1],
)->observe($segundos, [$rota]);
```

E a página que o Prometheus lê:

```php public/metrics.php
<?php

use Prometheus\RenderTextFormat;

require __DIR__ . '/../medidas.php';

header('Content-Type: ' . RenderTextFormat::MIME_TYPE);

echo (new RenderTextFormat())->render(medidas()->getMetricFamilySamples());
```

Depois de vinte visitas a `/pedidos`, cinco a `/frete` e três a um endereço que não existe:

```text saída
# HELP loja_visita_segundos Tempo de resposta
loja_visita_segundos_bucket{rota="/frete",le="0.01"} 0
loja_visita_segundos_bucket{rota="/frete",le="0.05"} 0
loja_visita_segundos_bucket{rota="/frete",le="0.1"} 0
loja_visita_segundos_bucket{rota="/frete",le="0.25"} 5
loja_visita_segundos_bucket{rota="/frete",le="1"} 5
loja_visita_segundos_bucket{rota="/frete",le="+Inf"} 5
loja_visita_segundos_count{rota="/frete"} 5
loja_visita_segundos_sum{rota="/frete"} 0.6
# HELP loja_visitas_total Visitas recebidas
loja_visitas_total{rota="/frete",codigo="200"} 5
loja_visitas_total{rota="/pedidos",codigo="200"} 20
loja_visitas_total{rota="outra",codigo="404"} 3
```

Os processos dividiram a memória, e a soma está certa.

Leia o histograma assim: das 5 visitas a `/frete`, nenhuma levou até 0,1 s, e todas levaram até 0,25 s. `le` é “menor ou igual”. Cada faixa **inclui as anteriores**.

## Por que não a média

Noventa e nove visitas de 10 ms e uma de 10 segundos dão média de 110 ms. Parece bom, e alguém esperou 10 segundos. O **percentil** conta melhor: “p95 de 300 ms” quer dizer que 95 de cada 100 visitas levaram até 300 ms.

No Prometheus, as perguntas mais úteis:

```text
visitas por segundo, por rota
  sum by (rota) (rate(loja_visitas_total[5m]))

fração de erros do servidor
  sum(rate(loja_visitas_total{codigo=~"5.."}[5m])) / sum(rate(loja_visitas_total[5m]))

tempo do percentil 95
  histogram_quantile(0.95, sum by (le) (rate(loja_visita_segundos_bucket[5m])))
```

`rate` transforma o contador, que só sobe, em velocidade. É por isso que guardar só o total basta.

## O erro que derruba

`rota` e `codigo` são **etiquetas**, ou *labels*. Cada combinação vira uma série separada, guardada para sempre. Dez rotas e cinco códigos são cinquenta séries. Uma etiqueta com o número do cliente são milhões.

:::perigo
Nunca use como etiqueta o endereço completo (`/pedidos/71`), e-mail, número de cliente ou de pedido. Use a **rota**, `/pedidos/{id}`. E agrupe o desconhecido em “outra”, como no exemplo. Senão, um robô inventando endereços cria séries sem parar.
:::

## O que medir primeiro

- [ ] Visitas, por rota e código.
- [ ] Tempo de resposta, em histograma.
- [ ] Tamanho da fila e idade da tarefa mais antiga.
- [ ] Trabalhadores do FPM ocupados e fila de espera.
- [ ] Um número do negócio: pedidos pagos por hora.

O último é o mais esquecido e o melhor alarme. Se as respostas estão rápidas e ninguém compra há uma hora, há algo errado.

A página de métricas mostra detalhes do sistema: deixe-a acessível só pela rede interna.

> [!nao] Métrica não conta o porquê
>
> Ela diz que o frete ficou lento às 14h. O motivo vem dos logs daquele horário e do rastro de uma visita lenta. As três coisas se completam.

> [!atencao] O que fica
>
> Contador, medidor e histograma, guardados fora do processo. Etiquetas com poucos valores possíveis. Percentil no lugar da média.
