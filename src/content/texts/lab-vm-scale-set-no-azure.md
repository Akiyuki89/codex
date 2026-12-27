> [!definicao]
>
> Você vai criar um grupo de VMs em três zonas, atrás de um balanceador, e depois **quebrar** uma instância e **forçar** o crescimento.

> [!analogia] Caixas do supermercado
>
> A fila cresceu, abre-se **mais um caixa**. Um operador passou mal, chamam **outro**. O cliente só vê que a fila anda.

> [!nao] Ele cria recursos pagos
>
> Duas a seis VMs pequenas, um balanceador e um NAT Gateway. **Destrua no fim.**

```animacao
caixas-e-fila
```

## 1. Os arquivos

```hcl main.tf
terraform {
  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~> 5.16"
    }
  }
}

provider "azurerm" {
  features {}
  subscription_id                 = var.subscription_id
  resource_provider_registrations = "core"
}

variable "subscription_id" {
  type = string
}

variable "ssh_publica" {
  type = string
}

resource "azurerm_resource_group" "lab" {
  name     = "rg-lab-vmss"
  location = "brazilsouth"
  tags     = { finalidade = "laboratorio" }
}

output "site" {
  value = "http://${azurerm_public_ip.entrada.ip_address}"
}
```

```hcl rede.tf
resource "azurerm_virtual_network" "lab" {
  name                = "vnet-lab"
  resource_group_name = azurerm_resource_group.lab.name
  location            = azurerm_resource_group.lab.location
  address_space       = ["10.50.0.0/16"]
}

resource "azurerm_subnet" "web" {
  name                 = "web"
  resource_group_name  = azurerm_resource_group.lab.name
  virtual_network_name = azurerm_virtual_network.lab.name
  address_prefixes     = ["10.50.1.0/24"]
}

resource "azurerm_network_security_group" "web" {
  name                = "nsg-web"
  resource_group_name = azurerm_resource_group.lab.name
  location            = azurerm_resource_group.lab.location

  security_rule {
    name                       = "http-da-internet"
    priority                   = 100
    direction                  = "Inbound"
    access                     = "Allow"
    protocol                   = "Tcp"
    source_address_prefix      = "Internet"
    source_port_range          = "*"
    destination_address_prefix = "*"
    destination_port_range     = "8080"
  }
}

resource "azurerm_subnet_network_security_group_association" "web" {
  subnet_id                 = azurerm_subnet.web.id
  network_security_group_id = azurerm_network_security_group.web.id
}

# saída para a internet
resource "azurerm_public_ip" "saida" {
  name                = "pip-saida"
  resource_group_name = azurerm_resource_group.lab.name
  location            = azurerm_resource_group.lab.location
  allocation_method   = "Static"
  sku                 = "Standard"
}

resource "azurerm_nat_gateway" "lab" {
  name                = "ng-lab"
  resource_group_name = azurerm_resource_group.lab.name
  location            = azurerm_resource_group.lab.location
  sku_name            = "Standard"
}

resource "azurerm_nat_gateway_public_ip_association" "lab" {
  nat_gateway_id       = azurerm_nat_gateway.lab.id
  public_ip_address_id = azurerm_public_ip.saida.id
}

resource "azurerm_subnet_nat_gateway_association" "web" {
  subnet_id      = azurerm_subnet.web.id
  nat_gateway_id = azurerm_nat_gateway.lab.id
}

# entrada
resource "azurerm_public_ip" "entrada" {
  name                = "pip-entrada"
  resource_group_name = azurerm_resource_group.lab.name
  location            = azurerm_resource_group.lab.location
  allocation_method   = "Static"
  sku                 = "Standard"
  zones               = ["1", "2", "3"]
}

resource "azurerm_lb" "web" {
  name                = "lb-web"
  resource_group_name = azurerm_resource_group.lab.name
  location            = azurerm_resource_group.lab.location
  sku                 = "Standard"

  frontend_ip_configuration {
    name                 = "entrada"
    public_ip_address_id = azurerm_public_ip.entrada.id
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

resource "azurerm_lb_rule" "http" {
  name                           = "http"
  loadbalancer_id                = azurerm_lb.web.id
  protocol                       = "Tcp"
  frontend_port                  = 80
  backend_port                   = 8080
  frontend_ip_configuration_name = "entrada"
  backend_address_pool_ids       = [azurerm_lb_backend_address_pool.web.id]
  probe_id                       = azurerm_lb_probe.saude.id
  disable_outbound_snat          = true
}
```

