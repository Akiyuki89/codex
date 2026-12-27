> [!definicao]
>
> Os **VPC Flow Logs** gravam um resumo das conexões que passam pela rede: quem falou com quem, em qual porta, por quanto tempo e quantos bytes.

> [!analogia] A conta detalhada do telefone
>
> Ela mostra **para quem** você ligou, a que horas e por quantos minutos. Não mostra **o que** foi dito. É o suficiente para notar que alguém ligou 400 vezes para o exterior de madrugada.

```animacao
conta-de-telefone-da-rede
```

## Ligar

```hcl fluxo.tf
resource "google_compute_subnetwork" "dados" {
  name                     = "loja-dados"
  region                   = "southamerica-east1"
  network                  = google_compute_network.loja.id
  ip_cidr_range            = "10.10.64.0/24"
  private_ip_google_access = true

  log_config {
    aggregation_interval = "INTERVAL_5_MIN"
    flow_sampling        = 0.5
    metadata             = "INCLUDE_ALL_METADATA"
  }
}
```

## Os três botões do custo

| Botão | O que faz | Para gastar menos |
| --- | --- | --- |
| `aggregation_interval` | Junta os pacotes de quantos segundos em uma linha | Aumente: 5 minutos em vez de 5 segundos |
| `flow_sampling` | Que fração das linhas é guardada | Diminua: `0.1` ainda mostra tendências |
| `metadata` | Quais detalhes acompanham | Só os campos que você usa |

Um intervalo de 5 segundos em uma rede movimentada pode custar mais que as próprias VMs.

## Perguntas que ele responde

```sql fluxos.sql
-- quem mais manda dados para fora, no último dia (com os registros no BigQuery)
SELECT
  jsonPayload.connection.src_ip AS origem,
  jsonPayload.connection.dest_ip AS destino,
  ROUND(SUM(CAST(jsonPayload.bytes_sent AS INT64)) / POW(1024, 3), 2) AS gib
FROM `loja-logs.rede.compute_googleapis_com_vpc_flows_*`
WHERE timestamp > TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 1 DAY)
GROUP BY origem, destino
ORDER BY gib DESC
LIMIT 20
```

- Que máquina está mandando tanto dado para fora?
- Alguém fala com o banco sem ser a aplicação?
- Quanto tráfego cruza zonas, que é cobrado?

> [!atencao] Ausência não é prova
>
> Como há amostragem, uma conexão pequena pode não aparecer. Para saber se algo **foi bloqueado**, ligue o registro na regra de firewall, com `enable_logging`. Para testar um caminho agora, use o Connectivity Tests, em [a rede que não fala](/conceitos/rede-que-nao-fala-no-gcp).

> [!sim] Ligue onde importa
>
> Sub-rede do banco e das aplicações expostas: sim. Rede de laboratório: não.
