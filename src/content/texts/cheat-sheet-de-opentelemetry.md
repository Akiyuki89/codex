> [!definicao]
>
> Tudo o que se procura no dia a dia, sem explicação longa. Cada seção aponta para o artigo completo.

## Portas

| Porta | O que é |
| --- | --- |
| `4317` | OTLP por gRPC |
| `4318` | OTLP por HTTP |
| `8888` | Métricas do próprio Collector |
| `13133` | Saúde do Collector |
| `16686` | Tela do Jaeger |
| `9090` | Prometheus |
| `3100` | Loki |
| `3200` | API do Tempo |

## Variáveis de ambiente

| Variável | Exemplo |
| --- | --- |
| `OTEL_SERVICE_NAME` | `pedidos` |
| `OTEL_RESOURCE_ATTRIBUTES` | `service.version=1.4.0,deployment.environment.name=producao` |
| `OTEL_EXPORTER_OTLP_ENDPOINT` | `http://coletor:4318` |
| `OTEL_EXPORTER_OTLP_PROTOCOL` | `http/protobuf` ou `grpc` |
| `OTEL_EXPORTER_OTLP_HEADERS` | `authorization=Bearer abc` |
| `OTEL_TRACES_EXPORTER` | `otlp`, `console` ou `none` |
| `OTEL_TRACES_SAMPLER` | `parentbased_traceidratio` |
| `OTEL_TRACES_SAMPLER_ARG` | `0.1` |
| `OTEL_PROPAGATORS` | `tracecontext,baggage` |
| `OTEL_LOG_LEVEL` | `info` |
| `OTEL_SDK_DISABLED` | `true` desliga tudo |
| `OTEL_NODE_DISABLED_INSTRUMENTATIONS` | `fs,net,dns` |

## Partida no Node

```bash
# Módulos ES
node --experimental-loader=@opentelemetry/instrumentation/hook.mjs \
  --import ./instrumentacao.mjs app.mjs

# CommonJS
node --import ./instrumentacao.mjs app.cjs

# Sem escrever arquivo nenhum
node --require @opentelemetry/auto-instrumentations-node/register app.cjs
```

## Collector

```bash
otelcol-contrib validate --config=otelcol.yaml   # confere o arquivo
otelcol-contrib components                       # lista o que há nesta versão
curl http://localhost:13133                      # está de pé?
curl -s http://localhost:8888/metrics            # aceitos, enviados, fila
```

Ordem dos processors: `memory_limiter`, amostragem e filtros, limpeza, `batch`.

## Instrumentos

| O número | Instrumento |
| --- | --- |
| Só aumenta | `Counter` |
| Sobe e desce | `UpDownCounter` |
| Leitura do momento | `Gauge` |
| Distribuição | `Histogram` |

## Anatomia do traceparent

```text
00 - be701e11227c2315c1cf90e3e097839e - 8cb12b6b51d0121d - 01
│    │                                  │                  │
│    trace_id (32 letras)               span_id (16)       guardado?
versão
```

## Erros e consertos

| Vi isto | Faça isto |
| --- | --- |
| `ECONNREFUSED` | Conferir host, porta e se o Collector subiu |
| `Parse Error: Expected HTTP/` | Trocar 4317 por 4318 |
| `Not Found` | Faltou `/v1/traces` |
| Span chamado só `POST` | Faltou o hook de módulos ES |
| `unknown_service` | Faltou `OTEL_SERVICE_NAME` |
| Dois traces no lugar de um | Contexto perdido: ver `traceparent` |
| Nada aparece e nenhum erro | `OTEL_LOG_LEVEL=info` |
| Componente ignorado | Faltou em `service.pipelines` |

## Antes de ir para produção

- [ ] `service.name`, versão e ambiente em todos os serviços
- [ ] Trace atravessa o fluxo principal inteiro
- [ ] Amostragem definida, guardando erros e lentos
- [ ] Dados sensíveis limpos no Collector, nos três sinais
- [ ] TLS e autenticação fora da rede interna
- [ ] `memory_limiter`, limites do contêiner e fila configurados
- [ ] Alerta para falha de envio e para ausência de dados
- [ ] Retenção e custo combinados com quem paga

## Glossário

| Termo | Em uma linha |
| --- | --- |
| **Trace** | A história de uma requisição |
| **Span** | Um trecho dessa história |
| **Resource** | Quem está falando |
| **Baggage** | Dados que viajam junto |
| **OTLP** | O protocolo de envio |
| **Collector** | A central que recebe, trata e repassa |
| **Backend** | Onde se guarda e consulta |
| **Exemplar** | Um `trace_id` pendurado em uma métrica |
| **Cardinalidade** | Quantos valores diferentes existem |
