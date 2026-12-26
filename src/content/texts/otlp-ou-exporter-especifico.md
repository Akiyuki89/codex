> [!definicao]
>
> A regra é curta: **OTLP por padrão**. Um exporter específico entra quando o destino não fala OTLP, ou quando você perderia algo importante sem ele.

> [!analogia] O idioma da reunião
>
> Todos falam inglês? A reunião é em inglês. Só chame um intérprete quando chegar alguém que não fala, e deixe o intérprete **na recepção**, não na cabeça de cada funcionário.

## Quando cada um

| Destino | Use |
| --- | --- |
| Jaeger, Tempo e Loki atuais | OTLP |
| Prometheus com entrada OTLP ligada | OTLP |
| Mimir, Thanos ou Cortex | OTLP ou `prometheus_remote_write` |
| Prometheus que só raspa | Exporter `prometheus` |
| ClickHouse, Kafka, S3 | O exporter com esse nome |
| Serviço pago | OTLP, se a documentação dele indicar |

## Onde colocar

```ramos
Exporter específico
Na aplicação -> Trocar de fornecedor vira publicar tudo de novo
No Collector -> Trocar de fornecedor é mudar um arquivo
```

> [!sim] O desenho que envelhece bem
>
> Da aplicação ao Collector, **sempre OTLP**. Do Collector para fora, o que o destino pedir.

## Vantagens do específico, quando existem

- Mapeia nomes do jeito que a tela do fornecedor espera.
- Usa a autenticação própria da nuvem.
- Aproveita formatos mais compactos, como o de escrita remota do Prometheus.
