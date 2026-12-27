> [!definicao]
>
> Uma **revisão** é uma foto do app em uma versão. Você pode manter várias no ar e dividir o tráfego entre elas.

> [!analogia] Prato novo no cardápio
>
> O restaurante não troca o cardápio inteiro de uma vez. Serve o prato novo para **uma mesa em cada dez**. Gostaram? Aumenta. Devolveram? Volta o antigo, que **ainda está na cozinha**.

```animacao
prato-novo
```

## Dividir o tráfego

```hcl trafego.tf
resource "azurerm_container_app" "api" {
  # ...
  revision_mode = "Multiple"

  ingress {
    external_enabled = true
    target_port      = 3000

    traffic_weight {
      revision_suffix = "v1-4-0"
      percentage      = 90
    }

    traffic_weight {
      revision_suffix = "v1-5-0"
      label           = "novo"
      percentage      = 10
    }
  }

  template {
    revision_suffix = "v1-5-0"
    # ...
  }
}
```

O `label` dá um endereço só daquela versão, para você testar **antes** de mandar clientes.

Voltar tudo:

```bash
az containerapp ingress traffic set --name ca-api --resource-group rg-loja-prod \
  --revision-weight ca-api--v1-4-0=100
```

> [!atencao] Mudar só o segredo não reinicia
>
> Trocar o valor de um segredo **não** cria revisão. Os contêineres continuam com o antigo até uma revisão nova ou um `az containerapp revision restart`.

## Quando escalar

| Gatilho | Exemplo |
| --- | --- |
| **HTTP** | Uma réplica para cada 50 requisições simultâneas |
| **TCP** | Conexões abertas |
| **Eventos (KEDA)** | Uma réplica para cada 20 mensagens na fila |
| **CPU e memória** | Funcionam, mas **não** chegam a zero |

```hcl escala-por-fila.tf
custom_scale_rule {
  name             = "fila-pedidos"
  custom_rule_type = "azure-servicebus"
  identity_id      = azurerm_user_assigned_identity.app.id

  metadata = {
    namespace    = "sb-loja-prod"
    queueName    = "pedidos"
    messageCount = "20"
  }
}
```

Sem você definir, o padrão é de **0 a 10** réplicas.

## Zero ou um?

```ramos
Quem espera pelo primeiro pedido do dia?
Uma pessoa, em uma loja -> Mínimo 1 ou mais
Uma fila, que não reclama -> Mínimo 0
Produção que não pode cair -> Mínimo 3, com redundância de zona
```

O primeiro pedido depois do zero espera a imagem baixar e a aplicação ligar: de alguns segundos a dezenas deles (*cold start*). Imagem pequena ajuda.

> [!nao] Consumidor sem regra de escala
>
> Um app que só lê fila, sem HTTP e **sem** regra de evento, vai a zero e **nunca mais acorda**: nada avisa que chegou mensagem. Dê a ele uma regra KEDA ou `min_replicas = 1`.
