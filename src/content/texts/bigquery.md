> [!definicao]
>
> O **BigQuery** é um banco **analítico**: ele responde perguntas em SQL sobre volumes enormes, em segundos, sem servidor para administrar. O nome técnico é *data warehouse*, ou armazém de dados.

> [!analogia] O depósito e os mil ajudantes
>
> O caixa da loja atende **uma pessoa por vez**, rápido. O depósito guarda **todas as notas** desde a inauguração. Pergunte "quanto vendemos de café por mês em dez anos?", e **mil ajudantes** aparecem, cada um lê uma pilha, somam tudo e **vão embora**.

```animacao
mil-ajudantes
```

## Colunas, e não linhas

Um banco comum guarda a linha inteira junta. O BigQuery guarda **cada coluna** em um lugar. Para somar valores, ele lê só a coluna dos valores.

| | [Cloud SQL](/conceitos/cloud-sql) | BigQuery |
| --- | --- | --- |
| Pergunta típica | "Mostre o pedido 8412" | "Vendas por estado, em 5 anos" |
| Tempo | Milissegundos | De um segundo a minutos |
| Muitos usuários | Milhares por segundo | Dezenas ao mesmo tempo |
| Alterar uma linha | Natural | Possível, mas caro |

> [!nao] Usar como banco da aplicação
>
> Cada consulta leva perto de um segundo e é cobrada pelo que lê. Uma tela que busca um cliente por vez fica lenta e cara.

## Criar

```hcl vendas.tf
resource "google_bigquery_dataset" "vendas" {
  dataset_id            = "vendas"
  friendly_name         = "Vendas"
  location              = "southamerica-east1" # não muda depois
  max_time_travel_hours = 168                  # volta até 7 dias
}

resource "google_bigquery_table" "pedidos" {
  dataset_id               = google_bigquery_dataset.vendas.dataset_id
  table_id                 = "pedidos"
  deletion_protection      = true
  require_partition_filter = true

  time_partitioning {
    type  = "DAY"
    field = "criado_em"
  }
  clustering = ["estado", "cliente_id"]

  schema = jsonencode([
    { name = "id", type = "STRING", mode = "REQUIRED" },
    { name = "cliente_id", type = "STRING", mode = "REQUIRED" },
    { name = "estado", type = "STRING", mode = "NULLABLE" },
    { name = "total", type = "NUMERIC", mode = "REQUIRED" },
    { name = "criado_em", type = "TIMESTAMP", mode = "REQUIRED" },
    {
      name = "itens", type = "RECORD", mode = "REPEATED",
      fields = [
        { name = "produto", type = "STRING", mode = "REQUIRED" },
        { name = "quantidade", type = "INT64", mode = "REQUIRED" },
      ]
    },
  ])
}
```

A coluna `itens` é uma **lista dentro da linha**. No banco comum seria outra tabela. Aqui, guardar junto evita um `JOIN` caro.

## Perguntar

```sql
-- os dez produtos mais vendidos do mês, por estado
SELECT
  p.estado,
  item.produto,
  SUM(item.quantidade) AS unidades
FROM `loja-prod.vendas.pedidos` AS p, UNNEST(p.itens) AS item
WHERE p.criado_em >= TIMESTAMP '2026-12-01'
  AND p.criado_em < TIMESTAMP '2027-01-01'
GROUP BY p.estado, item.produto
QUALIFY ROW_NUMBER() OVER (PARTITION BY p.estado ORDER BY unidades DESC) <= 10
ORDER BY p.estado, unidades DESC;
```

`UNNEST` abre a lista: cada item vira uma linha.

```bash
# quanto vai ler? não custa nada perguntar
bq query --location=southamerica-east1 --use_legacy_sql=false --dry_run \
  'SELECT estado, SUM(total) FROM vendas.pedidos WHERE criado_em >= "2026-12-01" GROUP BY estado'
```

## Pôr dados dentro

| Jeito | Bom para |
| --- | --- |
| **Carga** de arquivos do Cloud Storage | Muitos dados de uma vez. A carga é de graça |
| **Storage Write API** | Linha a linha, em segundos |
| Assinatura do Pub/Sub direto no BigQuery | Eventos, sem escrever código |
| [Datastream](/conceitos/datastream-e-dataform) | Copiar um banco em uso, sem parar |
| Consulta direta em arquivos | Olhar sem importar |

> [!sim] Apagou sem querer?
>
> Nos últimos sete dias dá para perguntar ao passado: `FROM vendas.pedidos FOR SYSTEM_TIME AS OF TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 1 HOUR)`.

> [!dominio]
>
> Uma consulta só junta tabelas da **mesma localização**. Decida cedo: dados pessoais de brasileiros pedem São Paulo, e tudo o que se cruza com eles também fica lá. A multirregião `US` é mais barata, mas copiar um armazém inteiro de lugar, depois de dois anos, é um projeto.
