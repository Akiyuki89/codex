> [!definicao]
>
> O **NAT Gateway** deixa recursos **sem IP público** saírem para a internet usando um IP fixo e compartilhado. Ele é uma porta que **só abre de dentro para fora**.

> [!analogia] A portaria que envia cartas
>
> Os moradores mandam cartas, e todas saem com o **endereço da portaria** no remetente. As respostas voltam à portaria, que sabe para qual casa entregar. Mas ninguém de fora consegue mandar uma carta direto para uma casa que não escreveu primeiro.

```animacao
remetente-portaria
```

## O que mudou em 2026

Durante anos, uma VM sem IP público saía para a internet **por mágica**: o Azure emprestava um IP qualquer. Isso acabou para redes novas.

> [!atencao] Tutoriais antigos falham aqui
>
> Nas versões da API lançadas depois de **31 de março de 2026**, sub-redes de VNets novas nascem **privadas**. Sem um método de saída, `apt update` fica parado até dar timeout. VNets que já existiam não mudam.

O IP emprestado era ruim de qualquer jeito: podia **mudar sem aviso** e não era seu, então não servia para liberar em um parceiro.

## Escolher a saída

```ramos
Como a sub-rede deve sair?
Precisa só sair, com IP fixo -> NAT Gateway
Precisa inspecionar e filtrar por domínio -> Azure Firewall
Já tem um balanceador público -> Regra de saída no Load Balancer
Uma máquina só, de teste -> IP público nela
Não precisa sair -> Nada. Melhor ainda
```

## Criar

```hcl nat.tf
resource "azurerm_public_ip" "saida" {
  name                = "pip-saida-loja"
  resource_group_name = azurerm_resource_group.loja.name
  location            = azurerm_resource_group.loja.location
  allocation_method   = "Static"
  sku                 = "StandardV2"
  zones               = ["1", "2", "3"]
}

resource "azurerm_nat_gateway" "loja" {
  name                = "ng-loja"
  resource_group_name = azurerm_resource_group.loja.name
  location            = azurerm_resource_group.loja.location
  sku_name            = "StandardV2"
  zones               = ["1", "2", "3"]
}

resource "azurerm_nat_gateway_public_ip_association" "loja" {
  nat_gateway_id       = azurerm_nat_gateway.loja.id
  public_ip_address_id = azurerm_public_ip.saida.id
}

resource "azurerm_subnet_nat_gateway_association" "app" {
  subnet_id      = azurerm_subnet.app.id
  nat_gateway_id = azurerm_nat_gateway.loja.id
}
```

De uma VM da sub-rede, confira o IP com que você aparece lá fora:

```bash
curl -s https://api.ipify.org
```

## Standard ou StandardV2

| | Standard | StandardV2 |
| --- | --- | --- |
| Zonas | Uma só | **Várias** |
| Banda | 50 Gbps | 100 Gbps |
| IPv6 | Não | Sim |

## O problema das portas

Cada conexão de saída gasta uma **porta** do IP. Com um IP, são cerca de 64 mil no total, e 50 mil para o **mesmo destino**. Uma aplicação que abre uma conexão nova por requisição esgota isso e começa a falhar **só no pico**.

> [!sim] Primeiro, reaproveite conexões
>
> Antes de somar mais IPs, use *keep-alive* e *pool* de conexões. É mais barato e deixa tudo mais rápido.

O preço tem duas partes: a **hora** ligada e cada **GB** que passa. Em dezembro de 2026, 0,045 dólar de cada. Baixar imagens de contêiner enormes por ele aparece na fatura. Para falar com serviços do próprio Azure, use [private endpoint](/conceitos/private-endpoint).
