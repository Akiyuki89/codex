> [!definicao]
>
> O **OpenSearch** é um banco feito para **procurar em texto**. Ele acha “agua de cocô” quando a pessoa queria “água de coco” e põe o mais relevante no topo. Também guarda milhões de linhas de **registro** e deixa você filtrar em segundos. Ele nasceu do código do Elasticsearch.

> [!analogia] O índice no fim do livro
>
> Para achar “maré” em um livro de 600 páginas, você não lê as 600. Vai ao **índice** e vê: páginas 12, 88 e 301. Alguém fez esse índice antes. O OpenSearch faz isso com cada palavra de cada texto. Se o livro mudar, o índice precisa ser refeito naquele ponto.

```animacao
indice-do-livro-digitalocean
```

## Dois usos

| Uso | Exemplo |
| --- | --- |
| **Busca** no produto | A caixa de pesquisa da loja |
| **Registros** | “Todos os erros da API entre 14h e 15h” |

Para uma busca pequena, o `LIKE` ou a busca de texto do [PostgreSQL](/conceitos/postgresql-na-digitalocean) basta. OpenSearch entra quando a busca é parte importante do produto ou quando há registros demais.

## Criar

```bash
doctl databases options slugs --engine opensearch
doctl databases create quiosque-logs --engine opensearch \
  --region nyc3 --size db-s-1vcpu-2gb --num-nodes 1 --wait
```

A partir de US$ 19 por mês, e US$ 0,21 por GiB de disco a mais (27/12/2026). Você recebe também o **OpenSearch Dashboards**, uma tela para pesquisar e fazer gráficos.

## Guardar e procurar

```bash
curl -u "doadmin:$SENHA" -X PUT "$OPENSEARCH_URL/produtos/_doc/1" \
  -H "Content-Type: application/json" \
  -d '{"nome": "Água de coco", "preco": 8}'
```

```json busca.json
{
  "query": {
    "match": {
      "nome": { "query": "agua de coko", "fuzziness": "AUTO" }
    }
  }
}
```

`fuzziness` é a tolerância a letras trocadas.

## Receber registros

```hcl registros.tf
resource "digitalocean_database_logsink_opensearch" "banco" {
  cluster_id     = digitalocean_database_cluster.banco.id
  name           = "banco-para-opensearch"
  endpoint       = var.opensearch_url
  index_prefix   = "banco"
  index_days_max = 7
}

variable "opensearch_url" {
  type      = string
  sensitive = true
}
```

`index_days_max = 7` apaga o que passou de sete dias. Registro cresce sem parar, e o disco cheio trava o cluster.

## Fontes confiáveis e registros

Se a lista de [fontes confiáveis](/conceitos/conectar-ao-banco-na-digitalocean) do OpenSearch estiver ligada, o encaminhamento de registros do App Platform e do DOKS **não** funciona (27/12/2026). É uma escolha entre fechar a porta e receber deles. Se deixar aberta, use uma senha forte e troque-a de tempos em tempos.

> [!sim] Refaça quando quiser
>
> Guarde o dado no banco e copie para o OpenSearch. Se o índice estragar, basta criar outro a partir do banco.

> [!nao] Fonte única da verdade
>
> Ele aceita gravação, mas não tem as garantias de um banco de pedidos. Estoque e pagamento não moram ali.

> [!atencao] Só o usuário doadmin
>
> Hoje não há gestão de usuários pelo serviço: todos usam o mesmo acesso. Não distribua essa senha ao time inteiro. Ponha a busca atrás da sua API.
