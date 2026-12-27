> [!definicao]
>
> Um **log** é a linha que o programa escreve quando algo acontece: “14h03, pedido 812, erro ao falar com o banco”. É o que você lê para entender **o que houve**, depois que o gráfico mostrou **que houve** algo.

> [!analogia] O diário de bordo do barco
>
> O capitão anota cada fato com a hora: vento, rota, motor falhou. Quando o barco chega atrasado, ninguém discute de memória: **abre-se o diário**. Se o diário é apagado a cada viagem, ele não serve. Se anotar a senha do cofre, serve a quem não devia.

```animacao
diario-de-bordo-digitalocean
```

## Onde olhar

| Serviço | Comando | Some quando |
| --- | --- | --- |
| Droplet | `journalctl -u quiosque -n 100` | O disco é apagado |
| [App Platform](/conceitos/logs-e-saude-no-app-platform) | `doctl apps logs` | O contêiner é trocado |
| [Functions](/conceitos/digitalocean-functions) | `doctl serverless activations logs` | Passam alguns dias |
| [DOKS](/conceitos/doks) | `kubectl logs` | O pod é apagado |
| [Bancos](/conceitos/bancos-gerenciados-da-digitalocean) | Aba **Logs** do painel | A janela é curta |

```bash
doctl apps logs ID_DO_APP api --type run --follow
kubectl logs deployment/api --since=15m
```

## Guardar no Insights

Ligue a coleta em **Insights**, **Settings**, **Data Ingestion**, ou ao criar o recurso. Pelo terminal:

```bash
doctl insights resource list
doctl insights resource update URN_DO_RECURSO --region nyc3 --logs=true
```

A **URN** é o nome completo do recurso, como `do:droplet:12345`. O primeiro comando a mostra. Depois, procure:

```bash
doctl insights logs search --region nyc3 \
  --from 1h --text timeout --order-by timestamp:desc
```

São 30 dias de guarda. Os primeiros 5 GB do mês, somando todos os recursos do time, não custam nada; depois, US$ 0,50 por GB (27/12/2026).

## Mandar para outro lugar

Três caminhos:

- **OpenSearch**: o App Platform, os bancos e o DOKS sabem [enviar direto](/conceitos/opensearch-na-digitalocean).
- **Serviços de fora**, como o Datadog: o App Platform aceita na [app spec](/conceitos/app-spec).
- **Qualquer destino OpenTelemetry**, a partir do Insights:

```hcl exportar-logs.tf
resource "digitalocean_insights_log_export_destination" "fora" {
  name     = "observabilidade"
  endpoint = "https://otlp.example.com"

  header {
    name   = "Authorization"
    value  = var.cabecalho_otlp
    secret = true
  }
}

variable "cabecalho_otlp" {
  type      = string
  sensitive = true
}
```

Depois, uma `digitalocean_insights_log_export_policy` diz quais recursos, de qual região, vão para esse destino.

## Escrever bons logs

```json linha.json
{
  "hora": "2026-12-27T14:03:11Z",
  "nivel": "error",
  "rota": "/pedidos",
  "pedido": 812,
  "correlacao": "a1b2c3",
  "mensagem": "tempo esgotado ao falar com o banco"
}
```

Uma linha em JSON por fato, com nível e um **código de correlação** que acompanha o pedido por todos os serviços. Assim você filtra em vez de ler. Veja [logs estruturados](/conceitos/logs-estruturados).

> [!nao] Segredo no registro
>
> O Insights não apaga nem mascara nada. Não escreva senha, token, cartão nem CPF. Se escapou, troque o segredo: apagar a linha não basta.

> [!atencao] O log que enche o disco
>
> Em um Droplet, um programa falante lota o disco em dias. O journald e o logrotate limitam o tamanho; confira se o seu serviço passa por um deles.
