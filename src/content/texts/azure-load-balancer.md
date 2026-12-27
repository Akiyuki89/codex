> [!definicao]
>
> O **Azure Load Balancer** recebe conexões **TCP e UDP** e as reparte entre várias máquinas. Ele olha o envelope (IP e porta) e não abre a carta.

> [!analogia] Fila única do banco
>
> Um funcionário na entrada aponta: *"caixa 3, caixa 1, caixa 2"*. Ele não pergunta **o que** você veio fazer. E, se o caixa 2 saiu para o almoço, ele para de mandar gente para lá.

```animacao
fila-unica
```

## As quatro peças

| Peça | Papel |
| --- | --- |
| **Frontend** | O IP onde as conexões chegam, público ou privado |
| **Backend pool** | As máquinas que atendem |
| **Health probe** | A pergunta periódica: *"está vivo?"* |
| **Rule** | *"O que chegar na 443 vai para a 8443 do grupo"* |

```hcl balanceador.tf
resource "azurerm_lb" "web" {
  name                = "lb-web"
  resource_group_name = azurerm_resource_group.loja.name
  location            = azurerm_resource_group.loja.location
  sku                 = "Standard"

  # interno: só responde dentro da rede
  frontend_ip_configuration {
    name                          = "interno"
    subnet_id                     = azurerm_subnet.app.id
    private_ip_address_allocation = "Dynamic"
    zones                         = ["1", "2", "3"]
  }
}

resource "azurerm_lb_backend_address_pool" "web" {
  name            = "web"
  loadbalancer_id = azurerm_lb.web.id
}

resource "azurerm_lb_probe" "saude" {
  name                = "saude"
  loadbalancer_id     = azurerm_lb.web.id
  protocol            = "Http"
  port                = 8080
  request_path        = "/saude"
  interval_in_seconds = 5
}

resource "azurerm_lb_rule" "web" {
  name                           = "http"
  loadbalancer_id                = azurerm_lb.web.id
  frontend_ip_configuration_name = "interno"
  backend_address_pool_ids       = [azurerm_lb_backend_address_pool.web.id]
  probe_id                       = azurerm_lb_probe.saude.id
  protocol                       = "Tcp"
  frontend_port                  = 80
  backend_port                   = 8080
}
```

> [!atencao] Timeout depois de tudo pronto
>
> O balanceador Standard é **fechado por padrão**. Verifique duas coisas: o [NSG](/conceitos/network-security-groups) permite o tráfego, **e** permite a tag `AzureLoadBalancer`, de onde vem a sonda. Com a sonda barrada, todas as máquinas parecem mortas.

> [!sim] Uma sonda que diz a verdade
>
> `/saude` deve responder rápido e conferir só o que **aquela máquina** controla. Se ela testar o banco e o banco piscar, **todas** falham juntas, e o balanceador fica sem ninguém para mandar.

> [!dominio]
>
> A distribuição usa um resumo de cinco campos (IPs, portas e protocolo). Uma conexão aberta fica **na mesma máquina** até acabar. Com poucas conexões longas, como gRPC ou WebSocket, uma máquina pode ficar cheia e as outras vazias. Para repartir **requisições**, é preciso um balanceador de camada 7.
