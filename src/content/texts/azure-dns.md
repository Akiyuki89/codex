> [!definicao]
>
> O **Azure DNS** guarda e responde os nomes do seu domínio. Uma **zona pública** atende a internet. Uma **zona privada** atende só as suas redes.

> [!analogia] Lista telefônica e ramais
>
> A **zona pública** é a lista telefônica: qualquer um acha o número da empresa. A **zona privada** é a **folha de ramais** colada na parede: só quem está dentro usa, e o ramal do cofre não aparece na lista da rua.

```animacao
ramal-interno
```

## Zona pública

```hcl dns-publico.tf
resource "azurerm_dns_zone" "loja" {
  name                = "loja.example"
  resource_group_name = azurerm_resource_group.loja.name
}

resource "azurerm_dns_cname_record" "www" {
  name                = "www"
  zone_name           = azurerm_dns_zone.loja.name
  resource_group_name = azurerm_resource_group.loja.name
  ttl                 = 300
  record              = azurerm_cdn_frontdoor_endpoint.loja.host_name
}

# a raiz do domínio não aceita CNAME: use um alias
resource "azurerm_dns_a_record" "raiz" {
  name                = "@"
  zone_name           = azurerm_dns_zone.loja.name
  resource_group_name = azurerm_resource_group.loja.name
  ttl                 = 300
  target_resource_id  = azurerm_cdn_frontdoor_endpoint.loja.id
}

output "nameservers" {
  value = azurerm_dns_zone.loja.name_servers
}
```

Criar a zona não basta. Copie os quatro **nameservers** e cadastre-os no lugar onde o domínio foi comprado, como o Registro.br. É isso que diz à internet: *"pergunte ao Azure"*.

```bash
dig +short NS loja.example
```

## Zona privada

```hcl dns-privado.tf
resource "azurerm_private_dns_zone" "interna" {
  name                = "interno.loja.example"
  resource_group_name = azurerm_resource_group.loja.name
}

resource "azurerm_private_dns_zone_virtual_network_link" "interna" {
  name                 = "loja"
  private_dns_zone_id  = azurerm_private_dns_zone.interna.id
  virtual_network_id   = azurerm_virtual_network.loja.id
  registration_enabled = true # as VMs se cadastram sozinhas
}
```

O **vínculo** (*virtual network link*) é a parte esquecida: sem ele, a VNet nem sabe que a zona existe.

## Todo mundo pergunta ao mesmo endereço

Dentro de uma VNet, o DNS do Azure é sempre `168.63.129.16`. Se a sua rede usa um servidor DNS próprio, ele precisa **encaminhar** as zonas do Azure para esse endereço. É a causa número um de [private endpoint](/conceitos/private-endpoint) que não resolve.

> [!sim] Antes de mudar, baixe o TTL
>
> O TTL diz por quanto tempo o mundo guarda a resposta antiga. Com TTL de 24 horas, um erro dura 24 horas. **Um dia antes** da mudança, baixe para 60 segundos.

> [!atencao] Registro abandonado
>
> Você apaga o site, mas deixa o `CNAME promo.loja.example` apontando para ele. Alguém cria um recurso com aquele nome e **passa a publicar no seu subdomínio**. Apague o DNS **antes** do recurso. O alias record evita boa parte disso.
