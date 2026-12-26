> [!definicao]
>
> **OTLP** (OpenTelemetry Protocol) é o formato e o transporte usados para enviar telemetria de um ponto a outro: do SDK ao Collector, ou do Collector ao backend.

> [!analogia] O contêiner de navio
>
> Dentro pode ter brinquedo ou geladeira. Por fora, a caixa tem sempre as mesmas medidas, e qualquer porto sabe descarregar.
>
> OTLP é essa caixa padrão.

## Duas portas

| Porta | Transporte | Endereço de exemplo |
| --- | --- | --- |
| **4317** | gRPC | `http://coletor:4317` |
| **4318** | HTTP | `http://coletor:4318/v1/traces` |

No HTTP, cada sinal tem um caminho: `/v1/traces`, `/v1/metrics` e `/v1/logs`.

```animacao
duas-portas-do-otlp
```

> [!atencao] O erro mais comum de todos
>
> Mandar HTTP para a porta 4317, ou gRPC para a 4318. No Node, o primeiro caso aparece assim: `Parse Error: Expected HTTP/`. Se viu isso, confira a porta antes de qualquer coisa.

## A pegadinha do endereço

```bash Endereço geral
# O SDK acrescenta /v1/traces, /v1/metrics e /v1/logs
export OTEL_EXPORTER_OTLP_ENDPOINT=http://localhost:4318
```

```bash Endereço de um sinal
# Aqui nada é acrescentado: escreva o caminho todo
export OTEL_EXPORTER_OTLP_TRACES_ENDPOINT=http://localhost:4318/v1/traces
```

Se esquecer o caminho no segundo formato, o Collector responde **404** e o SDK registra `Not Found`.

## Os exporters que você vai encontrar

| Exporter | Situação |
| --- | --- |
| **OTLP** | O padrão. Use sempre que puder |
| **Prometheus** | Expõe uma página para o Prometheus ler |
| **Zipkin** | Para quem já tem Zipkin |
| **Jaeger** | Não existe mais no SDK: o Jaeger recebe OTLP |
| **Console** | Imprime na tela, ótimo para estudar |
