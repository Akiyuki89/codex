> [!definicao]
>
> **Convenções semânticas** são os nomes combinados para o que se repete em todo sistema: método HTTP, rota, banco, fila, código de erro.

> [!analogia] A tabela periódica
>
> Um químico brasileiro e um japonês não falam a mesma língua, mas os dois escrevem **Fe** e sabem que é ferro.
>
> Se cada serviço chamasse de `method`, `http_method` e `verbo`, nenhum gráfico juntaria os três.

```animacao
tabela-periodica-de-nomes
```

## As métricas que já vêm prontas

| Métrica | Mede | Unidade |
| --- | --- | --- |
| `http.server.request.duration` | Tempo para responder | segundos |
| `http.client.request.duration` | Tempo das chamadas que você faz | segundos |
| `db.client.operation.duration` | Tempo das operações no banco | segundos |

As três são histogramas. Delas saem a quantidade por segundo, a taxa de erro e os percentis.

```promql Percentil 95 por rota
histogram_quantile(0.95,
  sum by (le, http_route) (
    rate(http_server_request_duration_seconds_bucket[5m])
  )
)
```

## Os atributos mais úteis

| Atributo | Exemplo |
| --- | --- |
| `http.request.method` | `POST` |
| `http.route` | `/pedidos/:id` |
| `http.response.status_code` | `201` |
| `url.path` | `/pedidos/8731` |
| `db.system.name` | `postgresql` |
| `db.query.summary` | `SELECT pedidos` |
| `messaging.destination.name` | `pedidos-criados` |
| `error.type` | `timeout` |

`url.path` muda a cada pedido, então fica no **span**. Em métrica, use `http.route`.

## Nomes do seu negócio

```text
loja.pedido.itens
loja.pagamento.tipo
loja.frete.duracao
```

Um prefixo seu evita colidir com nomes que o padrão venha a criar.

> [!atencao] Nomes antigos por aí
>
> `http.method` virou `http.request.method`, e `http.status_code` virou `http.response.status_code`. Bibliotecas antigas ainda emitem os velhos. Na migração, os dois aparecem: ajuste os painéis antes de desligar o antigo.
