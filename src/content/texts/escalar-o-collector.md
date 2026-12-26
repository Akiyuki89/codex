> [!definicao]
>
> **Escalar** o Collector é ter várias cópias dividindo o trabalho. O segredo é saber se as cópias precisam **se lembrar** de algo.

> [!analogia] Caixas do mercado
>
> Caixas comuns: abra mais dois e a fila anda. Agora imagine que cada compra esteja **dividida em três carrinhos**, um em cada caixa. Nenhum consegue fechar a conta. Alguém na entrada precisa mandar os três para o mesmo caixa.

```animacao
carrinhos-no-mesmo-caixa
```

## Tem estado?

| Componente | Guarda algo entre spans? | Escala só com cópias? |
| --- | --- | --- |
| `batch`, `attributes`, `filter` | Não | Sim |
| `probabilistic_sampler` | Não | Sim |
| `tail_sampling` | O trace inteiro | **Não** |
| `span_metrics`, `service_graph` | Contagens e pares | **Não** |
| Receiver `prometheus` | A lista de alvos | **Não**: use o Target Allocator |

## Duas camadas

```yaml primeira-camada.yaml
exporters:
  load_balancing:
    routing_key: traceID
    protocol:
      otlp:
        tls:
          insecure: true
    resolver:
      dns:
        hostname: collector-cauda-headless.observabilidade.svc.cluster.local

service:
  pipelines:
    traces:
      receivers: [otlp]
      exporters: [load_balancing]
```

Todos os spans com o mesmo `trace_id` vão para a mesma cópia da segunda camada, onde fica o `tail_sampling`.

O endereço precisa ser de um Service **headless**, que devolve o IP de cada pod. Um Service comum devolve um IP só, e a divisão não funciona.

## Quando aumentar

| Sinal | O que fazer |
| --- | --- |
| CPU alta e constante | Mais cópias, com HPA |
| `refused_spans` subindo | Mais memória ou mais cópias |
| `queue_size` perto da capacidade | **Primeiro, veja o backend** |
| `send_failed_spans` subindo | O problema está no destino |

> [!atencao] gRPC gruda em uma cópia
>
> Uma conexão gRPC fica aberta por horas, e o Service do Kubernetes divide **conexões**, não chamadas. A cópia nova fica ociosa. Defina `keepalive` com `max_connection_age` no receiver ou use um proxy que entenda HTTP/2.
