> [!definicao]
>
> **Jaeger** é uma ferramenta aberta para guardar e visualizar traces. Ele é o **backend**: a página onde você consulta a encomenda.

> [!analogia] O site de rastreio
>
> O OpenTelemetry escaneou o pacote em cada parada. O Jaeger é a página em que você digita o código e vê o mapa.

## Suba em um comando

```bash
docker run --rm -p 16686:16686 -p 4317:4317 -p 4318:4318 \
  jaegertracing/jaeger:2.23.0
```

- Tela: `http://localhost:16686`
- Entrada: OTLP nas portas 4317 e 4318

O passo a passo com uma aplicação está em [OpenTelemetry e Jaeger](/conceitos/opentelemetry-e-jaeger).

## O que mudou na versão 2

| | Jaeger 1 | Jaeger 2 |
| --- | --- | --- |
| Imagem | `jaegertracing/all-in-one` | `jaegertracing/jaeger` |
| Por dentro | Programa próprio | O próprio Collector, com armazenamento e tela |
| Configuração | Opções na linha de comando | YAML igual ao do Collector |
| Agente separado | Existia | Não existe mais |

## Procurando na tela

1. Escolha o **serviço** e, se quiser, a **operação**.
2. Em **Tags**, filtre: `error=true` ou `loja.pagamento.tipo=pix`.
3. Em **Min Duration**, coloque `500ms` para ver só os lentos.
4. Abra um trace e procure a barra larga.
5. Use **Compare** para pôr um trace bom ao lado de um ruim.

> [!atencao] Memória não é produção
>
> O comando acima guarda tudo na memória. Para valer, configure um armazenamento: Elasticsearch, OpenSearch, Cassandra ou ClickHouse.
