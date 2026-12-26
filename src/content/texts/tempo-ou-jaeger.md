> [!definicao]
>
> **Grafana Tempo** e **Jaeger** são backends de traces. Os dois recebem OTLP e mostram a mesma cascata. A diferença está em **onde guardam** e **por onde você olha**.

> [!analogia] Biblioteca de bairro e depósito gigante
>
> O **Jaeger** é a biblioteca com balcão próprio: entra, pergunta e sai com o livro. O **Tempo** é um depósito enorme e barato, sem balcão. Você pede pelo Grafana, e ele vai buscar.

## Comparando

| | Jaeger | Tempo |
| --- | --- | --- |
| Tela | Própria | Grafana |
| Onde guarda | Elasticsearch, OpenSearch, Cassandra, ClickHouse | S3, GCS, Azure Blob ou disco |
| Consulta | Formulário com filtros | **TraceQL**, uma linguagem |
| Custo com muito volume | Depende do banco | Baixo: objetos são baratos |
| Ligação com logs e métricas | Limitada | Forte, dentro do Grafana |
| Para começar | Um comando | Tempo mais Grafana |

## Uma consulta em TraceQL

```text
{ resource.service.name = "pedidos" && span.http.route = "/pedidos/:id" && duration > 500ms }
```

Lê-se: traces com um span do serviço pedidos, nessa rota, que levou mais de meio segundo.

```ramos
Qual escolher
Estou estudando -> Jaeger
Só quero traces, com tela pronta -> Jaeger
Já uso Grafana, Prometheus e Loki -> Tempo
Preciso guardar muito por muito tempo -> Tempo
Não quero operar nada -> Um serviço gerenciado
```

> [!sim] Na dúvida, os dois
>
> Liste os dois exporters no mesmo pipeline por uma semana. Depois, tire o que ninguém abriu.
