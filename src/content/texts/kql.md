> [!definicao]
>
> **KQL** é a linguagem de consulta do Log Analytics, do Sentinel e do Azure Data Explorer. Você começa pela **tabela** e vai passando o resultado por **etapas**, separadas por `|`.

> [!analogia] Linha de montagem
>
> A tabela entra na esteira. A primeira estação **joga fora** o que não serve, a segunda **agrupa**, a terceira **ordena**. Cada uma vê só o que a anterior deixou passar.

```animacao
esteira-de-dados
```

## A primeira consulta

```kql erros-por-rota.kql
AppRequests
| where TimeGenerated > ago(1h)
| where Success == false
| summarize falhas = count() by Name
| top 10 by falhas
```

Em voz alta: *das requisições, da última hora, só as que falharam, conte por rota, e me dê as dez piores.*

## Para quem vem do SQL

| SQL | KQL |
| --- | --- |
| `SELECT a, b` | `project a, b` |
| `WHERE` | `where` |
| `GROUP BY` com `COUNT` | `summarize count() by` |
| `ORDER BY ... LIMIT 10` | `top 10 by` |
| Coluna calculada | `extend` |
| Subconsulta | `let` |

## As dez que resolvem quase tudo

**Lentidão ao longo do dia:**

```kql lentidao.kql
AppRequests
| where TimeGenerated > ago(24h)
| summarize p50 = percentile(DurationMs, 50), p95 = percentile(DurationMs, 95) by bin(TimeGenerated, 5m)
| render timechart
```

**Taxa de erro por versão:**

```kql por-versao.kql
AppRequests
| where TimeGenerated > ago(6h)
| summarize total = count(), falhas = countif(Success == false) by AppVersion
| extend taxa = round(100.0 * falhas / total, 2)
| order by taxa desc
```

**Tudo sobre uma requisição, na ordem:**

```kql uma-requisicao.kql
union AppRequests, AppDependencies, AppTraces, AppExceptions
| where TimeGenerated > ago(1d)
| where OperationId == "4bf92f3577b34da6a3ce929d0e0e4736"
| project TimeGenerated, Type, Name, DurationMs, Message, ExceptionType
| order by TimeGenerated asc
```

**Juntar duas tabelas:**

```kql juntar.kql
let lentas = AppRequests
    | where TimeGenerated > ago(1h) and DurationMs > 3000
    | project OperationId, Rota = Name, Total = DurationMs;
AppDependencies
| where TimeGenerated > ago(1h)
| join kind=inner lentas on OperationId
| summarize vezes = count(), media = avg(DurationMs) by Rota, Target
| order by media desc
```

Ponha a tabela **menor** à esquerda do `join`.

**Campo dentro de um JSON:**

```kql json.kql
AppTraces
| where TimeGenerated > ago(1h)
| extend cliente = tostring(Properties.clienteId)
| summarize count() by cliente
```

## Rápida ou lenta

| Em vez de | Use | Porque |
| --- | --- | --- |
| Filtrar o tempo no fim | `where TimeGenerated` **primeiro** | Lê menos dados |
| `contains "erro"` | `has "erro"` | `has` usa o índice de palavras |
| `=~` | `==` | Ignorar maiúsculas custa mais |
| `search "991"` | A tabela certa | `search` varre **tudo** |

> [!atencao] Percentil médio não existe
>
> Tirar a média de vários `p95` dá um número sem sentido. Calcule o percentil **sobre os dados**, no intervalo que você quer mostrar.

> [!sim] Aprender jogando
>
> A Microsoft mantém um ambiente de demonstração com dados prontos, em `aka.ms/LADemo`, e o jogo *Kusto Detective Agency*, em que cada caso é uma consulta.
