> [!definicao]
>
> Um ataque **DDoS** usa milhares de máquinas para **entupir** o seu serviço. O **Azure DDoS Protection** detecta o entupimento e filtra o lixo antes de ele chegar.

> [!analogia] Trote na pizzaria
>
> Mil pessoas ligam ao mesmo tempo só para ocupar a linha, e quem quer pizza não consegue. A proteção é uma central telefônica enorme, que reconhece o trote e **só repassa quem quer pizza**.

## O que você já tem e o que pode comprar

| | Infraestrutura (grátis) | IP Protection | Network Protection |
| --- | --- | --- | --- |
| Cobre | A plataforma toda | **Um** IP público | Até 100 IPs de uma vez |
| Ajustado ao seu tráfego | Não | Sim | Sim |
| Métricas, alertas e relatórios | Não | Sim | Sim |
| Time de resposta da Microsoft | Não | Não | Sim |
| Crédito pelo aumento de custo no ataque | Não | Não | Sim |
| Preço (dez. 2026) | — | Cerca de US$ 199 por mês, por IP | Cerca de US$ 2.944 por mês |

```ramos
Quantos IPs públicos importantes você tem?
Nenhum, tudo atrás do Front Door -> A borda já absorve
Um a quinze -> IP Protection em cada um
Muitos, ou exigência de contrato -> Network Protection
```

```hcl ddos.tf
resource "azurerm_public_ip" "entrada" {
  name                 = "pip-entrada"
  resource_group_name  = azurerm_resource_group.loja.name
  location             = azurerm_resource_group.loja.location
  allocation_method    = "Static"
  sku                  = "Standard"
  zones                = ["1", "2", "3"]
  ddos_protection_mode = "Enabled" # IP Protection neste endereço
}
```

## Ela não vê tudo

| Ataque | Camada | Quem defende |
| --- | --- | --- |
| Enxurrada de pacotes UDP ou SYN | 3 e 4 | DDoS Protection |
| Um milhão de `GET /busca` | 7 | [WAF](/conceitos/waf-no-azure) com limite por IP |
| Poucas consultas caríssimas | 7 | O seu código: limites, cache e paginação |

> [!sim] Esconda a origem
>
> Se o site está atrás do Front Door, mas a VM **também** tem IP público, o atacante ignora o Front Door e bate direto nela. Feche a origem para aceitar **só** o Front Door.

> [!atencao] O ataque à carteira
>
> Com escala automática, um ataque pode não derrubar nada e ainda assim gerar uma **conta enorme**. Defina um **máximo** de instâncias e um alerta de custo.
