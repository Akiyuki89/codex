> [!definicao]
>
> O **Application Insights** é a parte do Azure Monitor que olha a **sua aplicação**: cada requisição, cada chamada a banco ou API, cada exceção, ligadas entre si.

> [!analogia] Rastreio de encomenda
>
> Você não quer saber só que *"atrasou"*. Quer ver: saiu às 9h, chegou ao centro às 10h, **ficou parada quatro horas ali**. O *trace* é esse rastreio, para **um** pedido.

```animacao
rastreio-da-encomenda-azure
```

## Ligar em Node.js

```hcl insights.tf
resource "azurerm_application_insights" "loja" {
  name                         = "appi-loja"
  resource_group_name          = azurerm_resource_group.loja.name
  location                     = azurerm_resource_group.loja.location
  workspace_id                 = azurerm_log_analytics_workspace.loja.id
  application_type             = "web"
  local_authentication_enabled = true
}

output "conexao" {
  value     = azurerm_application_insights.loja.connection_string
  sensitive = true
}
```

```ts telemetria.ts
// carregue antes de tudo: node --import ./telemetria.js servidor.js
import { useMicrosoftOpenTelemetry } from "@microsoft/opentelemetry";

useMicrosoftOpenTelemetry({
  azureMonitor: {
    azureMonitorExporterOptions: {
      connectionString: process.env.APPLICATIONINSIGHTS_CONNECTION_STRING,
    },
  },
});
```

Pronto: HTTP, bancos e filas conhecidos já aparecem. Por baixo é [OpenTelemetry](/conceitos/o-que-e-opentelemetry), então as ideias de *span*, atributo e contexto são as mesmas.

> [!atencao] Pacote antigo
>
> O pacote `applicationinsights` e o `@azure/monitor-opentelemetry` ainda aparecem em tutoriais. O caminho indicado hoje para Node.js é o `@microsoft/opentelemetry`.

## Acrescentar o que só você sabe

```ts pedido.ts
import { SpanStatusCode, trace } from "@opentelemetry/api";

const tracer = trace.getTracer("loja");

export async function fecharPedido(pedido: { id: string; itens: unknown[] }, cobrar: () => Promise<void>) {
  return tracer.startActiveSpan("fechar pedido", async (span) => {
    span.setAttributes({ "loja.pedido.id": pedido.id, "loja.pedido.itens": pedido.itens.length });
    try {
      await cobrar();
    } catch (erro) {
      span.recordException(erro as Error);
      span.setStatus({ code: SpanStatusCode.ERROR });
      throw erro;
    } finally {
      span.end();
    }
  });
}
```

## Onde olhar primeiro

| Tela | Responde |
| --- | --- |
| **Application map** | Qual ligação está vermelha? |
| **Failures** | Qual exceção mais acontece, e em qual rota? |
| **Performance** | Qual rota é lenta, e em que parte? |
| **Transaction search** | O que houve com **este** pedido? |

## Alguém bate na porta por você

```hcl teste.tf
resource "azurerm_application_insights_standard_web_test" "site" {
  name                    = "site-no-ar"
  resource_group_name     = azurerm_resource_group.loja.name
  location                = azurerm_resource_group.loja.location
  application_insights_id = azurerm_application_insights.loja.id
  geo_locations           = ["latam-br-gru-edge", "us-va-ash-azr", "emea-nl-ams-azr", "us-tx-sn1-azr", "emea-gb-db3-azr"]
  enabled                 = true
  frequency               = 300
  retry_enabled           = true

  request {
    url = "https://www.loja.example/saude"
  }

  validation_rules {
    expected_status_code        = 200
    ssl_check_enabled           = true
    ssl_cert_remaining_lifetime = 14 # avisa se o certificado vence em 14 dias
  }
}
```

> [!nao] CPF no atributo
>
> Tudo que você põe em um *span* fica guardado e visível para o time inteiro. Use IDs internos, e nunca documento, e-mail ou token.

> [!atencao] "O pedido não aparece"
>
> A **amostragem** pode tê-lo descartado: há versões que guardam por padrão cerca de cinco traces por segundo. Guarde **100% dos erros** e uma fração do resto, e escreva essa fração em algum lugar.
