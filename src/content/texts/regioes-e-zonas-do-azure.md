> [!definicao]
>
> Uma **região** é um conjunto de datacenters em uma área geográfica. Dentro de muitas delas existem **zonas de disponibilidade**: grupos de prédios separados, com energia, refrigeração e rede independentes.

> [!analogia] Cidade, bairros e a outra cidade
>
> A **região** é a cidade. As **zonas** são bairros com usinas de energia diferentes: se um apaga, os outros seguem acesos. A **outra região** é a cidade para onde você vai se um desastre atingir a primeira inteira.

```animacao
bairro-sem-luz
```

## O vocabulário

| Termo | O que é | Protege contra |
| --- | --- | --- |
| **Geografia** | País ou bloco com regras próprias de dados | Problemas legais |
| **Região** | Uma área com um ou mais datacenters, como `brazilsouth` | — |
| **Zona** | Prédios isolados, a poucos quilômetros uns dos outros e em geral a menos de 100 km | Queda de um datacenter |
| **Par de regiões** | Duas regiões que alguns serviços usam para replicar | Desastre regional |
| **Nuvem soberana** | Uma Azure separada, para governos e para a China | Exigência de isolamento |

## No Brasil

| Região | Nome para código | Zonas | Par |
| --- | --- | --- | --- |
| Brazil South (São Paulo) | `brazilsouth` | 3 | South Central US |
| Brazil Southeast (Rio) | `brazilsoutheast` | Nenhuma | Brazil South |

> [!atencao] O par do Brasil fica nos Estados Unidos
>
> Um serviço com replicação geográfica automática a partir de Brazil South copia os dados para o **Texas**. Se a sua empresa não pode tirar dados do país, isso precisa ser uma decisão, não uma surpresa. A Brazil Southeast tem acesso restrito: serve a recuperação de desastres e exige pedido ao suporte.

Regiões mais novas, como Chile Central e Mexico Central, têm três zonas e **não têm par**. Isso é normal hoje: zonas resolvem a maioria dos casos, e a segunda região você escolhe.

## Zonal ou com redundância de zona?

- **Zonal:** você manda criar na zona 1. Se ela cair, aquele recurso cai junto. Para ter proteção, crie outro na zona 2 e distribua o tráfego. É o caso das VMs.
- **Redundante entre zonas:** o próprio serviço se espalha e troca sozinho. É o caso do Storage com ZRS e do Load Balancer Standard.

```hcl zonas.tf
# VM presa à zona 1: a proteção vem de ter outra na zona 2
resource "azurerm_public_ip" "vm" {
  name                = "pip-vm"
  resource_group_name = azurerm_resource_group.loja.name
  location            = azurerm_resource_group.loja.location
  allocation_method   = "Static"
  sku                 = "Standard"
  zones               = ["1", "2", "3"] # espalhado: sobrevive à queda de uma zona
}
```

> [!dominio]
>
> A **zona 1 da sua assinatura pode não ser o mesmo prédio que a zona 1 de outra**. O Azure embaralha os números para que nem todos lotem a "zona 1". Quem precisa combinar duas assinaturas consulta o mapeamento entre zona lógica e zona física.

## Como escolher a região

```fluxo
A lei permite?
Fica perto dos usuários?
Tem os serviços e os tamanhos que preciso?
Cabe no orçamento?
```

O preço muda bastante por região, e Brazil South costuma estar entre as mais caras. Ambientes de teste sem dados pessoais podem morar em outra região para economizar.

```bash
# regiões disponíveis para a sua assinatura
az account list-locations --query "[?metadata.regionType=='Physical'].{nome:name, exibicao:displayName}" --output table

# em quais zonas um tamanho de VM existe
az vm list-skus --location brazilsouth --size Standard_D2as_v5 --zone --output table
```

> [!sim] Mantenha junto o que conversa muito
>
> Aplicação e banco em regiões diferentes somam a viagem de ida e volta **a cada consulta**. Uma página com 40 consultas e 120 ms de distância leva quase 5 segundos só na estrada.
