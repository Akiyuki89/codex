> [!definicao]
>
> O **Loki** guarda logs indexando **poucos rótulos**, em vez de cada palavra. É o companheiro de logs do Prometheus.

> [!analogia] Caixas etiquetadas no depósito
>
> Em vez de catalogar cada folha de papel, você cola uma etiqueta na caixa: *pedidos, produção, terça*. Para achar uma frase, abre as caixas certas e lê rápido.
>
> Se cada folha tivesse sua própria caixa, o depósito viraria um caos.

## Enviando pelo Collector

```yaml
exporters:
  otlp_http/loki:
    endpoint: http://loki:3100/otlp

service:
  pipelines:
    logs:
      receivers: [otlp]
      exporters: [otlp_http/loki]
```

O exporter completa o caminho e envia para `/otlp/v1/logs`.

> [!atencao] O exporter loki antigo saiu
>
> Tutoriais mais velhos usam um exporter chamado `loki`. Ele foi removido do Collector. Use `otlp_http`.

## Consultando

```text LogQL
{service_name="pedidos"} | trace_id="406919bdba124025ba47ab04a4a65635"
```

- Entre chaves ficam os **rótulos**, que escolhem as caixas.
- Depois da barra vêm os filtros nos metadados e no texto.

> [!nao] Transformar trace_id em rótulo
>
> Cada requisição criaria uma caixa nova, e o Loki fica lento e caro. Deixe como **metadado**, que é o padrão do OTLP.

## Do log ao trace

Na fonte de dados do Loki, no Grafana, crie um **campo derivado** que lê `trace_id` e aponta para a fonte do Tempo. Cada linha de log ganha um botão que abre a cascata.
