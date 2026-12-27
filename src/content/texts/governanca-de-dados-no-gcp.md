> [!definicao]
>
> **Governança de dados** é saber **o que** existe, **de onde** veio, **se está certo** e **quem** pode ver. No Google Cloud, a peça central é o **Knowledge Catalog**, que até há pouco se chamava **Dataplex**.

> [!analogia] O supermercado sem etiquetas
>
> Latas iguais, sem rótulo. Qual é tomate? Qual venceu? Com **rótulo**, **validade**, **origem** e um **responsável pela prateleira**, qualquer um acha o que precisa e confia no que leva.

```animacao
lata-sem-rotulo
```

## As quatro perguntas

| Pergunta | Quem responde |
| --- | --- |
| Que tabela tem a receita oficial? | **Catálogo**: busca, descrição e dono |
| De onde veio este número? | **Linhagem**: o mapa de tabela em tabela |
| Dá para confiar? | **Qualidade**: regras que rodam todo dia |
| Quem pode ver? | IAM, linha e coluna, como em [segurança no BigQuery](/conceitos/seguranca-no-bigquery) |

## Regras que rodam sozinhas

```hcl qualidade.tf
resource "google_dataplex_datascan" "pedidos" {
  data_scan_id = "qualidade-pedidos"
  display_name = "Qualidade dos pedidos"
  location     = "southamerica-east1"

  data {
    resource = "//bigquery.googleapis.com/projects/loja-prod/datasets/vendas/tables/pedidos"
  }

  execution_spec {
    field = "criado_em" # só o que chegou desde a última vez
    trigger {
      schedule {
        cron = "TZ=America/Sao_Paulo 0 6 * * *"
      }
    }
  }

  data_quality_spec {
    rules {
      name      = "id-unico"
      column    = "id"
      dimension = "UNIQUENESS"
      uniqueness_expectation {}
    }
    rules {
      name      = "estado-valido"
      column    = "estado"
      dimension = "VALIDITY"
      threshold = 0.99 # até 1% pode falhar
      regex_expectation {
        regex = "^[A-Z]{2}$"
      }
    }
    rules {
      name      = "chegou-pedido-ontem"
      dimension = "COMPLETENESS"
      table_condition_expectation {
        sql_expression = "COUNT(*) > 100"
      }
    }

    post_scan_actions {
      notification_report {
        recipients {
          emails = ["dados@loja.example"]
        }
        score_threshold_trigger {
          score_threshold = 95
        }
      }
    }
  }
}
```

## Lago, armazém e a casa no lago

| Nome | É | Ponto fraco |
| --- | --- | --- |
| **Data lake** | Arquivos de todo tipo no Cloud Storage. Barato | Vira pântano sem dono |
| **Data warehouse** | Tabelas no BigQuery, prontas para SQL | Um motor só |
| **Lakehouse** | Tabelas em formato aberto, como o **Iceberg**, em arquivos seus | Mais peças para cuidar |

Com o formato aberto, o **mesmo dado** é lido pelo BigQuery, pelo Spark e por outras ferramentas, sem cópia. O **BigLake** aplica as permissões de linha e coluna também a esses arquivos.

> [!atencao] Precisa de formato aberto?
>
> Se só o BigQuery vai ler, a tabela normal é mais simples e mais rápida. O Iceberg vale quando **mais de um motor** usa os mesmos dados, ou quando a empresa não quer ficar presa.

> [!nao] Documentar tudo de uma vez
>
> Descrever 4.000 tabelas é um projeto que ninguém termina. Comece pelas **vinte mais consultadas**. O `INFORMATION_SCHEMA` diz quais são. O resto, muitas vezes, pode ser apagado.

> [!dominio]
>
> Ferramenta não cria responsável. Cada tabela importante precisa de um **time dono**, e "dono" quer dizer: é ele quem acorda quando a regra de qualidade falha. Sem isso, o catálogo é um museu bem iluminado de dados errados.
