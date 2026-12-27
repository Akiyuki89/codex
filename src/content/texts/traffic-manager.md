> [!definicao]
>
> O **Traffic Manager** escolhe para qual região mandar o usuário respondendo à **consulta de DNS** com o endereço mais adequado.

> [!analogia] Quem dá informação na rua
>
> Você pergunta *"onde tem um posto?"*, e a pessoa responde *"o da esquina fechou, vá ao da avenida"*. Ela **indica**, mas não leva você. Se o posto fechar enquanto você está a caminho, ela não tem como avisar.

```animacao
informacao-na-rua
```

## Os seis métodos

| Método | Responde com | Uso |
| --- | --- | --- |
| **Priority** | O primeiro saudável da lista | Reserva em outra região |
| **Weighted** | Sorteio com pesos | Mandar 5% para a versão nova |
| **Performance** | O de menor latência | Usuários no mundo todo |
| **Geographic** | O da região do usuário | Exigência legal |
| **MultiValue** | Vários IPs saudáveis | O cliente tenta outro sozinho |
| **Subnet** | Conforme o IP de origem | Rede da empresa vê outra versão |

## Criar

```hcl traffic-manager.tf
resource "azurerm_traffic_manager_profile" "api" {
  name                   = "tm-loja-api"
  resource_group_name    = azurerm_resource_group.loja.name
  traffic_routing_method = "Priority"

  dns_config {
    relative_name = "loja-api"
    ttl           = 30
  }

  monitor_config {
    protocol                     = "HTTPS"
    port                         = 443
    path                         = "/saude"
    interval_in_seconds          = 30
    timeout_in_seconds           = 9
    tolerated_number_of_failures = 3
  }
}

resource "azurerm_traffic_manager_external_endpoint" "brasil" {
  name       = "brasil"
  profile_id = azurerm_traffic_manager_profile.api.id
  target     = "api-brs.loja.example"
  priority   = 1
}

resource "azurerm_traffic_manager_external_endpoint" "reserva" {
  name       = "reserva"
  profile_id = azurerm_traffic_manager_profile.api.id
  target     = "api-eus.loja.example"
  priority   = 2
}
```

## Quanto tempo leva a troca?

Some: 3 falhas de 30 segundos, mais o tempo limite, mais o TTL de 30 segundos. Dá uns **2 a 3 minutos**, e mais para clientes que ignoram o TTL.

> [!atencao] Certificado e nome
>
> Como o usuário vai **direto** ao destino, cada região precisa responder pelo nome público e ter o certificado dele.

> [!sim] HTTP? Prefira o Front Door
>
> Para sites e APIs HTTP, o [Front Door](/conceitos/azure-front-door) troca em segundos e ainda traz cache e WAF. O Traffic Manager brilha com **outros protocolos** ou como camada acima de tudo.
