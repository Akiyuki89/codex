> [!definicao]
>
> Uma **capacity reservation** guarda, em uma zona, um número de máquinas de um tamanho **só para você**, mesmo antes de ligá-las.

> [!analogia] Mesa reservada
>
> A **cota** é estar na lista de clientes do restaurante. A **reserved instance** é um cupom de desconto. A **capacity reservation** é a **mesa com o seu nome**: ninguém senta nela, e você paga mesmo se atrasar.

```animacao
mesa-reservada
```

## Três coisas com nomes parecidos

| | Garante | Custa |
| --- | --- | --- |
| [Cota](/conceitos/cotas-do-azure) | Permissão para pedir | Nada |
| [Reserved Instance](/conceitos/reservas-e-savings-plan) | Preço menor | Compromisso de 1 ou 3 anos |
| **Capacity reservation** | A **vaga** existir | O preço da VM, usando ou não |

As duas últimas **se somam**: a vaga garantida pode ser paga com o desconto.

```hcl capacidade.tf
resource "azurerm_capacity_reservation_group" "natal" {
  name                = "crg-natal"
  resource_group_name = azurerm_resource_group.loja.name
  location            = azurerm_resource_group.loja.location
  zones               = ["1"]
}

resource "azurerm_capacity_reservation" "web" {
  name                          = "web"
  capacity_reservation_group_id = azurerm_capacity_reservation_group.natal.id
  zone                          = "1"

  sku {
    name     = "Standard_D2as_v5"
    capacity = 10
  }
}
```

Na VM ou no scale set, informe `capacity_reservation_group_id`.

## O erro AllocationFailed

`AllocationFailed` e `ZonalAllocationFailed` dizem: *"não há máquina desse tamanho livre aqui, agora"*. Sem reserva, tente nesta ordem:

1. Outro tamanho parecido, como `D2as_v6` ou `D2s_v5`.
2. Outra zona.
3. Outra região, se os dados permitirem.

> [!sim] Quando vale
>
> Evento com data, recuperação de desastre que **precisa** ligar ou GPUs disputadas. Para o dia a dia, projetar para aceitar **vários tamanhos** é de graça.

> [!nao] Esquecer ligada
>
> Passou o Natal, e a reserva continua cobrando 10 máquinas. Coloque uma tag com a data de fim e um lembrete.
