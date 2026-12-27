> [!definicao]
>
> O BigQuery cobra duas coisas: **guardar** e **consultar**. Para consultar, há dois modelos: pelos **bytes lidos** ou pela **capacidade** alugada, medida em **slots**.

> [!analogia] Comida por quilo ou cozinha alugada
>
> **Por quilo**: come pouco, paga pouco. Mas um convidado que enche dez pratos **assusta**. **Cozinha alugada**: o preço é pelo tempo de fogão. Cozinhe quanto quiser, e a fila é que cresce.

```animacao
por-quilo-ou-cozinha
```

## Os dois modelos

| | Sob demanda | Capacidade |
| --- | --- | --- |
| Paga | Por TiB lido, a partir de US$ 6,25 | Por **slot-hora**, enquanto usa |
| De graça | O primeiro TiB do mês | Nada |
| Susto possível | Uma consulta de R$ 500 | Consulta mais lenta, na fila |
| Comece aqui se | O uso é pequeno ou irregular | A conta sob demanda já é alta e constante |

Um **slot** é um ajudante: uma fatia de processador e memória. Sob demanda, um projeto usa até cerca de 2.000 deles.

```hcl capacidade.tf
resource "google_bigquery_reservation" "relatorios" {
  name          = "relatorios"
  location      = "southamerica-east1"
  edition       = "STANDARD"
  slot_capacity = 0 # nada fixo

  autoscale {
    max_slots = 200 # sobe até aqui e desce
  }
}

resource "google_bigquery_reservation_assignment" "relatorios" {
  assignee    = "projects/loja-prod"
  job_type    = "QUERY"
  reservation = google_bigquery_reservation.relatorios.id
}
```

> [!atencao] Um minuto de cada vez
>
> Por padrão, cada subida de slots é cobrada por no mínimo **um minuto**. Um painel que dispara uma consulta de dois segundos a cada meio minuto paga o tempo todo. Agrupe, use cache, ou ligue a escala **fluida** da reserva, que cobra por segundo.

## Três travas antes do susto

```sql
-- 1. quanto cada pessoa gastou, em uma semana
SELECT
  user_email,
  COUNT(*) AS consultas,
  ROUND(SUM(total_bytes_billed) / POW(1024, 4), 2) AS tib
FROM `region-southamerica-east1`.INFORMATION_SCHEMA.JOBS_BY_PROJECT
WHERE creation_time > TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 7 DAY)
  AND job_type = 'QUERY'
GROUP BY user_email
ORDER BY tib DESC;
```

```bash
# 2. esta consulta não pode passar de 10 GiB. Se passar, nem começa
bq query --use_legacy_sql=false --maximum_bytes_billed=10737418240 \
  'SELECT estado, SUM(total) FROM vendas.pedidos WHERE criado_em >= "2026-12-01" GROUP BY estado'
```

A terceira é a **cota diária**, por projeto e por usuário, na página de cotas. Ao chegar nela, as consultas param até o dia seguinte. É um limite de verdade, ao contrário do orçamento, que só avisa.

## Guardar

- Uma partição sem mudanças por **90 dias** passa a custar cerca da **metade**. Nada muda na velocidade.
- A cobrança pode ser pelo tamanho **lógico** ou pelo **físico**, comprimido. O físico conta também a viagem no tempo. Compare antes de trocar, em `INFORMATION_SCHEMA.TABLE_STORAGE`.
- A mesma consulta, repetida em 24 horas e com a tabela igual, sai do **cache**, de graça.

> [!nao] Painel com tabela gigante por trás
>
> Vinte gráficos, dez pessoas, atualização a cada minuto: **200 consultas** por minuto. Aponte o painel para uma visão materializada ou uma tabela resumida.

> [!dominio]
>
> Ponha *labels* nas consultas de cada sistema, com `--label=sistema:painel`. Elas aparecem em `INFORMATION_SCHEMA` e na fatura. Sem isso, a conta diz só "a conta de serviço do painel gastou 40 TiB", e ninguém sabe qual dos doze painéis foi.
