> [!definicao]
>
> Uma **política** é uma regra escrita em XML que o gateway executa em cada chamada: validar o token, limitar, guardar em cache, trocar um cabeçalho.

> [!analogia] Esteira de aeroporto
>
> A mala passa por **estações**: etiqueta, balança, raio X. Cada uma olha **uma coisa** e pode mandar parar. Na volta, há outra esteira.

```animacao
esteira-de-politicas
```

## Os quatro momentos

```fluxo
inbound: antes de sair para o serviço
backend: a chamada ao serviço
outbound: a resposta voltando
on-error: algo falhou em qualquer ponto
```

## Um conjunto realista

```xml politica.xml
<policies>
  <inbound>
    <base />
    <!-- 1. o token é verdadeiro e é para nós? -->
    <validate-azure-ad-token tenant-id="{{tenant}}" output-token-variable-name="jwt">
      <audiences>
        <audience>api://loja-pedidos</audience>
      </audiences>
    </validate-azure-ad-token>
    <!-- 2. no máximo 60 por minuto, por aplicativo -->
    <rate-limit-by-key calls="60" renewal-period="60"
      counter-key="@(((Jwt)context.Variables["jwt"]).Claims.GetValueOrDefault("azp", "desconhecido"))"
      retry-after-header-name="Retry-After" />
    <!-- 3. o serviço reconhece o gateway pela identidade dele -->
    <authentication-managed-identity resource="api://loja-interna" />
  </inbound>
  <backend>
    <retry condition="@(context.Response.StatusCode == 503)" count="2" interval="1" first-fast-retry="true">
      <forward-request timeout="20" buffer-request-body="true" />
    </retry>
  </backend>
  <outbound>
    <base />
    <set-header name="X-Powered-By" exists-action="delete" />
  </outbound>
  <on-error>
    <base />
  </on-error>
</policies>
```

```hcl politica.tf
resource "azurerm_api_management_api_policy" "pedidos" {
  api_name            = azurerm_api_management_api.pedidos.name
  api_management_name = azurerm_api_management.loja.name
  resource_group_name = azurerm_resource_group.loja.name
  xml_content         = file("${path.module}/politica.xml")
}
```

O `{{tenant}}` é um **named value**: uma variável do APIM, que pode apontar para o Key Vault.

> [!atencao] O que faz o base
>
> `<base />` traz as regras dos níveis acima (global e produto). **Apagou essa linha? As regras de cima param de valer**, inclusive as de segurança.

## Limite por minuto ou por mês

| | `rate-limit` | `quota` |
| --- | --- | --- |
| Protege | O **serviço** de uma rajada | O **contrato** |
| Janela | Segundos a minutos | Dias ou meses |
| Resposta ao passar | `429` | `403` |

## Para modelos de IA

Chamadas de IA custam por **token**, e não por requisição. Existem políticas próprias:

- **`llm-token-limit`**: limita os tokens por minuto de cada consumidor.
- **`llm-semantic-cache-lookup`**: responde do cache a perguntas **parecidas**.
- **`llm-emit-token-usage-metric`**: mostra quem gasta quanto.

> [!dominio]
>
> O contador de `rate-limit` é **aproximado** quando há várias unidades ou regiões: cada uma conta um pouco por conta própria. Trate-o como proteção, e não como cobrança exata. E `retry` só é seguro em operações que podem **repetir** sem estrago.

> [!nao] Regra de negócio em XML
>
> Calcular desconto em uma política é criar um lugar onde ninguém procura, sem testes. No gateway ficam só regras de **tráfego**: quem, quanto e para onde.
