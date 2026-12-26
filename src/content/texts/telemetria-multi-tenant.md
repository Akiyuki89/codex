> [!definicao]
>
> Em um ambiente **multi-tenant**, vários times ou clientes usam a mesma plataforma de observabilidade, e cada um enxerga **só o que é seu**.

> [!analogia] O prédio de escritórios
>
> A portaria, a luz e o elevador são compartilhados. As salas, não. E, se uma empresa resolve dar uma festa, **a cota de elevador dela** acaba, não a das outras.

```animacao
salas-do-predio
```

## Separando pelo destino

```yaml
connectors:
  routing:
    default_pipelines: [traces/geral]
    table:
      - context: resource
        condition: attributes["loja.time"] == "pagamentos"
        pipelines: [traces/pagamentos]

exporters:
  otlp_http/pagamentos:
    endpoint: http://tempo:4318
    headers:
      X-Scope-OrgID: pagamentos
  otlp_http/geral:
    endpoint: http://tempo:4318
    headers:
      X-Scope-OrgID: geral

service:
  pipelines:
    traces:
      receivers: [otlp]
      exporters: [routing]
    traces/pagamentos:
      receivers: [routing]
      exporters: [otlp_http/pagamentos]
    traces/geral:
      receivers: [routing]
      exporters: [otlp_http/geral]
```

No Tempo, ligue `multitenancy_enabled: true`. Sem o cabeçalho, ele passa a recusar.

> [!nao] Confiar no atributo
>
> Se o tenant vem de um atributo que a aplicação escreve, basta mentir para gravar no espaço do vizinho. Entre **clientes** diferentes, dê uma credencial a cada um e derive o tenant dela.

## Cotas

| Limite | Protege contra |
| --- | --- |
| Spans por segundo, por tenant | Um laço infinito que consome a cota de todos |
| Séries ativas, por tenant | A explosão de cardinalidade de um time |
| Retenção por tenant | Pagar anos de dados que ninguém pediu |

## Particionamento

**Particionar** é guardar em pedaços que podem ser apagados ou lidos sozinhos.

- **Por tempo:** um pedaço por dia. Expirar dados vira apagar o pedaço inteiro.
- **Por tenant:** a consulta de um cliente não varre os dados dos outros.