```hcl grupo.tf
resource "azurerm_orchestrated_virtual_machine_scale_set" "web" {
  name                        = "vmss-web"
  resource_group_name         = azurerm_resource_group.lab.name
  location                    = azurerm_resource_group.lab.location
  platform_fault_domain_count = 1
  zones                       = ["1", "2", "3"]
  sku_name                    = "Standard_B2ats_v2"
  instances                   = 2

  os_profile {
    custom_data = base64encode(templatefile("${path.module}/preparar.yaml", {
      servidor = indent(6, file("${path.module}/servidor.py"))
    }))

    linux_configuration {
      admin_username                  = "aluno"
      disable_password_authentication = true

      admin_ssh_key {
        username   = "aluno"
        public_key = var.ssh_publica
      }
    }
  }

  source_image_reference {
    publisher = "Canonical"
    offer     = "ubuntu-24_04-lts"
    sku       = "server"
    version   = "latest"
  }

  os_disk {
    caching              = "ReadWrite"
    storage_account_type = "StandardSSD_LRS"
  }

  network_interface {
    name    = "nic"
    primary = true

    ip_configuration {
      name                                   = "interna"
      primary                                = true
      subnet_id                              = azurerm_subnet.web.id
      load_balancer_backend_address_pool_ids = [azurerm_lb_backend_address_pool.web.id]
    }
  }

  extension {
    name                               = "saude"
    publisher                          = "Microsoft.ManagedServices"
    type                               = "ApplicationHealthLinux"
    type_handler_version               = "2.0"
    auto_upgrade_minor_version_enabled = true
    settings                           = jsonencode({ protocol = "http", port = 8080, requestPath = "/saude" })
  }

  automatic_instance_repair {
    enabled      = true
    grace_period = "PT10M"
  }

  lifecycle {
    ignore_changes = [instances]
  }

  depends_on = [azurerm_lb_rule.http, azurerm_subnet_nat_gateway_association.web]
}

resource "azurerm_monitor_autoscale_setting" "web" {
  name                = "escala-web"
  resource_group_name = azurerm_resource_group.lab.name
  location            = azurerm_resource_group.lab.location
  target_resource_id  = azurerm_orchestrated_virtual_machine_scale_set.web.id

  profile {
    name = "padrao"

    capacity {
      minimum = 2
      default = 2
      maximum = 6
    }

    rule {
      metric_trigger {
        metric_name        = "Percentage CPU"
        metric_resource_id = azurerm_orchestrated_virtual_machine_scale_set.web.id
        time_grain         = "PT1M"
        time_window        = "PT5M"
        statistic          = "Average"
        time_aggregation   = "Average"
        operator           = "GreaterThan"
        threshold          = 40 # o Python usa um núcleo dos dois: o teto é 50%
      }

      scale_action {
        direction = "Increase"
        type      = "ChangeCount"
        value     = "2"
        cooldown  = "PT3M"
      }
    }

    rule {
      metric_trigger {
        metric_name        = "Percentage CPU"
        metric_resource_id = azurerm_orchestrated_virtual_machine_scale_set.web.id
        time_grain         = "PT1M"
        time_window        = "PT10M"
        statistic          = "Average"
        time_aggregation   = "Average"
        operator           = "LessThan"
        threshold          = 15
      }

      scale_action {
        direction = "Decrease"
        type      = "ChangeCount"
        value     = "1"
        cooldown  = "PT10M"
      }
    }
  }
}
```

```py servidor.py
import http.server, math, os, socket, time

doente = False


class Pagina(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        global doente
        if self.path == "/adoecer":
            doente = True
        if self.path == "/carga":
            fim = time.time() + 1
            while time.time() < fim:
                math.sqrt(12345.678)
        status = 503 if doente else 200
        corpo = f"{socket.gethostname()} {'doente' if doente else 'ok'}\n".encode()
        self.send_response(status)
        self.send_header("Content-Length", str(len(corpo)))
        self.send_header("Connection", "close")
        self.end_headers()
        self.wfile.write(corpo)


http.server.ThreadingHTTPServer(("", 8080), Pagina).serve_forever()
```

```yaml preparar.yaml
#cloud-config
write_files:
  - path: /opt/servidor.py
    content: |
      ${servidor}
  - path: /etc/systemd/system/pagina.service
    content: |
      [Unit]
      After=network-online.target
      [Service]
      ExecStart=/usr/bin/python3 /opt/servidor.py
      Restart=always
      DynamicUser=yes
      [Install]
      WantedBy=multi-user.target
runcmd:
  - systemctl daemon-reload
  - systemctl enable --now pagina
```

## 2. Subir e ver os dois respondendo

```bash
export TF_VAR_subscription_id=$(az account show --query id --output tsv)
export TF_VAR_ssh_publica="$(cat ~/.ssh/id_ed25519.pub)"
terraform init && terraform apply

SITE=$(terraform output -raw site)
for i in $(seq 10); do curl -s "$SITE/"; done | sort | uniq -c
```

Aparecem **dois nomes**. O balanceador reparte por conexão, então a divisão não é exata.

## 3. Adoecer uma instância

```bash
curl -s "$SITE/adoecer"
while sleep 5; do date +%T; for i in $(seq 6); do curl -s -m 3 "$SITE/"; done | sort | uniq -c; done
```

Observe, na ordem:

```fluxo
Algumas respostas "doente", por poucos segundos
A sonda falha, e o balanceador para de mandar tráfego
Depois de uns 10 minutos, o reparo apaga a instância
Nasce outra, com um nome novo
```

## 4. Forçar o crescimento

```bash
# 40 pedidos pesados ao mesmo tempo, por 10 minutos
timeout 600 sh -c 'yes | xargs -P 40 -I{} curl -s -m 20 -o /dev/null "$0/carga"' "$SITE"
```

Em outro terminal:

```bash
watch -n 15 az vm list --resource-group rg-lab-vmss --query "[].{nome:name,zona:zones[0]}" --output table
```

Demora: a média é de **5 minutos**, e a VM ainda precisa ligar. É por isso que se cresce **antes** de precisar, e com folga.

## 5. Quebre de propósito

| Mude | Preveja |
| --- | --- |
| Descer abaixo de 35% em vez de 15% | O grupo abre e fecha sem parar |
| Tirar a extensão de saúde | Quem percebe a instância doente? |
| `zones = ["1"]` | E se a zona 1 cair? |

## 6. Destruir

```bash
terraform destroy
```

> [!sim] Agora em sete camadas
>
> Troque o Load Balancer por um [Application Gateway](/conceitos/application-gateway), com WAF e HTTPS. O grupo de VMs não muda: só o *backend pool* a que ele se liga.
