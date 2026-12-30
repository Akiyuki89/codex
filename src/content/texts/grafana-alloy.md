> [!definicao]
>
> O **Grafana Alloy** é um **coletor**: um programa que roda em cada máquina, pega métricas, logs e traces, arruma e envia para o Prometheus, o Loki e o Tempo. É a versão do Grafana para o OpenTelemetry Collector, e entende os dois mundos.

> [!analogia] O encanamento da casa
>
> A água entra por um cano, passa por um **filtro** e vai para a pia. Outro cano vai ao **aquecedor** e depois ao chuveiro. Cada peça faz **uma coisa**, e o que importa é **qual cano liga em qual**. Se a água não chega, siga o cano.

```animacao
encanamento-da-casa
```

## Por que um coletor no meio?

O programa poderia mandar direto. Mas aí ele precisa saber endereços e senhas, e guardar os dados se o Loki estiver fora. O coletor assume isso:

- **Junta** e envia em lotes.
- **Tenta de novo** quando o destino cai.
- **Limpa**: tira linhas inúteis e campos com dados pessoais.
- **Acrescenta** rótulos: loja, ambiente, versão.

## A linguagem

Cada bloco é um **componente**, com um tipo e um nome seu. Um aponta para o próximo com `forward_to`:

```hcl
loki.source.file "pizzaria" {
  targets    = [{ __path__ = "/var/log/pizzaria.log", servico = "pizzaria" }]
  forward_to = [loki.write.casa.receiver]
}

loki.write "casa" {
  endpoint {
    url = "http://loki:3100/loki/api/v1/push"
  }
}
```

Lê-se: “leia este arquivo e entregue ao `loki.write` chamado `casa`”. A ordem no arquivo não importa. O que vale são as ligações.

## Os três sinais em um arquivo

```hcl
// LOGS: ler, tirar a verificação de saúde, enviar
loki.source.file "pizzaria" {
  targets    = [{ __path__ = "/tmp/pizzaria.log", servico = "pizzaria", loja = "loja-1" }]
  forward_to = [loki.process.pizzaria.receiver]
}

loki.process "pizzaria" {
  stage.json {
    expressions = { nivel = "", rota = "" }
  }
  stage.labels {
    values = { nivel = "" }
  }
  stage.drop {
    source = "rota"
    value  = "/cardapio"
  }
  forward_to = [loki.write.casa.receiver]
}

loki.write "casa" {
  endpoint {
    url = "http://localhost:3100/loki/api/v1/push"
  }
}

// MÉTRICAS: coletar como o Prometheus e enviar
prometheus.scrape "pizzaria" {
  targets         = [{ __address__ = "localhost:8000", loja = "loja-1" }]
  scrape_interval = "15s"
  forward_to      = [prometheus.remote_write.casa.receiver]
}

prometheus.remote_write "casa" {
  endpoint {
    url = "http://localhost:9090/api/v1/write"
  }
}

// TRACES: receber dos programas, juntar em lotes e enviar
otelcol.receiver.otlp "entrada" {
  http {
    endpoint = "127.0.0.1:4328"
  }
  output {
    traces = [otelcol.processor.batch.lotes.input]
  }
}

otelcol.processor.batch "lotes" {
  output {
    traces = [otelcol.exporter.otlphttp.tempo.input]
  }
}

otelcol.exporter.otlphttp "tempo" {
  client {
    endpoint = "http://localhost:4318"
  }
}
```

Antes de subir, confira o arquivo com `alloy validate config.alloy`. Com `alloy run config.alloy`, os três sinais chegam:

```text saída
logs:     {filename="/tmp/pizzaria.log", loja="loja-1", nivel="info", service_name="unknown_service", servico="pizzaria"}
métricas: up{instance="localhost:8000", job="prometheus.scrape.pizzaria", loja="loja-1"} => 1
traces:   2b21ff444d4e04a9b513d989166e2  GET /cardapio  4 ms
```

E o bloco `stage.drop` jogou fora as linhas do cardápio, que ninguém lê e eram mais da metade:

```text saída
480 linhas no arquivo, 189 no Loki
```

Isso é dinheiro: o Loki cobra em disco pelo que **entra**.

## Quando não chega

Abra `http://localhost:12345`. A página **Graph** desenha o encanamento. Cada componente tem um estado:

```text saída
loki.process.pizzaria  healthy
loki.source.file.pizzaria  healthy
loki.write.casa  healthy
otelcol.exporter.otlphttp.tempo  healthy
otelcol.processor.batch.lotes  healthy
otelcol.receiver.otlp.entrada  healthy
prometheus.remote_write.casa  healthy
prometheus.scrape.pizzaria  healthy
```

O componente com problema aparece como `unhealthy`, com o motivo.

O `validate` não pega tudo. Com um `scrape_interval` de 5 segundos, este arquivo passou na conferência e **não subiu**: *scrape_timeout (10s) greater than scrape_interval (5s)*. Teste também subindo o Alloy em uma máquina de ensaio.
 A página fica só na própria máquina por padrão. Deixe assim.

## Vindo de outro coletor

O **Promtail** e o **Grafana Agent** chegaram ao fim. O Alloy converte os arquivos deles:

```bash
alloy convert --source-format=promtail --output=config.alloy promtail.yaml
```

Também aceita `prometheus` e `otelcol` como origem. Leia o resultado antes de usar: a conversão avisa o que não soube traduzir.

## Alloy ou OpenTelemetry Collector?

- Destino é Loki, Tempo e Prometheus, e você já pensa em `scrape` e `relabel`: **Alloy**.
- Precisa trocar de fornecedor sem mexer em nada, ou a equipe já conhece o Collector: **Collector**.

Os dois falam OTLP, e a troca depois não é um drama.

> [!nao] Um coletor central para tudo
>
> Se ele cair, os três sinais somem juntos. O comum é um **em cada máquina**, para logs e métricas locais, e um par central para receber traces.

> [!atencao] Observe o observador
>
> O Alloy tem o próprio `/metrics`. Um alerta para “linhas descartadas” avisa antes que alguém procure um log que nunca chegou.
