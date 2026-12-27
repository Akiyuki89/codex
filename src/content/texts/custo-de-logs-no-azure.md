> [!definicao]
>
> No Log Analytics, o custo vem sobretudo da **ingestão**: cada GB que entra. Guardar e consultar pesam menos. Controlar é decidir **o que entra** e **em qual plano**.

> [!analogia] Mudança por quilo
>
> A transportadora cobra pelo peso. Antes de negociar o preço, veja **o que está nas caixas**. Quase sempre há uma cheia de jornal velho.

```animacao
caixa-de-jornal
```

## Quem está pesando?

```kql quem-pesa.kql
Usage
| where TimeGenerated > ago(30d) and IsBillable
| summarize GB = round(sum(Quantity) / 1000, 1) by DataType
| order by GB desc
```

Na Brazil South (dez. 2026), cada GB no plano Analytics custa **US$ 4,60**, com 5 GB grátis por mês. Dez GB por dia dão perto de **US$ 1.360 por mês**.

E, dentro da maior tabela, quem?

```kql quem-dentro.kql
AppTraces
| where TimeGenerated > ago(1d)
| summarize MB = round(sum(_BilledSize) / 1e6, 1), linhas = count() by AppRoleName, SeverityLevel
| order by MB desc
```

## Os quatro botões

| Botão | Efeito |
| --- | --- |
| **1. Não gerar** | Log de *debug* desligado em produção |
| **2. Filtrar na entrada** | [DCR](/conceitos/coleta-no-azure-monitor) joga fora o ruído |
| **3. Mudar o plano** da tabela | Mesmo dado, preço menor |
| **4. Desconto por volume** | A partir de 100 GB por dia |

## Os planos

| | Analytics | Basic | Auxiliary |
| --- | --- | --- | --- |
| Para | Alertas e painéis | Investigar de vez em quando | Guardar por obrigação |
| Entrada | Preço cheio | Bem menor | Mínimo |
| Consultar | Incluído | **Paga por GB lido** | Paga, e é mais lento |
| Tempo incluído | 31 dias | 30 dias | 30 dias |

```hcl tabela.tf
resource "azurerm_log_analytics_workspace_table" "conteineres" {
  workspace_id            = azurerm_log_analytics_workspace.loja.id
  name                    = "ContainerLogV2"
  plan                    = "Basic"
  total_retention_in_days = 180
}
```

Depois do período incluído, o dado pode ficar em **retenção longa** por até 12 anos, a uma fração do preço. Para lê-lo, você faz uma busca à parte.

> [!atencao] O teto diário cega
>
> `daily_quota_gb` para de gravar ao atingir o limite. Isso acontece **no dia do incidente**, quando os logs explodem. Use um valor alto, só contra acidentes, com um alerta em **80%**.

> [!sim] A pergunta antes de cada log
>
> *"Que decisão eu tomo com isto?"* Sem resposta, não registre. Uma linha com seis campos úteis vale mais que seis linhas soltas.
